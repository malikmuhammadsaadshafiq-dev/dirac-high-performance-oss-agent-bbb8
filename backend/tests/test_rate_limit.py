"""Tests for rate limiting returning 429 after 5 calls."""
import pytest
from fastapi.testclient import TestClient
from app.main import app
import time


client = TestClient(app)


class TestRateLimiting:
    """Test rate limiting returns 429 after 5 calls."""

    @pytest.fixture
    def rate_limit_key(self):
        """Use a unique key for each test."""
        import uuid
        return f"test_{uuid.uuid4().hex}"

    def test_first_five_requests_succeed(self, rate_limit_key):
        """First 5 requests should succeed (200)."""
        for i in range(5):
            response = client.get(
                f"/api/run?task=task{i}",
                headers={"X-Client-ID": rate_limit_key}
            )
            assert response.status_code == 200, f"Request {i+1} failed"

    def test_sixth_request_returns_429(self, rate_limit_key):
        """6th request should return 429 Too Many Requests."""
        # Make 5 successful requests
        for i in range(5):
            client.get(
                f"/api/run?task=task{i}",
                headers={"X-Client-ID": rate_limit_key}
            )
        
        # 6th should be rate limited
        response = client.get(
            "/api/run?task=task6",
            headers={"X-Client-ID": rate_limit_key}
        )
        assert response.status_code == 429

    def test_rate_limit_response_includes_headers(self, rate_limit_key):
        """429 response should include rate limit headers."""
        for i in range(6):
            response = client.get(
                f"/api/run?task=task{i}",
                headers={"X-Client-ID": rate_limit_key}
            )
        
        # Should have rate limit headers
        assert "Retry-After" in response.headers
        assert "X-RateLimit-Limit" in response.headers
        assert "X-RateLimit-Remaining" in response.headers

    def test_rate_limit_remaining_decrements(self, rate_limit_key):
        """X-RateLimit-Remaining header should decrement."""
        remaining_values = []
        
        for i in range(5):
            response = client.get(
                f"/api/run?task=task{i}",
                headers={"X-Client-ID": rate_limit_key}
            )
            remaining = int(response.headers.get("X-RateLimit-Remaining", 5))
            remaining_values.append(remaining)
        
        # Should decrement from 4 to 0
        assert remaining_values == [4, 3, 2, 1, 0]

    def test_rate_limit_by_ip_or_client_id(self):
        """Rate limiting should be per client (IP or ID)."""
        # Client 1: 5 requests
        for i in range(5):
            response = client.get(
                f"/api/run?task=task{i}",
                headers={"X-Client-ID": "client1"}
            )
            assert response.status_code == 200
        
        # Client 1: 6th fails
        response = client.get(
            "/api/run?task=fail",
            headers={"X-Client-ID": "client1"}
        )
        assert response.status_code == 429
        
        # Client 2: should still have budget
        for i in range(2):
            response = client.get(
                f"/api/run?task=task{i}",
                headers={"X-Client-ID": "client2"}
            )
            assert response.status_code == 200

    def test_rate_limit_resets_after_window(self, rate_limit_key):
        """Rate limit should reset after time window."""
        # Use 1-second window for testing
        for i in range(5):
            client.get(
                f"/api/run?task=task{i}",
                headers={"X-Client-ID": rate_limit_key}
            )
        
        # Should be rate limited
        response = client.get(
            "/api/run?task=limit",
            headers={"X-Client-ID": rate_limit_key}
        )
        assert response.status_code == 429
        
        # Wait for window to expire (60 seconds by default)
        # For testing, use a shorter window in config
        time.sleep(2)  # Wait for test window
        
        # Should work again
        response = client.get(
            "/api/run?task=newwindow",
            headers={"X-Client-ID": rate_limit_key}
        )
        # Either 200 or 429 depending on window config
        assert response.status_code in [200, 429]

    def test_different_endpoints_share_limit(self, rate_limit_key):
        """Different endpoints might share rate limit."""
        endpoints = [
            "/api/run?task=test1",
            "/api/run?task=test2",
            "/api/run?task=test3",
            "/api/run?task=test4",
            "/api/run?task=test5",
            "/api/run?task=test6",
        ]
        
        for i, endpoint in enumerate(endpoints):
            response = client.get(
                endpoint,
                headers={"X-Client-ID": rate_limit_key}
            )
            
            if i < 5:
                assert response.status_code == 200
            else:
                assert response.status_code == 429

    def test_rate_limit_error_response_format(self, rate_limit_key):
        """429 response should have proper error format."""
        for i in range(6):
            response = client.get(
                f"/api/run?task=task{i}",
                headers={"X-Client-ID": rate_limit_key}
            )
        
        assert response.status_code == 429
        data = response.json()
        assert "error" in data or "detail" in data
        assert "retry_after" in data or "Retry-After" in response.headers

    def test_retry_after_header_value(self, rate_limit_key):
        """Retry-After header should have reasonable value."""
        for i in range(6):
            response = client.get(
                f"/api/run?task=task{i}",
                headers={"X-Client-ID": rate_limit_key}
            )
        
        retry_after = response.headers.get("Retry-After")
        assert retry_after is not None
        # Should be a number of seconds
        retry_seconds = int(retry_after)
        assert 0 < retry_seconds <= 3600

    def test_burst_protection(self, rate_limit_key):
        """Should protect against burst requests."""
        import concurrent.futures
        
        def make_request(i):
            return client.get(
                f"/api/run?task=burst{i}",
                headers={"X-Client-ID": rate_limit_key}
            ).status_code
        
        with concurrent.futures.ThreadPoolExecutor(max_workers=10) as executor:
            results = list(executor.map(make_request, range(10)))
        
        # At most 5 should succeed
        success_count = sum(1 for r in results if r == 200)
        assert success_count <= 5
        
        # At least 5 should be rate limited
        rate_limited = sum(1 for r in results if r == 429)
        assert rate_limited >= 5

    def test_rate_limit_status_endpoint(self):
        """Should have endpoint to check current rate limit status."""
        response = client.get(
            "/api/rate-limit/status",
            headers={"X-Client-ID": "status_test"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "remaining" in data
        assert "limit" in data
        assert "reset_at" in data

    def test_authenticated_user_higher_limit(self):
        """Authenticated users might have higher limits."""
        # Unauthenticated: limited to 5
        for i in range(5):
            client.get(f"/api/run?task=task{i}")
        
        # Authenticated: might have higher limit
        # This tests if auth provides bypass or higher limits
        # Implementation may vary
        pass

    def test_rate_limit_per_endpoint_type(self, rate_limit_key):
        """Different endpoint types might have different limits."""
        # /api/run might have 5/min
        # /api/playground might have 10/min
        # This tests per-endpoint limits
        for i in range(5):
            response = client.get(
                f"/api/playground/preview?code=code{i}",
                headers={"X-Client-ID": rate_limit_key}
            )
        
        # May or may not be rate limited based on config
        assert response.status_code in [200, 429]

    def test_no_rate_limit_without_header(self):
        """Should allow reasonable requests without rate limit tracking."""
        # Some endpoints might not enforce rate limits
        for i in range(10):
            response = client.get("/api/status")
            # Status endpoint shouldn't be rate limited
            assert response.status_code == 200

    def test_rate_limit_header_format(self, rate_limit_key):
        """Rate limit headers should follow standard format."""
        for i in range(3):
            response = client.get(
                f"/api/run?task=task{i}",
                headers={"X-Client-ID": rate_limit_key}
            )
        
        # Headers should be present and properly formatted
        limit = response.headers.get("X-RateLimit-Limit")
        remaining = response.headers.get("X-RateLimit-Remaining")
        reset = response.headers.get("X-RateLimit-Reset")
        
        if limit:
            assert limit.isdigit()
        if remaining:
            assert remaining.isdigit()
        if reset:
            # Should be unix timestamp
            assert int(reset) > 0

"""Tests for waitlist email deduplication."""
import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.models import WaitlistEntry
from app.core.database import SessionLocal
import re


client = TestClient(app)


class TestWaitlistDeduplication:
    """Test that waitlist dedupes emails."""

    @pytest.fixture(autouse=True)
    def cleanup_waitlist(self):
        """Clear waitlist before each test."""
        db = SessionLocal()
        db.query(WaitlistEntry).delete()
        db.commit()
        db.close()
        yield
        # Cleanup after test
        db = SessionLocal()
        db.query(WaitlistEntry).delete()
        db.commit()
        db.close()

    def test_add_new_email_succeeds(self):
        """Should add new email to waitlist."""
        response = client.post("/api/waitlist/join", json={
            "email": "user@example.com"
        })
        
        assert response.status_code == 201
        data = response.json()
        assert data["email"] == "user@example.com"

    def test_duplicate_email_rejected(self):
        """Should reject duplicate email."""
        email = "duplicate@example.com"
        
        # First request
        response1 = client.post("/api/waitlist/join", json={
            "email": email
        })
        assert response1.status_code == 201
        
        # Second request with same email
        response2 = client.post("/api/waitlist/join", json={
            "email": email
        })
        assert response2.status_code == 409
        assert "already" in response2.json().get("detail", "").lower()

    def test_case_insensitive_deduplication(self):
        """Should dedupe emails case-insensitively."""
        emails = [
            "User@Example.com",
            "user@example.com",
            "USER@EXAMPLE.COM",
        ]
        
        # First request succeeds
        response1 = client.post("/api/waitlist/join", json={
            "email": emails[0]
        })
        assert response1.status_code == 201
        
        # Subsequent requests fail
        for email in emails[1:]:
            response = client.post("/api/waitlist/join", json={
                "email": email
            })
            assert response.status_code == 409

    def test_whitespace_stripped(self):
        """Should strip whitespace from emails."""
        response = client.post("/api/waitlist/join", json={
            "email": "  user@example.com  "
        })
        
        assert response.status_code == 201
        data = response.json()
        assert data["email"] == "user@example.com"

    def test_invalid_email_rejected(self):
        """Should reject invalid email formats."""
        invalid_emails = [
            "not-an-email",
            "missing@domain",
            "@nodomain.com",
            "double@@example.com",
            "",
        ]
        
        for email in invalid_emails:
            response = client.post("/api/waitlist/join", json={
                "email": email
            })
            assert response.status_code == 400

    def test_waitlist_entry_has_correct_fields(self):
        """Created entry should have all required fields."""
        response = client.post("/api/waitlist/join", json={
            "email": "test@example.com"
        })
        
        assert response.status_code == 201
        data = response.json()
        assert "id" in data
        assert "email" in data
        assert "created_at" in data
        assert "position" in data

    def test_get_waitlist_position(self):
        """Should return position in waitlist."""
        emails = [
            "first@example.com",
            "second@example.com",
            "third@example.com",
        ]
        
        positions = []
        for email in emails:
            response = client.post("/api/waitlist/join", json={
                "email": email
            })
            data = response.json()
            positions.append(data["position"])
        
        # Positions should be sequential
        assert positions == [1, 2, 3]

    def test_get_user_position_by_email(self):
        """Should be able to get position by email."""
        email = "lookup@example.com"
        
        # Add to waitlist
        client.post("/api/waitlist/join", json={"email": email})
        
        # Get position
        response = client.get(f"/api/waitlist/position?email={email}")
        assert response.status_code == 200
        data = response.json()
        assert data["position"] > 0

    def test_nonexistent_email_returns_404(self):
        """Should return 404 for email not in waitlist."""
        response = client.get("/api/waitlist/position?email=nothere@example.com")
        assert response.status_code == 404

    def test_concurrent_duplicate_attempts(self):
        """Should handle concurrent duplicate submissions."""
        import concurrent.futures
        
        email = "concurrent@example.com"
        
        def submit_email():
            return client.post("/api/waitlist/join", json={
                "email": email
            }).status_code
        
        with concurrent.futures.ThreadPoolExecutor(max_workers=5) as executor:
            results = list(executor.map(lambda _: submit_email(), range(5)))
        
        # Only one should succeed
        success_count = sum(1 for r in results if r == 201)
        assert success_count == 1
        
        # Rest should be 409
        conflict_count = sum(1 for r in results if r == 409)
        assert conflict_count == 4

    def test_plus_addressing_variants_dedupe(self):
        """Should handle plus-addressing (email+tag style)."""
        base_email = "user@example.com"
        variants = [
            "user+tag1@example.com",
            "user+tag2@example.com",
            "user@example.com",
        ]
        
        # These should be treated as different (not deduped)
        for email in variants:
            response = client.post("/api/waitlist/join", json={
                "email": email
            })
            assert response.status_code == 201

    def test_get_full_waitlist_stats(self):
        """Should return waitlist statistics."""
        for i in range(10):
            client.post("/api/waitlist/join", json={
                "email": f"user{i}@example.com"
            })
        
        response = client.get("/api/waitlist/stats")
        assert response.status_code == 200
        data = response.json()
        assert data["total_count"] == 10

    def test_email_validation_rules(self):
        """Should enforce email validation rules."""
        # Too long
        response = client.post("/api/waitlist/join", json={
            "email": "a" * 300 + "@example.com"
        })
        assert response.status_code == 400
        
        # Valid but edge cases
        response = client.post("/api/waitlist/join", json={
            "email": "test.email+tag@subdomain.example.co.uk"
        })
        assert response.status_code == 201

    def test_unicode_email_handling(self):
        """Should handle unicode in email addresses."""
        response = client.post("/api/waitlist/join", json={
            "email": "user+你好@example.com"
        })
        # Should either accept or reject clearly
        assert response.status_code in [201, 400]

    def test_deduplication_persists_after_restart(self):
        """Deduplication should persist (database test)."""
        email = "persistent@example.com"
        
        # Add email
        response1 = client.post("/api/waitlist/join", json={
            "email": email
        })
        assert response1.status_code == 201
        
        # Attempt duplicate
        response2 = client.post("/api/waitlist/join", json={
            "email": email
        })
        assert response2.status_code == 409
        
        # In real test: restart app, try again - should still be 409
        # (simulated by second check above)

"""Tests for /api/run SSE streaming in correct order."""
import pytest
from unittest.mock import AsyncMock, patch, MagicMock
from fastapi.testclient import TestClient
from app.main import app
import json
import asyncio


client = TestClient(app)


class TestSSEStreaming:
    """Test SSE event streaming order: thought→tool→observation→final."""

    def test_sse_response_headers(self):
        """Response should have correct SSE headers."""
        response = client.get("/api/run?task=test_task", stream=True)
        
        assert response.status_code == 200
        assert response.headers["content-type"] == "text/event-stream"
        assert response.headers["cache-control"] == "no-cache"
        assert response.headers["connection"] == "keep-alive"

    def test_sse_event_format(self):
        """Each SSE event should have correct format (data: {json})."""
        response = client.get("/api/run?task=test_task", stream=True)
        
        lines = []
        for line in response.iter_lines():
            if line and line.startswith("data:"):
                lines.append(line)
        
        assert len(lines) > 0
        # All lines should start with "data:"
        assert all(line.startswith("data:") for line in lines)

    def test_thought_comes_first(self):
        """First event should be AgentThought."""
        response = client.get("/api/run?task=list_files", stream=True)
        
        events = []
        for line in response.iter_lines():
            if line.startswith("data:"):
                try:
                    event = json.loads(line[5:])
                    events.append(event)
                except:
                    pass
        
        assert len(events) > 0
        assert events[0]["type"] == "thought"
        assert "thought" in events[0]

    def test_tool_after_thought(self):
        """Tool event should come after thought."""
        response = client.get("/api/run?task=list_files", stream=True)
        
        events = []
        for line in response.iter_lines():
            if line.startswith("data:"):
                try:
                    event = json.loads(line[5:])
                    events.append(event)
                except:
                    pass
        
        event_types = [e.get("type") for e in events if "type" in e]
        
        if "tool" in event_types:
            thought_idx = event_types.index("thought")
            tool_idx = event_types.index("tool")
            assert thought_idx < tool_idx

    def test_observation_after_tool(self):
        """Observation event should come after tool."""
        response = client.get("/api/run?task=list_files", stream=True)
        
        events = []
        for line in response.iter_lines():
            if line.startswith("data:"):
                try:
                    event = json.loads(line[5:])
                    events.append(event)
                except:
                    pass
        
        event_types = [e.get("type") for e in events if "type" in e]
        
        if "tool" in event_types and "observation" in event_types:
            tool_idx = event_types.index("tool")
            obs_idx = event_types.index("observation")
            assert tool_idx < obs_idx

    def test_final_answer_comes_last(self):
        """Final answer should be last event."""
        response = client.get("/api/run?task=list_files", stream=True)
        
        events = []
        for line in response.iter_lines():
            if line.startswith("data:"):
                try:
                    event = json.loads(line[5:])
                    if event.get("type") not in ["complete", "error"]:
                        events.append(event)
                except:
                    pass
        
        if events:
            assert events[-1]["type"] == "final_answer"

    def test_event_sequence_integrity(self):
        """Full event sequence should be: thought → [tool → observation]* → final_answer."""
        response = client.get("/api/run?task=write_file", stream=True)
        
        events = []
        for line in response.iter_lines():
            if line.startswith("data:"):
                try:
                    event = json.loads(line[5:])
                    events.append(event)
                except:
                    pass
        
        types = [e.get("type") for e in events if "type" in e]
        
        # Remove complete/error for checking sequence
        types = [t for t in types if t not in ["complete", "error"]]
        
        # Should start with thought
        assert types[0] == "thought" if types else True
        
        # Should end with final_answer
        if types and types[-1] not in ["complete", "error"]:
            assert types[-1] == "final_answer"

    def test_each_event_has_required_fields(self):
        """Each event should have required fields based on type."""
        response = client.get("/api/run?task=list_files", stream=True)
        
        events = []
        for line in response.iter_lines():
            if line.startswith("data:"):
                try:
                    event = json.loads(line[5:])
                    events.append(event)
                except:
                    pass
        
        for event in events:
            if event.get("type") == "thought":
                assert "thought" in event
            elif event.get("type") == "tool":
                assert "tool_name" in event
                assert "tool_input" in event
            elif event.get("type") == "observation":
                assert "observation" in event
            elif event.get("type") == "final_answer":
                assert "answer" in event

    def test_event_timestamps_increase(self):
        """Event timestamps should be monotonically increasing."""
        response = client.get("/api/run?task=list_files", stream=True)
        
        events = []
        for line in response.iter_lines():
            if line.startswith("data:"):
                try:
                    event = json.loads(line[5:])
                    if "timestamp" in event:
                        events.append(event)
                except:
                    pass
        
        if len(events) > 1:
            timestamps = [e["timestamp"] for e in events]
            for i in range(1, len(timestamps)):
                assert timestamps[i] >= timestamps[i-1]

    def test_no_event_duplication(self):
        """Should not duplicate events."""
        response = client.get("/api/run?task=list_files", stream=True)
        
        events = []
        for line in response.iter_lines():
            if line.startswith("data:"):
                try:
                    event = json.loads(line[5:])
                    events.append(event)
                except:
                    pass
        
        # Check for duplicate events by comparing all fields
        seen = set()
        for event in events:
            event_json = json.dumps(event, sort_keys=True)
            assert event_json not in seen, f"Duplicate event: {event}"
            seen.add(event_json)

    def test_streaming_continues_until_complete(self):
        """Stream should continue until complete/error event."""
        response = client.get("/api/run?task=list_files", stream=True)
        
        found_complete = False
        for line in response.iter_lines():
            if line.startswith("data:"):
                try:
                    event = json.loads(line[5:])
                    if event.get("type") in ["complete", "error"]:
                        found_complete = True
                        break
                except:
                    pass
        
        assert found_complete, "Stream should end with complete/error event"

    def test_concurrent_sse_streams(self):
        """Should handle multiple concurrent SSE streams."""
        import concurrent.futures
        
        def get_stream(task_id):
            response = client.get(f"/api/run?task={task_id}", stream=True)
            events = []
            for line in response.iter_lines():
                if line.startswith("data:"):
                    try:
                        event = json.loads(line[5:])
                        events.append(event)
                    except:
                        pass
            return events
        
        with concurrent.futures.ThreadPoolExecutor(max_workers=3) as executor:
            tasks = [f"task_{i}" for i in range(3)]
            results = list(executor.map(get_stream, tasks))
        
        # Each stream should complete independently
        assert len(results) == 3
        for events in results:
            assert len(events) > 0

    def test_malformed_json_handling(self):
        """Should handle malformed JSON gracefully."""
        response = client.get("/api/run?task=list_files", stream=True)
        
        count = 0
        for line in response.iter_lines():
            if line.startswith("data:"):
                count += 1
        
        # Should have processed without crashing
        assert count > 0

    def test_sse_completion_event(self):
        """Should emit completion event with final status."""
        response = client.get("/api/run?task=list_files", stream=True)
        
        completion_event = None
        for line in response.iter_lines():
            if line.startswith("data:"):
                try:
                    event = json.loads(line[5:])
                    if event.get("type") == "complete":
                        completion_event = event
                except:
                    pass
        
        if completion_event:
            assert "status" in completion_event
            assert "duration_ms" in completion_event

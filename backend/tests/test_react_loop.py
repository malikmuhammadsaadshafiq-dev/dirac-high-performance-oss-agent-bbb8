"""Tests for ReAct loop step budget enforcement."""
import pytest
from unittest.mock import Mock, AsyncMock, patch
from app.core.react import ReActLoop, ReActState, ReActResult
from app.models import AgentStatus


@pytest.mark.asyncio
class TestReActLoopStepBudget:
    """Test that ReAct loop terminates within step budget."""

    @pytest.fixture
    async def react_loop(self):
        """Create a ReAct loop instance with step budget."""
        return ReActLoop(max_steps=5, timeout_seconds=30)

    async def test_loop_respects_max_steps(self, react_loop):
        """Loop should terminate after max_steps even with available tasks."""
        steps_executed = []
        
        async def mock_step():
            steps_executed.append(len(steps_executed) + 1)
            return ReActState(
                thought="test",
                action="test_action",
                observation="test_obs",
                step=len(steps_executed)
            )

        react_loop._step = mock_step
        result = await react_loop.run(initial_state=ReActState(thought="start"))
        
        assert len(steps_executed) == 5
        assert result.step_count == 5
        assert result.terminated_by == "step_budget"

    async def test_loop_terminates_on_final_answer(self, react_loop):
        """Loop should terminate immediately on final answer regardless of budget."""
        steps_executed = []
        
        async def mock_step():
            steps_executed.append(len(steps_executed) + 1)
            if len(steps_executed) == 2:
                return ReActState(
                    thought="final answer",
                    action="FINAL_ANSWER",
                    observation="completed",
                    step=2
                )
            return ReActState(
                thought="test",
                action="test",
                observation="obs",
                step=len(steps_executed)
            )

        react_loop._step = mock_step
        result = await react_loop.run(initial_state=ReActState(thought="start"))
        
        assert len(steps_executed) == 2
        assert result.step_count == 2
        assert result.terminated_by == "final_answer"

    async def test_loop_with_zero_steps_fails(self, react_loop):
        """Loop with zero max_steps should raise error."""
        loop = ReActLoop(max_steps=0)
        with pytest.raises(ValueError, match="max_steps must be > 0"):
            await loop.run(initial_state=ReActState(thought="start"))

    async def test_step_counter_increments(self, react_loop):
        """Each step should increment the step counter."""
        state = ReActState(thought="start", step=0)
        
        for i in range(1, 6):
            state = await react_loop._step(state)
            assert state.step == i

    async def test_budget_exceeded_returns_state(self, react_loop):
        """When budget exceeded, should return last valid state."""
        result = await react_loop.run(
            initial_state=ReActState(thought="start"),
            max_steps=3
        )
        
        assert result.step_count <= 3
        assert result.final_state is not None
        assert result.final_state.step <= 3

    async def test_loop_with_custom_step_budget(self):
        """Should support custom step budgets."""
        for budget in [1, 5, 10, 50]:
            loop = ReActLoop(max_steps=budget)
            result = await loop.run(
                initial_state=ReActState(thought="start")
            )
            assert result.step_count <= budget

    async def test_loop_status_during_execution(self, react_loop):
        """Loop should report correct status during execution."""
        execution_log = []
        
        async def track_step(state):
            execution_log.append(("step", state.step))
            return ReActState(
                thought=f"step {state.step}",
                action="test",
                observation="obs",
                step=state.step + 1
            )
        
        react_loop._step = track_step
        result = await react_loop.run(initial_state=ReActState(thought="start"))
        
        assert len(execution_log) <= 5
        for idx, (event_type, step) in enumerate(execution_log):
            assert event_type == "step"
            assert step == idx + 1

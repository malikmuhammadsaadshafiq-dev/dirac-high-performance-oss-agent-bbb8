"""Dirac ReAct agent — streams step dicts via async generator."""
import json
import os
from typing import AsyncGenerator

from openai import AsyncOpenAI

from .tools import TOOL_DEFS, TOOL_DISPATCH

_client = AsyncOpenAI(
    api_key=os.getenv("NVIDIA_API_KEY", ""),
    base_url=os.getenv("NVIDIA_BASE_URL", "https://integrate.api.nvidia.com/v1"),
    timeout=300.0,  # 5-min hard timeout — NIM can stall silently
)

_SYSTEM = (
    "You are Dirac, a high-performance AI agent. Solve the user's task step-by-step.\n"
    "Reason before acting. Use tools when helpful. Finish with a clear final answer.\n"
    "Available tools: shell_exec, read_file, write_file, http_get."
)

MAX_STEPS = 15


async def run_agent(
    task: str, model: str = "kimi-k2-instruct"
) -> AsyncGenerator[dict, None]:
    """Yield step dicts: {idx, kind, content} — kinds: thought/tool_call/observation/final."""
    messages = [
        {"role": "system", "content": _SYSTEM},
        {"role": "user", "content": task},
    ]
    idx = 0

    for _ in range(MAX_STEPS):
        resp = await _client.chat.completions.create(
            model=model,
            messages=messages,
            tools=TOOL_DEFS,
            # tool_choice intentionally omitted — kimi-k2 hangs with forced tool_choice
        )
        msg = resp.choices[0].message

        if msg.tool_calls:
            # Emit thought if model included reasoning text alongside tool calls
            if msg.content:
                yield {"idx": idx, "kind": "thought", "content": msg.content}
                idx += 1

            # Append assistant turn with all tool calls
            messages.append({
                "role": "assistant",
                "content": msg.content,
                "tool_calls": [
                    {"id": tc.id, "type": "function",
                     "function": {"name": tc.function.name,
                                  "arguments": tc.function.arguments}}
                    for tc in msg.tool_calls
                ],
            })

            for tc in msg.tool_calls:
                fn = tc.function.name
                try:
                    args = json.loads(tc.function.arguments)
                except json.JSONDecodeError:
                    args = {}

                yield {"idx": idx, "kind": "tool_call",
                       "content": json.dumps({"name": fn, "args": args})}
                idx += 1

                handler = TOOL_DISPATCH.get(fn)
                try:
                    result = await handler(**args) if handler else f"Unknown tool: {fn}"
                except Exception as exc:
                    result = f"Tool error: {exc}"

                yield {"idx": idx, "kind": "observation", "content": result}
                idx += 1
                messages.append({"role": "tool", "tool_call_id": tc.id, "content": result})

        else:
            # No tool calls → final answer
            yield {"idx": idx, "kind": "final",
                   "content": msg.content or "(no response)"}
            return

    yield {"idx": idx, "kind": "final", "content": "Reached maximum step limit."}

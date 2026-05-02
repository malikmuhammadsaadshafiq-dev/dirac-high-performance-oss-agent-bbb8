import asyncio
import os
import tempfile

import httpx

_SANDBOX = os.path.join(tempfile.gettempdir(), "dirac_sandbox")
os.makedirs(_SANDBOX, exist_ok=True)


async def shell_exec(command: str) -> str:
    """Run shell command in sandboxed /tmp dir with 10-second timeout."""
    try:
        proc = await asyncio.create_subprocess_shell(
            command,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
            cwd=_SANDBOX,
        )
        stdout, stderr = await asyncio.wait_for(proc.communicate(), timeout=10)
        out = stdout.decode(errors="replace")
        err = stderr.decode(errors="replace")
        return (out + err).strip() or "(no output)"
    except asyncio.TimeoutError:
        return "Error: command timed out after 10 s"
    except Exception as exc:
        return f"Error: {exc}"


async def read_file(path: str) -> str:
    """Read a file from the sandbox (basename only for safety)."""
    safe = os.path.join(_SANDBOX, os.path.basename(path))
    try:
        with open(safe, "r", errors="replace") as fh:
            return fh.read()
    except FileNotFoundError:
        return f"Error: '{path}' not found in sandbox"
    except Exception as exc:
        return f"Error: {exc}"


async def write_file(path: str, content: str) -> str:
    """Write a file to the sandbox (basename only for safety)."""
    safe = os.path.join(_SANDBOX, os.path.basename(path))
    try:
        with open(safe, "w") as fh:
            fh.write(content)
        return f"Wrote {len(content)} bytes to {os.path.basename(path)}"
    except Exception as exc:
        return f"Error: {exc}"


async def http_get(url: str) -> str:
    """HTTP GET — returns up to 3 000 chars of response body."""
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            r = await client.get(url, follow_redirects=True)
            return r.text[:3000]
    except Exception as exc:
        return f"Error: {exc}"


TOOL_DISPATCH = {
    "shell_exec": shell_exec,
    "read_file": read_file,
    "write_file": write_file,
    "http_get": http_get,
}

TOOL_DEFS = [
    {"type": "function", "function": {
        "name": "shell_exec",
        "description": "Execute a shell command in a sandboxed /tmp dir (10 s timeout).",
        "parameters": {"type": "object", "properties": {
            "command": {"type": "string", "description": "Shell command"}},
            "required": ["command"]}}},
    {"type": "function", "function": {
        "name": "read_file",
        "description": "Read a file from the sandbox tmp dir.",
        "parameters": {"type": "object", "properties": {
            "path": {"type": "string", "description": "Filename to read"}},
            "required": ["path"]}}},
    {"type": "function", "function": {
        "name": "write_file",
        "description": "Write content to a file in the sandbox tmp dir.",
        "parameters": {"type": "object", "properties": {
            "path": {"type": "string"}, "content": {"type": "string"}},
            "required": ["path", "content"]}}},
    {"type": "function", "function": {
        "name": "http_get",
        "description": "HTTP GET request, returns up to 3000 chars of body.",
        "parameters": {"type": "object", "properties": {
            "url": {"type": "string", "description": "URL to fetch"}},
            "required": ["url"]}}},
]

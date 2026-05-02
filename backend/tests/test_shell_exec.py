"""Tests for shell_exec sandbox restrictions."""
import pytest
import os
import tempfile
from pathlib import Path
from app.tools.shell_exec import ShellExecutor, SandboxError


class TestShellExecSandbox:
    """Test that shell_exec blocks paths outside /tmp."""

    @pytest.fixture
    def executor(self):
        """Create a ShellExecutor with sandbox enabled."""
        return ShellExecutor(sandbox_dir="/tmp", enable_sandbox=True)

    @pytest.fixture
    def temp_dir(self):
        """Create a temporary directory for testing."""
        with tempfile.TemporaryDirectory() as tmpdir:
            yield tmpdir

    def test_block_absolute_path_outside_tmp(self, executor):
        """Should block execution with absolute paths outside /tmp."""
        with pytest.raises(SandboxError, match="Path outside sandbox"):
            executor.execute_command("cat /etc/passwd")

    def test_block_parent_directory_escape(self, executor):
        """Should block parent directory traversal (../../etc/passwd)."""
        with pytest.raises(SandboxError, match="Path escape attempt"):
            executor.execute_command("cat ../../etc/passwd")

    def test_block_home_directory_access(self, executor):
        """Should block home directory access."""
        with pytest.raises(SandboxError, match="Path outside sandbox"):
            executor.execute_command("cat ~user/.ssh/id_rsa")

    def test_block_symlink_escape(self, executor, temp_dir):
        """Should block symlink-based escapes."""
        link_path = os.path.join(temp_dir, "evil_link")
        os.symlink("/etc/passwd", link_path)
        
        with pytest.raises(SandboxError, match="Symlink.*outside"):
            executor.execute_command(f"cat {link_path}")

    def test_allow_tmp_commands(self, executor):
        """Should allow commands within /tmp."""
        result = executor.execute_command("echo 'hello' > /tmp/test.txt && cat /tmp/test.txt")
        assert "hello" in result.output
        assert result.exit_code == 0

    def test_allow_relative_paths_in_sandbox(self, executor):
        """Should allow relative paths when they resolve within sandbox."""
        executor.execute_command("mkdir -p /tmp/workdir")
        result = executor.execute_command("pwd")
        assert "/tmp" in result.output or "/var" in result.output

    def test_block_environment_variable_escape(self, executor):
        """Should not trust environment variable PATH manipulation."""
        with pytest.raises(SandboxError):
            executor.execute_command("PATH=/etc:/bin cat /etc/passwd")

    def test_block_redirection_escape(self, executor):
        """Should block output redirection outside sandbox."""
        with pytest.raises(SandboxError, match="invalid.*redirect"):
            executor.execute_command("echo test > /etc/hack.txt")

    def test_block_piped_escape_commands(self, executor):
        """Should block piped commands that escape sandbox."""
        with pytest.raises(SandboxError):
            executor.execute_command("echo /etc/passwd | xargs cat")

    def test_timeout_long_running_commands(self, executor):
        """Should timeout commands running too long."""
        with pytest.raises(TimeoutError):
            executor.execute_command(
                "while true; do echo test; done",
                timeout_seconds=2
            )

    def test_sandbox_filesystem_isolation(self, executor, temp_dir):
        """Files created in sandbox should not leak outside."""
        executor.execute_command("touch /tmp/sandbox_test_file")
        assert os.path.exists("/tmp/sandbox_test_file")
        
        # Cleanup
        os.remove("/tmp/sandbox_test_file")

    def test_block_sudo_commands(self, executor):
        """Should block sudo/privilege escalation."""
        with pytest.raises(SandboxError, match="sudo.*not allowed"):
            executor.execute_command("sudo cat /etc/passwd")

    def test_block_shell_injection(self, executor):
        """Should prevent shell injection via backticks/subshells."""
        with pytest.raises(SandboxError, match="injection.*attempt"):
            executor.execute_command("echo `cat /etc/passwd`")

    def test_safe_commands_execute(self, executor):
        """Safe commands should execute normally."""
        safe_commands = [
            "ls /tmp",
            "pwd",
            "date",
            "echo hello",
            "mkdir -p /tmp/test && rmdir /tmp/test",
        ]
        
        for cmd in safe_commands:
            result = executor.execute_command(cmd)
            assert result.exit_code == 0

    def test_resource_limits(self, executor):
        """Should enforce resource limits (memory, CPU)."""
        with pytest.raises(SandboxError, match="resource limit"):
            # This tries to allocate huge memory
            executor.execute_command(
                "dd if=/dev/zero of=/tmp/huge bs=1G count=100",
                memory_limit_mb=100
            )

    def test_command_logging(self, executor):
        """All executed commands should be logged."""
        executor.execute_command("echo 'test command'")
        
        assert len(executor.command_log) > 0
        assert any("echo" in cmd for cmd in executor.command_log)

    def test_sandbox_dir_customization(self):
        """Should support custom sandbox directory."""
        with tempfile.TemporaryDirectory() as custom_dir:
            executor = ShellExecutor(sandbox_dir=custom_dir, enable_sandbox=True)
            result = executor.execute_command(f"touch {custom_dir}/testfile")
            assert result.exit_code == 0

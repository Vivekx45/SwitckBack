"""Serial, network-free Python worker for local Switchback exercises."""
import json
import os
import resource
import selectors
import signal
import socketserver
import subprocess
import sys
import time
from http.server import BaseHTTPRequestHandler

SOCKET = "/run/practice/runner.sock"
MAX_OUTPUT = 32768


def restrict():
    # Runs after setsid in a single-threaded parent, before executing student code.
    os.setgroups([])
    os.setgid(65534)
    os.setuid(65534)
    for kind, value in (
        (resource.RLIMIT_CPU, 2),
        (resource.RLIMIT_AS, 120 * 1024 * 1024),
        (resource.RLIMIT_NPROC, 1),
        (resource.RLIMIT_NOFILE, 24),
        (resource.RLIMIT_CORE, 0),
        (resource.RLIMIT_FSIZE, 0),
    ):
        resource.setrlimit(kind, (value, value))


def execute(source, stdin):
    process = subprocess.Popen(
        [sys.executable, "-I", "-B", "-S", "-c", source],
        env={"LANG": "C.UTF-8"},
        cwd="/",
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        stderr=subprocess.DEVNULL,
        start_new_session=True,
        close_fds=True,
        preexec_fn=restrict,
    )
    output = bytearray()
    deadline = time.monotonic() + 5
    try:
        try:
            process.stdin.write(stdin.encode() + b"\n")
            process.stdin.close()
        except BrokenPipeError:
            pass
        with selectors.DefaultSelector() as selector:
            selector.register(process.stdout, selectors.EVENT_READ)
            while True:
                if not selector.select(max(0, deadline - time.monotonic())):
                    return 5, ""
                chunk = os.read(process.stdout.fileno(), 4096)
                if not chunk:
                    break
                output.extend(chunk)
                if len(output) > MAX_OUTPUT:
                    return 8, ""
        status = process.wait(timeout=max(0, deadline - time.monotonic()))
        return (3, output.decode(errors="replace")) if status == 0 else (11, "")
    except subprocess.TimeoutExpired:
        return 5, ""
    finally:
        if process.poll() is None:
            process.kill()
        process.wait()
        process.stdout.close()
        process.stdin.close()


class Handler(BaseHTTPRequestHandler):
    timeout = 8

    def log_message(self, *_):
        pass

    def do_POST(self):
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if self.path != "/run" or not 0 < size <= 100000:
                return self.send_error(400)
            data = json.loads(self.rfile.read(size))
            source, stdin = data["source_code"], data["stdin"]
            if not isinstance(source, str) or not isinstance(stdin, str):
                return self.send_error(400)
            if len(source.encode()) > 90000 or len(stdin.encode()) > 1024 or "\x00" in source:
                return self.send_error(400)
            status, stdout = execute(source, stdin)
            payload = json.dumps({"status": {"id": status}, "stdout": stdout}).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(payload)))
            self.end_headers()
            self.wfile.write(payload)
        except (KeyError, ValueError, TypeError):
            self.send_error(400)
        except (BrokenPipeError, ConnectionResetError):
            pass


if __name__ == "__main__":
    if os.path.exists(SOCKET):
        os.unlink(SOCKET)
    with socketserver.UnixStreamServer(SOCKET, Handler) as server:
        os.chmod(SOCKET, 0o660)
        server.serve_forever()

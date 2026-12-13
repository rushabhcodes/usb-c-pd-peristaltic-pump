"""Strict request/reply CDC client. Reconnect is always a new, disarmed session."""
from __future__ import annotations
import json
import threading
import time
from typing import Any
import serial
from serial.tools import list_ports

class PumpError(RuntimeError):
    pass

def ports() -> list[dict[str, Any]]:
    # The private test PID is not unique: do not infer pump identity from VID/PID.
    return [{"port": p.device, "description": p.description, "serial": p.serial_number}
            for p in list_ports.comports()]

class Pump:
    def __init__(self, port: str, *, transport=None, timeout: float = 0.4):
        if not port:
            raise ValueError("Select an explicit serial port")
        if not 0 < timeout <= 0.5:
            raise ValueError("timeout must be in (0, 0.5] seconds")
        self.serial = transport or serial.Serial(port, 115200, timeout=timeout, write_timeout=0.2)
        self._lock = threading.RLock()
        self._counter = 0
        self._error: BaseException | None = None
        self._quit = threading.Event()
        self._thread: threading.Thread | None = None
        self._closed = False
        self.identity: str | None = None
        self._last_uptime: int | None = None
        self._last_sequence: int | None = None
        self._last_run_seen = 0

    def _request(self, cmd: str, **fields) -> dict:
        with self._lock:
            if self._closed:
                raise PumpError("Connection closed; explicit new connection/arm required")
            if self._error and cmd != "stop":
                raise PumpError("Heartbeat/connection failed; no automatic retry") from self._error
            if self._counter >= 0xFFFFFFFF:
                if cmd != "stop":
                    raise PumpError("Request ID space exhausted; stop before device reset")
                # STOP is not a run and may reuse an ID. It must remain available.
                self._counter = 0xFFFFFFFF
            else:
                self._counter += 1
            request = {"v": 1, "id": str(self._counter), "cmd": cmd, **fields}
            frame = json.dumps(request, separators=(",", ":"), allow_nan=False).encode() + b"\n"
            if len(frame) > 256:
                raise ValueError("Frame exceeds firmware limit")
            try:
                if self.serial.write(frame) != len(frame):
                    raise PumpError("Short serial write")
                raw = self.serial.read_until(b"\n", 768)
                if not raw.endswith(b"\n") or len(raw) >= 768:
                    raise PumpError("Missing or oversized reply")
                response = json.loads(raw, parse_constant=lambda _: (_ for _ in ()).throw(ValueError("nonfinite JSON")))
                if (not isinstance(response, dict) or (type(response.get("v")) is not int or response.get("v") != 1)
                        or response.get("type") != "reply" or response.get("id") != request["id"]
                        or type(response.get("ok")) is not bool
                        or response.get("state") not in {"disarmed", "armed", "running", "fault"}
                        or not isinstance(response.get("device_id"), str)):
                    raise PumpError("Invalid or mismatched reply")
                if self.identity is not None and response["device_id"] != self.identity:
                    raise PumpError("Device identity changed")
                for field in ("uptime_ms", "sequence", "last_run_id"):
                    if type(response.get(field)) is not int or not 0 <= response[field] <= 0xFFFFFFFF:
                        raise PumpError("Invalid device counter")
                reset = response["last_run_id"] < self._last_run_seen
                if self._last_uptime is not None:
                    reset |= ((response["uptime_ms"]-self._last_uptime)&0xFFFFFFFF) > 0x7FFFFFFF
                    reset |= ((response["sequence"]-self._last_sequence)&0xFFFFFFFF) > 0x7FFFFFFF
                if reset:
                    self._error = PumpError("Device reset/counter rollback; explicit reconnect and arm required")
                    if cmd != "stop":
                        raise self._error
                self._last_uptime = response["uptime_ms"]
                self._last_sequence = response["sequence"]
                self._last_run_seen = max(self._last_run_seen, response["last_run_id"])
                if not response["ok"]:
                    raise PumpError(f"Device rejected {cmd}: {response.get('error')}")
                return response
            except BaseException as exc:
                # A rejected command or ambiguous transaction ends this client session.
                # STOP remains available; device heartbeat/deadline is independent.
                if cmd != "stop":
                    self._error = exc
                raise

    def __enter__(self):
        try:
            info = self._request("info")
            self.identity = info["device_id"]
            last = info.get("last_run_id")
            if type(last) is not int or not 0 <= last <= 0xFFFFFFFF:
                raise PumpError("Invalid run replay counter")
            self._counter = max(self._counter, last)
            self.stop()  # New connections never keep an earlier armed/run session alive.
            self._request("heartbeat")
            self._thread = threading.Thread(target=self._heartbeat, name="pump-heartbeat", daemon=True)
            self._thread.start()
            return self
        except BaseException as exc:
            try:
                self.close()
            except BaseException as cleanup:
                exc.add_note(f"STOP/close also failed: {cleanup}")
            raise

    def _heartbeat(self):
        while not self._quit.wait(0.25):
            try:
                self._request("heartbeat")
            except BaseException as exc:
                self._error = exc
                try:
                    self.stop()
                except BaseException:
                    pass  # Device timeout remains active if the transport is lost.
                return

    def info(self): return self._request("info")
    def status(self): return self._request("status")
    def arm(self): return self._request("arm")
    def clear_fault(self): return self._request("clear_fault")
    def stop(self): return self._request("stop")

    def run(self, *, duty_pct: int, duration_ms: int, direction: str = "forward") -> dict:
        # This method NEVER arms. Caller must explicitly arm inside the same context.
        if type(duty_pct) is not int or not 1 <= duty_pct <= 90:
            raise ValueError("duty_pct must be an integer in [1, 90]")
        if type(duration_ms) is not int or not 10 <= duration_ms <= 30000:
            raise ValueError("duration_ms must be an integer in [10, 30000]")
        if direction != "forward":
            raise ValueError("Reverse operation is not qualified")
        try:
            started = self._request("run", duty_pct=duty_pct, duration_ms=duration_ms, direction=direction)
            run_id = started["last_run_id"]
            deadline = time.monotonic() + duration_ms / 1000 + 1.0
            while time.monotonic() < deadline:
                time.sleep(0.05)
                status = self.status()
                if status.get("last_run_id") != run_id:
                    raise PumpError("Device reset or run identity changed")
                if status["state"] != "running":
                    if status["state"] == "disarmed" and status.get("reason") == "completed":
                        return status
                    raise PumpError(f"Run aborted: {status.get('reason')}")
            raise PumpError("Run completion deadline exceeded")
        finally:
            self.stop()

    def close(self):
        if self._closed:
            return
        self._quit.set()
        if self._thread and self._thread is not threading.current_thread():
            self._thread.join(timeout=1.2)
        try:
            self.stop()
        finally:
            self._closed = True
            self.serial.close()

    def __exit__(self, exc_type, exc, tb):
        try:
            self.close()
        except BaseException as cleanup:
            if exc is None:
                raise
            exc.add_note(f"STOP/close also failed: {cleanup}")
        return False

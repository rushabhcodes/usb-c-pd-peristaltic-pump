"""Adapter for usb-c-load-cell PR #2 at cfc676dcc947cdb352d09067daaf5fc1d4779da3.

Wire commands are literal ASCII, not the pump's JSON protocol. Calibration is
host-owned; V1 has no reliable USB serial identity. No upstream code is vendored.
"""
from __future__ import annotations
import json
import math
from pathlib import Path
import time
import serial
from .client import PumpError
from .mass import WeightSample

class CompanionScale:
    def __init__(self, port: str, *, device_id: str, calibration: dict,
                 transport=None, clock=time.monotonic):
        if not port or not isinstance(device_id, str) or not device_id.strip():
            raise ValueError("Explicit scale port and verified physical device label required")
        if set(calibration) != {"device_id", "tare_offset", "counts_per_unit", "unit"}:
            raise ValueError("Unsupported companion calibration format")
        if calibration["device_id"] != device_id or calibration["unit"] != "g":
            raise ValueError("Scale calibration must match the selected device and use grams")
        for field in ("tare_offset", "counts_per_unit"):
            value = calibration[field]
            if type(value) not in (int, float) or not math.isfinite(value):
                raise ValueError("Finite calibrated scale factor and tare required")
        if calibration["counts_per_unit"] == 0:
            raise ValueError("Zero scale factor")
        self.calibration, self.clock = dict(calibration), clock
        self.serial = transport or serial.Serial(port,115200,timeout=0.2,write_timeout=0.2)
        self.zero = 0.0
        self.closed = False
        self._reset_tracking()
        try:
            self._synchronize()
        except BaseException:
            self.serial.close(); self.closed = True
            raise

    @classmethod
    def open(cls, port: str, *, device_id: str, calibration_path: str):
        return cls(port,device_id=device_id,calibration=json.loads(Path(calibration_path).read_text()))

    def _reset_tracking(self):
        self.last_seq = self.last_uptime = self.last_dropped = None
        self.device_elapsed = 0
        self.epoch = None

    def _frame(self) -> dict:
        raw = self.serial.read_until(b"\n",257)
        if raw in (b"\n",b"\r\n"):return {"v":1,"type":"resync"}
        if len(raw)>256 or not raw.endswith(b"\n"):
            raise PumpError("Scale timeout, partial or overlong record")
        def fields(pairs):
            result={}
            for k,v in pairs:
                if k in result:raise ValueError("duplicate field")
                result[k]=v
            return result
        try:
            value=json.loads(raw,object_pairs_hook=fields,
                             parse_constant=lambda _: (_ for _ in ()).throw(ValueError("nonfinite JSON")))
        except (ValueError,UnicodeError) as e:
            raise PumpError("Invalid scale JSON") from e
        if not isinstance(value,dict) or type(value.get("v")) is not int or value["v"]!=1:
            raise PumpError("Unsupported scale protocol")
        if value.get("type")=="error":raise PumpError(f"Scale error: {value.get('error')}")
        if value.get("type")=="sample":
            for field in ("seq","uptime_ms","dropped"):
                if type(value.get(field)) is not int or not 0<=value[field]<=0xFFFFFFFF:
                    raise PumpError("Invalid scale sequence/time")
            if value.get("status")!="ok" or type(value.get("raw")) is not int or not -8388608<=value["raw"]<=8388607:
                raise PumpError("Scale timeout/saturation/invalid counts")
        elif value.get("type") not in {"info","ack"}:
            raise PumpError("Unknown scale record")
        return value

    def _command(self, command: str):
        frame=(command+"\n").encode("ascii")
        if self.serial.write(frame)!=len(frame):raise PumpError("Short scale write")
        deadline=self.clock()+1.0
        # Drain bounded in-flight samples/blank framing until this command's reply.
        for _ in range(64):
            if self.clock()>deadline:break
            response=self._frame()
            if command=="info" and response["type"]=="info":return response
            if response["type"]=="ack":
                if response.get("command")!=command:raise PumpError("Mismatched scale acknowledgement")
                return response
        raise PumpError("Scale command deadline")

    def _synchronize(self):
        self._command("stop")
        info=self._command("info")
        if (info.get("rate_sps") not in (10,80) or not isinstance(info.get("fw"),str)
                or not isinstance(info.get("hw"),str)):
            raise PumpError("Unsupported scale information")
        self._command("start")
        self._reset_tracking()

    def read(self) -> WeightSample:
        deadline=self.clock()+0.5
        for _ in range(64):
            if self.clock()>deadline:break
            frame=self._frame()
            if frame["type"]!="sample":continue
            now=self.clock()
            if self.last_seq is None:
                self.epoch=now
            else:
                seq_delta=(frame["seq"]-self.last_seq)&0xFFFFFFFF
                elapsed=(frame["uptime_ms"]-self.last_uptime)&0xFFFFFFFF
                if seq_delta!=1 or not 0<elapsed<0x80000000 or frame["dropped"]!=self.last_dropped:
                    raise PumpError("Scale reset, duplicate, dropped sample or sequence gap")
                self.device_elapsed+=elapsed
                # A fresh stop/start handshake anchors uptime to receipt time. Minimum
                # observed latency estimates generation time; growing backlog is rejected.
                self.epoch=min(self.epoch,now-self.device_elapsed/1000)
            stamp=self.epoch+self.device_elapsed/1000
            if now-stamp>0.5:raise PumpError("Stale scale sample backlog")
            self.last_seq,self.last_uptime,self.last_dropped=frame["seq"],frame["uptime_ms"],frame["dropped"]
            grams=(frame["raw"]-self.calibration["tare_offset"])/self.calibration["counts_per_unit"]
            if not math.isfinite(grams) or abs(grams)>10000:raise PumpError("Implausible scale mass")
            latest=WeightSample(grams-self.zero,stamp)
            # A 250 ms pump segment can queue multiple 10/80 SPS records. Check
            # EVERY queued sample for faults/continuity, then use the newest;
            # consuming just one per segment would accumulate stale measurements.
            if not self.serial.in_waiting:
                return latest
        raise PumpError("Scale sample backlog exceeded bounded drain")

    def tare(self):
        self._synchronize()
        self.zero=0.0
        values=[self.read().grams for _ in range(3)]
        if max(values)-min(values)>0.2:raise PumpError("Unstable scale container tare")
        # Relative container zero only: never overwrite the companion calibration file.
        self.zero=sum(values)/len(values)

    def close(self):
        if self.closed:return
        try:self._command("stop")
        finally:self.closed=True;self.serial.close()
    def __enter__(self):return self
    def __exit__(self,exc_type,exc,tb):
        try:self.close()
        except BaseException as cleanup:
            if exc is None:raise
            exc.add_note(f"Scale STOP/close also failed: {cleanup}")
        return False

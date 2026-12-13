import dataclasses
import json
import math
import os
import select
import subprocess
import time
import unittest
from pumpctl.client import Pump, PumpError
from pumpctl.calibration import Calibration
from pumpctl.mass import WeightSample, dispense_mass, simulated_demo

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
class NativeSerial:
    """Execute the ACTUAL firmware parser/state machine, with simulated I/O."""
    def __init__(self):
        self.proc = subprocess.Popen([ROOT+"/firmware/build-native/sim_server"], stdin=subprocess.PIPE, stdout=subprocess.PIPE)
        self.commands = []
        self.drop = None
        self.mutate = None
        self.current = None
    def write(self, frame):
        self.current = json.loads(frame)
        self.commands.append(self.current)
        self.proc.stdin.write(frame); self.proc.stdin.flush()
        return len(frame)
    def read_until(self, delimiter, size):
        if not select.select([self.proc.stdout],[],[],0.5)[0]: return b""
        raw = self.proc.stdout.readline(size)
        if self.drop == self.current["cmd"]:
            self.drop = None; return b""
        if self.mutate:
            value=json.loads(raw); self.mutate(value); return json.dumps(value).encode()+b"\n"
        return raw
    def pd_off(self):
        self.proc.stdin.write(b"!pd_off\n"); self.proc.stdin.flush()
        assert self.proc.stdout.readline() == b"ok\n"
    def reset(self):
        self.proc.stdin.write(b"!reset\n"); self.proc.stdin.flush()
        assert self.proc.stdout.readline() == b"ok\n"
    def close(self):
        self.proc.stdin.close(); self.proc.wait(timeout=1); self.proc.stdout.close()

class HostTests(unittest.TestCase):
    def test_native_firmware_roundtrip_and_cleanup(self):
        wire = NativeSerial()
        with Pump("explicit",transport=wire) as p:
            self.assertEqual(p.identity,"SIMULATED-PUMP")
            p.arm(); result=p.run(duty_pct=60,duration_ms=20)
            self.assertEqual(result["reason"],"completed")
            self.assertEqual(result["state"],"disarmed")
        self.assertEqual(sum(c["cmd"]=="run" for c in wire.commands),1)
        self.assertEqual(wire.commands[-1]["cmd"],"stop")

    def test_no_implicit_arm_or_retry(self):
        wire=NativeSerial()
        with Pump("explicit",transport=wire) as p:
            with self.assertRaises(PumpError):p.run(duty_pct=60,duration_ms=20)
        self.assertFalse(any(c["cmd"]=="arm" for c in wire.commands))
        self.assertEqual(sum(c["cmd"]=="run" for c in wire.commands),1)

    def test_heartbeat_failure_stops_and_poisoned_session(self):
        wire=NativeSerial()
        with Pump("explicit",transport=wire) as p:
            p.arm();wire.drop="heartbeat"
            p._thread.join(timeout=1.2)
            with self.assertRaises(PumpError):p.status()
        self.assertIn("stop",[c["cmd"] for c in wire.commands])

    def test_error_inside_context_always_stops(self):
        wire=NativeSerial()
        with self.assertRaisesRegex(ValueError,"application"):
            with Pump("explicit",transport=wire) as p:
                p.arm();raise ValueError("application failed")
        self.assertEqual(wire.commands[-1]["cmd"],"stop")

    def test_mismatched_reply_rejected(self):
        wire=NativeSerial()
        with Pump("explicit",transport=wire) as p:
            wire.mutate=lambda x:x.update(id="999")
            with self.assertRaises(PumpError):p.status()
            wire.mutate=None

    def test_mid_run_pd_fault_cleanup(self):
        wire=NativeSerial()
        with Pump("explicit",transport=wire) as p:
            p.arm();wire.pd_off()
            with self.assertRaises(PumpError):p.run(duty_pct=50,duration_ms=100)
        self.assertEqual(sum(c["cmd"]=="run" for c in wire.commands),1)
        self.assertEqual(wire.commands[-1]["cmd"],"stop")

    def test_reset_between_segments_requires_new_session(self):
        wire=NativeSerial()
        with Pump("explicit",transport=wire) as p:
            p.arm();p.run(duty_pct=60,duration_ms=20)
            wire.reset()
            with self.assertRaises(PumpError):p.status()
            with self.assertRaises(PumpError):p.arm()
        self.assertEqual(sum(c["cmd"]=="run" for c in wire.commands),1)

    def test_stop_available_after_id_exhaustion(self):
        wire=NativeSerial()
        with Pump("explicit",transport=wire) as p:
            p._counter=0xFFFFFFFF
            self.assertTrue(p.stop()["ok"])
            with self.assertRaises(PumpError):p.arm()
        self.assertEqual(wire.commands[-1]["cmd"],"stop")

    def test_calibration_bounds_identity_nonfinite(self):
        c=Calibration("a","pump","tube",60,1.2,100,10000,"2026-12-12T00:00:00Z")
        self.assertEqual(c.duration_for(1.2,device_id="a",pump="pump",tubing="tube"),1000)
        for v in (0,-1,math.nan,math.inf,100,True):
            with self.assertRaises(ValueError):c.duration_for(v,device_id="a",pump="pump",tubing="tube")
        with self.assertRaises(ValueError):c.duration_for(1,device_id="b",pump="pump",tubing="tube")
        for v in (0,-1,math.nan,math.inf,True):
            with self.assertRaises(ValueError):dataclasses.replace(c,flow_ml_s=v).validate()

    def test_simulated_50g_target(self):
        self.assertEqual(simulated_demo(),{"simulation":True,"target_g":50.0,"measured_g":50.0,"total_run_ms":5000})

    def test_mass_failure_paths_stop(self):
        class Rig:
            def __init__(self, failure):self.t=10.;self.n=0;self.stops=0;self.failure=failure;self.mass=0
            def clock(self):self.t+=.001;return self.t
            def settle(self,s):self.t+=s
            def tare(self):pass
            def read(self):
                self.n+=1
                value=WeightSample(self.mass,self.clock())
                if self.failure=="nan":return dataclasses.replace(value,grams=math.nan)
                if self.failure=="stale":return dataclasses.replace(value,sampled_at=self.t-2)
                if self.failure=="future":return dataclasses.replace(value,sampled_at=self.t+1)
                if self.failure=="uncalibrated":return dataclasses.replace(value,calibrated=False)
                if self.failure=="unit":return dataclasses.replace(value,unit="counts")
                if self.failure=="unstable":return dataclasses.replace(value,grams=self.n)
                if self.failure=="disconnect":raise OSError("scale disconnected")
                return value
            def arm(self):pass
            def run(self,**kw):
                if self.failure=="pump":raise PumpError("driver_fault")
                if self.failure=="jump":self.mass+=20
                elif self.failure=="overshoot":self.mass+=4
            def stop(self):self.stops+=1
        for failure in ("nan","stale","future","uncalibrated","unit","unstable","disconnect","pump","jump","overshoot","no_flow"):
            with self.subTest(failure=failure):
                rig=Rig(failure)
                with self.assertRaises((ValueError,PumpError,OSError)):
                    dispense_mass(rig,rig,1,operator_armed=True,clock=rig.clock,settle=rig.settle)
                self.assertEqual(rig.stops,1)

if __name__=="__main__":unittest.main()

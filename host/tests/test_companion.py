import json
import unittest
from pumpctl.companion import CompanionScale
from pumpctl.client import PumpError

CAL={"device_id":"fixture-01","tare_offset":1000,"counts_per_unit":100,"unit":"g"}
class Wire:
    def __init__(self):self.queue=[];self.commands=[];self.seq=0;self.ms=0;self.raw=2000;self.dropped=0;self.status="ok";self.now=10.
    @property
    def in_waiting(self):return sum(map(len,self.queue))
    def clock(self):return self.now
    def write(self,data):
        command=data.decode().strip();self.commands.append(command)
        value={"v":1,"type":"info","fw":"0.1.0","hw":"V1","rate_sps":10,"serial":None} if command=="info" else {"v":1,"type":"ack","command":command}
        self.queue.append(json.dumps(value).encode()+b"\n");return len(data)
    def read_until(self,delimiter,size):
        if self.queue:return self.queue.pop(0)
        self.seq=(self.seq+1)&0xFFFFFFFF;self.ms=(self.ms+100)&0xFFFFFFFF;self.now+=.1
        return json.dumps({"v":1,"type":"sample","seq":self.seq,"uptime_ms":self.ms,"raw":self.raw,"status":self.status,"dropped":self.dropped}).encode()+b"\n"
    def close(self):pass

def scale(wire,cal=None):return CompanionScale("explicit-scale",device_id="fixture-01",calibration=cal or CAL,transport=wire,clock=wire.clock)
class CompanionTests(unittest.TestCase):
    def test_actual_protocol_and_relative_tare_preserve_calibration(self):
        wire=Wire()
        with scale(wire) as s:
            self.assertEqual(s.read().grams,10)
            s.tare();self.assertEqual(s.read().grams,0)
            wire.raw=2500;self.assertEqual(s.read().grams,5)
            self.assertEqual(s.calibration,CAL)
        self.assertEqual(wire.commands,["stop","info","start","stop","info","start","stop"])
    def test_invalid_calibration_identity_units_and_factor(self):
        for changes in ({"unit":"kg"},{"counts_per_unit":None},{"counts_per_unit":0},{"device_id":"other"},{"counts_per_unit":True}):
            with self.subTest(changes=changes),self.assertRaises(ValueError):scale(Wire(),{**CAL,**changes})
    def test_sensor_fault_gap_reset_drop_and_backlog(self):
        for failure in ["timeout","saturated","gap","reset","dropped","stale","invalid_raw"]:
            with self.subTest(failure=failure):
                wire=Wire()
                with scale(wire) as s:
                    s.read()
                    if failure in ["timeout","saturated"]:wire.status=failure
                    elif failure=="gap":wire.seq+=2
                    elif failure=="reset":wire.ms=0xFFFF0000
                    elif failure=="dropped":wire.dropped+=1
                    elif failure=="stale":wire.now+=1
                    else:wire.raw=None
                    with self.assertRaises(PumpError):s.read()
    def test_sequence_and_uptime_wrap_are_valid(self):
        wire=Wire();wire.seq=0xFFFFFFFE;wire.ms=0xFFFFFF90
        with scale(wire) as s:
            s.read();self.assertEqual(s.read().grams,10)

    def test_segment_burst_uses_latest_and_checks_intermediate_records(self):
        for gap in (False,True):
            with self.subTest(gap=gap):
                wire=Wire()
                with scale(wire) as s:
                    s.read()
                    wire.now+=0.3
                    for i in range(3):
                        wire.seq+=2 if gap and i==1 else 1
                        wire.ms+=100
                        frame={"v":1,"type":"sample","seq":wire.seq,"uptime_ms":wire.ms,
                               "raw":2000+i*250,"status":"ok","dropped":0}
                        wire.queue.append(json.dumps(frame).encode()+b"\n")
                    if gap:
                        with self.assertRaises(PumpError):s.read()
                        wire.queue.clear()
                    else:
                        self.assertEqual(s.read().grams,15)
                        self.assertEqual(wire.in_waiting,0)

if __name__=="__main__":unittest.main()

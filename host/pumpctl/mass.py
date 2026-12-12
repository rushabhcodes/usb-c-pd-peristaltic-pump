"""Transport-independent mass dosing; the companion wire adapter is separate."""
from dataclasses import dataclass
import math
import time
from typing import Protocol
from .calibration import positive
from .client import PumpError

@dataclass(frozen=True)
class WeightSample:
    grams: float
    sampled_at: float  # host monotonic seconds, assigned by a real adapter on receipt
    calibrated: bool = True
    unit: str = "g"

class Scale(Protocol):
    def tare(self) -> None: ...
    def read(self) -> WeightSample: ...

class SegmentedPump(Protocol):
    def arm(self): ...
    def run(self, *, duty_pct: int, duration_ms: int): ...
    def stop(self): ...

def dispense_mass(pump: SegmentedPump, scale: Scale, target_g: float, *,
                  operator_armed: bool, duty_pct: int = 60, coast_margin_g: float = 0.5,
                  clock=time.monotonic, settle=time.sleep) -> dict:
    """Bench algorithm only. No retries/top-ups after any error or fault."""
    try:
        target_g = positive(target_g, "target_g")
        if operator_armed is not True:
            raise ValueError("Explicit operator arming is required")
        if target_g > 250 or not 0 <= coast_margin_g < target_g:
            raise ValueError("Target/margin outside bench limits")
        if type(duty_pct) is not int or not 1 <= duty_pct <= 90:
            raise ValueError("Invalid duty")
        start = clock()
        last_stamp = -math.inf
        def read() -> float:
            nonlocal last_stamp
            s = scale.read()
            if (not s.calibrated or s.unit != "g" or isinstance(s.grams, bool)
                    or not math.isfinite(s.grams) or abs(s.grams) > 10000
                    or not math.isfinite(s.sampled_at) or not 0 <= clock()-s.sampled_at <= 0.5
                    or s.sampled_at <= last_stamp):
                raise PumpError("Stale, uncalibrated or invalid weight sample")
            last_stamp = s.sampled_at
            return s.grams
        scale.tare()
        baseline = []
        for _ in range(3):
            settle(0.1); baseline.append(read())
        if max(baseline)-min(baseline) > 0.2 or abs(sum(baseline)/3) > 0.5:
            raise PumpError("Unstable tare")
        base = sum(baseline)/3
        total_run = 0
        previous = 0.0
        no_flow = 0
        while True:
            if clock()-start > 30 or total_run >= 10000:
                raise PumpError("Mass dispense time limit")
            measured = read()-base
            if measured < previous-0.5 or measured-previous > 10:
                raise PumpError("Implausible weight jump")
            if measured > target_g+2:
                raise PumpError("Mass overshoot cap")
            if measured >= target_g-coast_margin_g:
                # A final settled sample checks coast/drip overshoot after the last segment.
                settle(0.3); final = read()-base
                if final < measured-0.5 or final-measured > 10 or final > target_g+2:
                    raise PumpError("Settled mass/overshoot invalid")
                return {"target_g": target_g, "measured_g": final, "total_run_ms": total_run}
            if total_run:
                no_flow = no_flow+1 if measured-previous < 0.1 else 0
                if no_flow >= 5:
                    raise PumpError("No-flow threshold")
            previous = measured
            # Only normal segment completion permits another explicit arm. Any exception aborts.
            pump.arm(); pump.run(duty_pct=duty_pct, duration_ms=250)
            total_run += 250
            settle(0.1)
    finally:
        pump.stop()

def simulated_demo() -> dict:
    class Simulation:
        now = 0.0
        grams = 0.0
        stopped = True
        def clock(self): self.now += 0.001; return self.now
        def settle(self, seconds): self.now += seconds
        def tare(self): self.grams = 0.0
        def read(self): return WeightSample(self.grams, self.clock())
        def arm(self): self.stopped = False
        def run(self, *, duty_pct, duration_ms):
            self.now += duration_ms/1000
            self.grams += 10 * duration_ms/1000
            self.stopped = True
        def stop(self): self.stopped = True
    sim = Simulation()
    return {"simulation": True, **dispense_mass(sim, sim, 50, operator_armed=True, clock=sim.clock, settle=sim.settle)}

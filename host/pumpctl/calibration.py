"""One measured operating point, stored on the host; estimates only."""
from dataclasses import asdict, dataclass
import json
import math
from pathlib import Path

def positive(value: float, name: str) -> float:
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value) or value <= 0:
        raise ValueError(f"{name} must be positive and finite")
    return float(value)

@dataclass(frozen=True)
class Calibration:
    device_id: str
    pump: str
    tubing: str
    duty_pct: int
    flow_ml_s: float
    min_duration_ms: int
    max_duration_ms: int
    measured_at: str
    schema: int = 1

    def validate(self):
        if self.schema != 1 or not all(isinstance(s, str) and s.strip() for s in (self.device_id, self.pump, self.tubing, self.measured_at)):
            raise ValueError("Missing calibration identity/configuration")
        positive(self.flow_ml_s, "flow_ml_s")
        if type(self.duty_pct) is not int or not 1 <= self.duty_pct <= 90:
            raise ValueError("Invalid duty")
        if (type(self.min_duration_ms) is not int or type(self.max_duration_ms) is not int
                or not 10 <= self.min_duration_ms <= self.max_duration_ms <= 30000):
            raise ValueError("Invalid measured duration range")
        return self

    def duration_for(self, volume_ml: float, *, device_id: str, pump: str, tubing: str) -> int:
        self.validate()
        if (device_id, pump, tubing) != (self.device_id, self.pump, self.tubing):
            raise ValueError("Calibration does not match device/pump/tubing")
        ms = math.ceil(positive(volume_ml, "volume_ml") / self.flow_ml_s * 1000)
        if not self.min_duration_ms <= ms <= self.max_duration_ms:
            raise ValueError("Dose extrapolates beyond measured duration range")
        return ms

    def save(self, path: str):
        self.validate()
        Path(path).write_text(json.dumps(asdict(self), indent=2, allow_nan=False) + "\n")

    @classmethod
    def load(cls, path: str):
        return cls(**json.loads(Path(path).read_text())).validate()

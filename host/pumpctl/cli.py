import argparse
from datetime import datetime, timezone
import json
import time
from .client import Pump, ports
from .calibration import Calibration, positive
from .mass import simulated_demo, dispense_mass
from .companion import CompanionScale

def main():
    p = argparse.ArgumentParser(description="USB PD pump developer CLI; bench use only")
    p.add_argument("--port", help="Explicit CDC port; test VID/PID is not unique")
    sub = p.add_subparsers(dest="command", required=True)
    for cmd in ("list", "info", "status", "stop", "clear_fault", "arm", "simulate-mass"):
        sub.add_parser(cmd)
    run = sub.add_parser("run"); run.add_argument("--arm", action="store_true", required=True)
    run.add_argument("--duty", type=int, required=True); run.add_argument("--duration-ms", type=int, required=True)
    cal = sub.add_parser("calibrate", help="Save an already measured water flow operating point")
    cal.add_argument("--device-id", required=True); cal.add_argument("--pump", required=True); cal.add_argument("--tubing", required=True)
    cal.add_argument("--duty", type=int, required=True); cal.add_argument("--measured-ml", type=float, required=True)
    cal.add_argument("--seconds", type=float, required=True); cal.add_argument("--min-ms", type=int, required=True)
    cal.add_argument("--max-ms", type=int, required=True); cal.add_argument("--output", required=True)
    dose = sub.add_parser("dose", help="Estimated volume from a measured calibration")
    dose.add_argument("--arm", action="store_true", required=True); dose.add_argument("--calibration", required=True)
    dose.add_argument("--pump", required=True); dose.add_argument("--tubing", required=True); dose.add_argument("--ml", type=float, required=True)
    mass = sub.add_parser("mass", help="Bench mass dispense with the companion V1 raw-count protocol")
    mass.add_argument("--arm", action="store_true", required=True)
    mass.add_argument("--scale-port", required=True); mass.add_argument("--scale-device-id", required=True)
    mass.add_argument("--scale-calibration", required=True); mass.add_argument("--target-g", type=float, required=True)
    mass.add_argument("--duty", type=int, default=60)
    a = p.parse_args()
    if a.command == "list": print(json.dumps(ports(), indent=2)); return
    if a.command == "simulate-mass": print(json.dumps(simulated_demo(), indent=2)); return
    if a.command == "calibrate":
        seconds = positive(a.seconds, "seconds")
        if not a.min_ms <= seconds*1000 <= a.max_ms: p.error("Measured interval must lie within the validated duration range")
        c = Calibration(a.device_id,a.pump,a.tubing,a.duty,positive(a.measured_ml,"measured_ml")/seconds,
                        a.min_ms,a.max_ms,datetime.now(timezone.utc).isoformat())
        c.save(a.output); print(a.output); return
    if not a.port: p.error("--port is required")
    with Pump(a.port) as pump:
        if a.command == "run":
            pump.arm(); result = pump.run(duty_pct=a.duty,duration_ms=a.duration_ms)
        elif a.command == "dose":
            c = Calibration.load(a.calibration)
            ms = c.duration_for(a.ml,device_id=pump.identity,pump=a.pump,tubing=a.tubing)
            pump.arm(); result = {"estimated_volume_ml":a.ml,**pump.run(duty_pct=c.duty_pct,duration_ms=ms)}
        elif a.command == "mass":
            with CompanionScale.open(a.scale_port,device_id=a.scale_device_id,calibration_path=a.scale_calibration) as scale:
                result = dispense_mass(pump,scale,a.target_g,operator_armed=a.arm,duty_pct=a.duty)
        elif a.command == "arm":
            print(json.dumps(pump.arm())); print("Armed while connected; Ctrl-C stops and disarms.")
            try:
                while True: pump.status(); time.sleep(0.25)
            except KeyboardInterrupt: result = pump.stop()
        else: result = getattr(pump,a.command)()
        print(json.dumps(result,indent=2))

if __name__ == "__main__": main()

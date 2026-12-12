#!/usr/bin/env python3
"""Fail closed: routed geometry is necessary, never sufficient, for fabrication."""
import json
from pathlib import Path
errors = json.loads(Path('dist/index/errors.json').read_text()) if Path('dist/index/errors.json').exists() else [{'type':'no_fresh_build','message':'Run tsci build before manufacturing review'}]
blockers = [e for e in errors if not e.get('type', '').endswith('_warning')]
# A0 explicitly lacks required protection/qualification, even if routing is clean.
blockers.append({'type':'a0_incomplete_power_interlock','message':'PD power path, hardware stop latch, analog isolation, regeneration and component qualification are incomplete'})
print(json.dumps({'manufacturing_ready':False,'blockers':blockers},indent=2))
raise SystemExit(1)

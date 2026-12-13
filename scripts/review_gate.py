#!/usr/bin/env python3
"""Reject fabrication readiness when native errors or recorded review gates remain."""
import hashlib
import json
from pathlib import Path

errors_path=Path('dist/index/errors.json')
native_path=Path('dist/index/circuit.json')
errors=json.loads(errors_path.read_text()) if errors_path.exists() else [e for e in json.loads(native_path.read_text()) if e.get('type','').endswith('_error')]
blockers=[e for e in errors if not e.get('type','').endswith('_warning')]
manifest_path=Path('output/a1-validation.json')
if not manifest_path.exists():
    blockers.append(dict(type='missing_validation',message='Record the current fabrication review'))
else:
    manifest=json.loads(manifest_path.read_text())
    circuit_path=Path('dist/index/circuit.json')
    if not circuit_path.exists() or hashlib.sha256(circuit_path.read_bytes()).hexdigest()!=manifest['circuit_json_sha256']:
        blockers.append(dict(type='stale_validation',message='Validation does not match the native build'))
    for gate in manifest['fabrication_review_gates']:
        if not gate['passed']:blockers.append(dict(type=gate['name'],message=gate['remaining']))
provenance_path=Path('output/build-provenance.json')
if not provenance_path.exists():
    blockers.append(dict(type='missing_provenance',message='Export the native build and source hashes'))
else:
    provenance=json.loads(provenance_path.read_text())
    for name,expected in {**provenance['source_sha256'],**provenance['dependency_patch_sha256']}.items():
        path=Path(name)
        if not path.exists() or hashlib.sha256(path.read_bytes()).hexdigest()!=expected:
            blockers.append(dict(type='stale_source',message=f'Rebuild after changing {name}'))
ready=not blockers
print(json.dumps(dict(bare_pcb_fabrication_checks_passed=ready,scope='bare PCB only; assembly and prototype qualification tracked separately; no order authorization',blockers=blockers),indent=2))
raise SystemExit(0 if ready else 1)

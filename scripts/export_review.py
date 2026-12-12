#!/usr/bin/env python3
"""Extract a preliminary BOM/CPL from genuine build output. Never edit routes."""
import csv
import hashlib
import json
from pathlib import Path
src=Path('dist/index/circuit.json')
circuit=json.loads(src.read_text())
source={c['source_component_id']:c for c in circuit if c['type']=='source_component'}
dnp={c['source_component_id'] for c in circuit if c['type']=='pcb_component' and c.get('do_not_place')}
out=Path('output');out.mkdir(exist_ok=True)
with (out/'bom-preliminary.csv').open('w') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['reference','mpn','supplier','qualification'])
 for c in source.values():
  if c['source_component_id'] in dnp:continue
  w.writerow([c['name'],c.get('manufacturer_part_number','UNSELECTED'),json.dumps(c.get('supplier_part_numbers',{})),'UNQUALIFIED — do not order'])
with (out/'cpl-preliminary.csv').open('w') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['reference','center_x_mm','center_y_mm','rotation_deg','side','status'])
 for c in circuit:
  if c['type']!='pcb_component' or c.get('source_component_id') not in source or c.get('do_not_place'):continue
  w.writerow([source[c['source_component_id']]['name'],c['center']['x'],c['center']['y'],c['rotation'],c['layer'],'RAW TSCI CENTRES — supplier rotation/origin not qualified'])
# The file is copied byte-for-byte. TSX remains the editable design.
(out/'pump-controller.circuit.json').write_bytes(src.read_bytes())
(out/'build-provenance.json').write_text(json.dumps({
 'status':'PRELIMINARY — DO NOT FABRICATE',
 'tsci_version':'0.0.3341',
 'circuit_json_sha256':hashlib.sha256(src.read_bytes()).hexdigest(),
 'source_sha256':{str(p):hashlib.sha256(p.read_bytes()).hexdigest() for p in [Path('index.circuit.tsx'),*Path('src').glob('*.tsx'),*Path('imports').glob('*/*.tsx')]},
 'errors':json.loads(Path('dist/index/errors.json').read_text()),
},indent=2)+'\n')
print('Exported genuine preliminary Circuit JSON, BOM, CPL and source hashes')

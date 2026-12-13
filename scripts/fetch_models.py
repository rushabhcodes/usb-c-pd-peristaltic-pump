#!/usr/bin/env python3
"""Optional local-only CAD cache; no vendor binary CAD is redistributed in Git."""
import hashlib
import json
from pathlib import Path
import urllib.request
root=Path('output/local-vendor-models');root.mkdir(parents=True,exist_ok=True)
for model in json.loads(Path('research/model-provenance.json').read_text()):
 path=root/(model['part']+'.'+model['format'])
 if not path.exists():
  data=urllib.request.urlopen(model['url'],timeout=60).read()
  if hashlib.sha256(data).hexdigest()!=model['sha256']:
   raise SystemExit('Vendor model changed: '+model['part'])
  path.write_bytes(data)
 if hashlib.sha256(path.read_bytes()).hexdigest()!=model['sha256']:
  raise SystemExit('Cached vendor model hash mismatch: '+str(path))
print('Local CAD model hashes verified; redistribution terms remain unverified')

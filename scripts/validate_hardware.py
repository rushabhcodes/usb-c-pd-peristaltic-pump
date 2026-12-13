#!/usr/bin/env python3
"""Record actual CLI results, including nonzero exits. Does not waive DRC."""
import fcntl
import datetime
import json
import os
from pathlib import Path
import subprocess
import sys
import time
# Prefer the exact CLI locked by this repository over a global installation.
os.environ['PATH']=str(Path('node_modules/.bin').resolve())+os.pathsep+os.environ['PATH']
out=Path('output/checks');out.mkdir(parents=True,exist_ok=True)
lock=(out/'.validation.lock').open('w')
try:fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
except BlockingIOError:raise SystemExit('Another hardware validation is already running')
for old in out.glob('*.log'):old.unlink()
results=[]
def run(name,args,timeout=300):
 start=time.monotonic()
 logfile=out/(name+'.log')
 try:
  with logfile.open('w') as f:
   p=subprocess.run(args,stdout=f,stderr=subprocess.STDOUT,text=True,timeout=timeout)
  status=p.returncode
 except subprocess.TimeoutExpired:
  status=124
  with logfile.open('a') as f:f.write('\nVALIDATOR TIMEOUT — command did not complete\n')
 result={'name':name,'command':args,'exit_status':status,'seconds':round(time.monotonic()-start,2),'log':str(out/(name+'.log'))}
 results.append(result)
 (out/'results.json').write_text(json.dumps({'checked_utc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'results':results},indent=2)+'\n')
 print(name,'exit',status,flush=True)
 return status
if any(run(name,args) for name,args in [
 ('typecheck',['bun','run','typecheck']),
 ('netlist',['tsci','check','netlist','index.circuit.tsx']),
 ('schematic-placement',['tsci','check','schematic-placement','index.circuit.tsx']),
 ('placement',['tsci','check','placement','index.circuit.tsx'])]):
 raise SystemExit('Fix preflight issues before routing')
# Reject stale artifacts after a fatal generation error.
for old in ['dist/index/circuit.json','dist/index/errors.json']:
 if Path(old).exists():Path(old).unlink()
run('build',['tsci','build','index.circuit.tsx','--pcb-png','--schematic-png','--autorouter-timeout','180s','--autorouter-debug'],timeout=600)
if not Path('dist/index/circuit.json').exists():raise SystemExit('No genuine build output')
run('review-export',['python3','scripts/export_review.py'])
for name,args in [
 ('connectivity',['bun','test','tests']),
 ('source',['tsci','check','source','dist/index/circuit.json']),
 ('pins',['tsci','check','pin_specification','dist/index/circuit.json']),
 ('shorts',['tsci','check','shorts','dist/index/circuit.json']),
 ('pcb-style',['tsci','check','pcb-style','dist/index/circuit.json']),
 ('routing-difficulty',['tsci','check','routing-difficulty','dist/index/circuit.json']),
 ('manufacturing-gate',['python3','scripts/review_gate.py']),
]:run(name,args)
raise SystemExit(int(any(r['exit_status'] for r in results)))

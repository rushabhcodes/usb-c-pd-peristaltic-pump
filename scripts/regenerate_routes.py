#!/usr/bin/env python3
"""Rebuild real copper through tsci -> KiCad DSN -> FreeRouting -> tsci.

No purchasing, publishing, custom path search, or Circuit JSON editing.
Requires the pinned Bun/tsci packages, KiCad 9 Python API, Java 25 and the
verified FreeRouting 2.6.0 executable JAR. This can take several minutes.
"""
import argparse,hashlib,json,os,subprocess,sys
from pathlib import Path

ap=argparse.ArgumentParser(description=__doc__)
ap.add_argument('--java',required=True)
ap.add_argument('--freerouting-jar',required=True)
ap.add_argument('--work',default='.tscircuit/freerouting')
args=ap.parse_args()
root=Path(__file__).resolve().parents[1];os.chdir(root)
work=Path(args.work).resolve();work.mkdir(exist_ok=True,parents=True)
jar=Path(args.freerouting_jar).resolve()
expected='a2929fe37767a71d119f52ac99a1615a9aa2b0538742fa514ddafd72a7785729'
if hashlib.sha256(jar.read_bytes()).hexdigest()!=expected:raise SystemExit('FreeRouting JAR does not match the reviewed 2.6.0 release')
cli=['bunx','--no-install','tsci'];results=[]
def run(name,argv,allowed=(0,),env=None,timeout=900):
 with(work/(name+'.log')).open('w')as f:
  result=subprocess.run(argv,stdout=f,stderr=subprocess.STDOUT,env=env,timeout=timeout)
 results.append({'name':name,'argv':list(map(str,argv)),'exit_status':result.returncode})
 (work/'commands.json').write_text(json.dumps(results,indent=2)+'\n')
 if result.returncode not in allowed:raise SystemExit(f'{name} failed: see {work/(name+".log")}')
 print(name,'exit',result.returncode,flush=True)
run('authored',cli+['build','debug/manual-layout-only.circuit.tsx','--autorouter-debug'],allowed=(0,1))
native=root/'dist/debug/manual-layout-only/circuit.json';board=work/'pump.kicad_pcb';session=work/'pump.ses'
run('specctra',['/usr/bin/python3','scripts/routing_to_specctra.py',str(native),str(board)])
run('freerouting',[args.java,'-Xmx2500m','-Djava.awt.headless=true','-jar',str(jar),
 '--gui.enabled=false','--usage_and_diagnostic_data.disable_analytics=true',
 '--router.autorouter.max_passes=50','--router.optimizer.enabled=false','--router.max_threads=2',
 '--router.layers.routable=true,false,true,true','--router.automatic_neckdown=false',
 '--router.neck_width_um=200','--router.copper_to_edge_clearance_um=300','--router.hole_clearance_um=200',
 '--router.autorouter.via_touching_pad=false','--router.plane_as_obstacle=false',
 '-de',str(board.with_suffix('.dsn'))+'+'+str(board)+'+'+str(board.with_suffix('.kicad_pro')),
 '-do',str(session)])
log=(work/'freerouting.log').read_text()
if '(0 unrouted and 0 violations)'not in log:raise SystemExit('Router did not report zero open connections and zero violations')
packet=root/'routing/route-packet.json'
run('session-import',['/usr/bin/python3','scripts/import_routing_session.py',str(native),str(board),str(session),str(packet)])
run('power-paths',['/usr/bin/python3','scripts/audit_power_paths.py',str(work/'routed.kicad_pcb'),str(board)])
# Capture is deliberately a non-routing build. Exit 78 means input capture only;
# final tsci build and DRC remain mandatory after binding the real input.
cap=work/'native-input.json';env={**os.environ,'PUMP_CAPTURE_INPUT':str(cap),'PUMP_ROUTE_PACKET':str(packet)}
run('native-input',cli+['build','debug/freerouting-import.circuit.tsx','--autorouter-debug'],allowed=(78,),env=env)
if 'Native routing input captured'not in(work/'native-input.log').read_text():raise SystemExit('Native input capture failed')
data=json.loads(packet.read_text());data['native_input_sha256']=json.loads(cap.read_text())['sha256'];packet.write_text(json.dumps(data,indent=2)+'\n')
run('native-final',cli+['build','debug/freerouting-import.circuit.tsx','--pcb-png','--autorouter-debug'],env={**{k:v for k,v in os.environ.items()if k!='PUMP_CAPTURE_INPUT'},'PUMP_ROUTE_PACKET':str(packet)})
print('Native build passed. Export/review Gerbers, drills, BOM, CPL, snapshots and proposal separately; no order was placed.')

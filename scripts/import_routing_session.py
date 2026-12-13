#!/usr/bin/python3
"""Translate a genuine router session to native import geometry; never route."""
import sys,json,math,hashlib
from pathlib import Path
from collections import Counter
import pcbnew as k
native_path,board_path,session_path,packet_path=map(Path,sys.argv[1:])
c=json.loads(native_path.read_text());original=k.LoadBoard(str(board_path));routed=k.LoadBoard(str(board_path))
assert k.ImportSpecctraSES(routed,str(session_path)),'Session import failed'
def pads(b):
 return sorted((f.GetReference(),p.GetNumber(),p.GetPosition().x,p.GetPosition().y,p.GetSize().x,p.GetSize().y,p.GetShape(),p.GetDrillSize().x,p.GetDrillSize().y,p.GetNetname(),p.GetLayerSet().FmtBin()) for f in b.GetFootprints() for p in f.Pads())
assert pads(original)==pads(routed),'Router changed a pad, drill, net or side'
xy=lambda p:(k.ToMM(p.x)-100,100-k.ToMM(p.y))
layers={k.F_Cu:'top',k.In1_Cu:'inner1',k.In2_Cu:'inner2',k.B_Cu:'bottom'}
def geom(t):
 if t.GetClass()=='PCB_VIA':return (t.GetPosition().x,t.GetPosition().y,t.GetWidth(k.F_Cu),t.GetDrillValue(),t.GetNetname())
 return (t.GetStart().x,t.GetStart().y,t.GetEnd().x,t.GetEnd().y,t.GetWidth(),t.GetLayer(),t.GetNetname())
oldvias={geom(t)for t in original.GetTracks()if t.GetClass()=='PCB_VIA'}
newvias={geom(t)for t in routed.GetTracks()if t.GetClass()=='PCB_VIA'}
assert oldvias<=newvias,'Router removed or changed an authored via'
oldtracks=[t for t in original.GetTracks()if t.GetClass()=='PCB_TRACK']
# Subtract only collinear copper already authored in TSX. Junctions may split a
# fixed segment in SES; compare physical intervals with 10 nm precision.
def residuals(t):
 a=t.GetStart();z=t.GetEnd();dx=z.x-a.x;dy=z.y-a.y;L=math.hypot(dx,dy)
 if not L:return []
 intervals=[]
 for old in oldtracks:
  if old.GetNetname()!=t.GetNetname()or old.GetLayer()!=t.GetLayer()or old.GetWidth()<t.GetWidth():continue
  p=old.GetStart();q=old.GetEnd()
  if max(abs((p.x-a.x)*dy-(p.y-a.y)*dx),abs((q.x-a.x)*dy-(q.y-a.y)*dx))>10*L:continue
  u=((p.x-a.x)*dx+(p.y-a.y)*dy)/(L*L);v=((q.x-a.x)*dx+(q.y-a.y)*dy)/(L*L)
  lo=max(0,min(u,v));hi=min(1,max(u,v))
  if hi>lo:intervals.append((lo,hi))
 remaining=[];start=0
 for lo,hi in sorted(intervals):
  if lo>start+10/L:remaining.append((start,lo))
  start=max(start,hi)
 if start<1-10/L:remaining.append((start,1))
 return [(k.VECTOR2I(round(a.x+dx*u),round(a.y+dy*u)),k.VECTOR2I(round(a.x+dx*v),round(a.y+dy*v)))for u,v in remaining]
nets={x['name']:x['source_net_id']for x in c if x['type']=='source_net'}
traces=[];vias=[]
def wire(p,layer,width):
 x,y=xy(p);return {'route_type':'wire','x':round(x,9),'y':round(y,9),'width':k.ToMM(width),'layer':layers[layer]}
for t in routed.GetTracks():
 net=t.GetNetname();assert net in nets,net
 if t.GetClass()=='PCB_VIA':
  if geom(t)in oldvias:continue
  p=t.GetPosition();x,y=xy(p)
  vias.append({'net':net,'x':round(x,9),'y':round(y,9),'outer_diameter':k.ToMM(t.GetWidth(k.F_Cu)),'hole_diameter':k.ToMM(t.GetDrillValue())})
 elif t.GetClass()=='PCB_TRACK':
  for a,z in residuals(t):traces.append({'net':net,'source_net_id':nets[net],'route':[wire(a,t.GetLayer(),t.GetWidth()),wire(z,t.GetLayer(),t.GetWidth())]})
 else:raise ValueError(t.GetClass())
# Join degree-two segments into native polylines without changing copper.
# Keep branches, physical pads, and via contacts as real endpoints so native
# style/length checks can inspect complete runs rather than isolated segments.
via_xy={(v['x'],v['y'])for v in vias}
port_xy={(round(p['x'],9),round(p['y'],9))for p in c if p['type']=='pcb_port'}
def node(t,p):return (t['net'],p['layer'],p['width'],p['x'],p['y'])
adj={}
for i,t in enumerate(traces):
 for p in t['route']:adj.setdefault(node(t,p),[]).append(i)
remaining=set(range(len(traces)));merged=[]
def terminal(n):return len(adj[n])!=2 or n[-2:]in via_xy or any(math.hypot(n[-2]-x,n[-1]-y)<=.0001 for x,y in port_xy)
while remaining:
 i=min(remaining);t=traces[i];a,z=t['route'];na,nz=node(t,a),node(t,z)
 if not terminal(na)and terminal(nz):a,z=z,a
 points=[a];current=i
 while True:
  remaining.remove(current);edge=traces[current];p,q=edge['route']
  if node(edge,p)!=node(t,points[-1]):p,q=q,p
  points.append(q);n=node(edge,q)
  if terminal(n):break
  candidates=[j for j in adj[n]if j in remaining]
  if not candidates:break
  current=candidates[0]
 merged.append({**t,'route':points})
print('Combined',len(traces),'real wire segments into',len(merged),'polylines; retained',len(vias),'real through vias')
traces=merged
# A real plated via ending at the GND plane must be encoded as traversal of
# existing plated copper, not as an unconnected wire endpoint. No new copper
# or drill is introduced by these native through-pad contact records.
def inside_ring(p,vertices):
 x,y=p;inside=False
 for a,z in zip(vertices,vertices[1:]+vertices[:1]):
  if (a['y']>y)!=(z['y']>y) and x<(z['x']-a['x'])*(y-a['y'])/(z['y']-a['y'])+a['x']:inside=not inside
 return inside
ground_pours=[p for p in c if p['type']=='pcb_copper_pour' and p['layer']=='inner1' and p.get('source_net_id')==nets['GND']]
def in_ground(p):
 return any(inside_ring(p,z['brep_shape']['outer_ring']['vertices'])and not any(inside_ring(p,h['vertices'])for h in z['brep_shape']['inner_rings'])for z in ground_pours)
ground_vias={tuple(round(v,9)for v in xy(t.GetPosition())):k.ToMM(t.GetWidth(k.F_Cu))for t in routed.GetTracks()if t.GetClass()=='PCB_VIA'and t.GetNetname()=='GND'}
contacts=[]
for t in traces:
 if t['net']!='GND':continue
 route=t['route']
 for side in ['start','end']:
  point=route[0]if side=='start'else route[-1]
  if point['route_type']!='wire':continue
  pos=(point['x'],point['y'])
  if pos not in ground_vias:continue
  assert in_ground(pos),'Via does not contact the authored L2 GND region'
  layer=point['layer'];assert layer!='inner1'
  contact={'route_type':'through_obstacle','start':{'x':pos[0],'y':pos[1]},'end':{'x':pos[0],'y':pos[1]},'from_layer':'inner1'if side=='start'else layer,'to_layer':layer if side=='start'else 'inner1','width':ground_vias[pos]}
  if side=='start':route.insert(0,contact)
  else:route.append(contact)
  contacts.append({'x':pos[0],'y':pos[1],'wire_layer':layer,'plane_layer':'inner1'})

k.ZONE_FILLER(routed).Fill(routed.Zones());k.SaveBoard(str(board_path.with_name('routed.kicad_pcb')),routed)
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
packet={'status':'Real engine copper, pending final native DRC','native_input_sha256':None,'provenance':{str(p.name):sha(p)for p in [native_path,board_path,session_path,board_path.with_suffix('.dsn')]},'subtraction_tolerance_nm':10,'traces':traces,'vias':vias,'ground_plane_contacts':contacts}
packet_path.parent.mkdir(exist_ok=True,parents=True);packet_path.write_text(json.dumps(packet,indent=2)+'\n')
print('Imported real session:',len(traces),'new wire/via objects;',len(oldtracks),'authored segments and',len(oldvias),'authored vias retained')
print('Routed copper layers:',Counter(t.GetLayerName()for t in routed.GetTracks()if t.GetClass()=='PCB_TRACK'))
print('Wrote',packet_path)

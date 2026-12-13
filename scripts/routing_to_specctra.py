#!/usr/bin/python3
"""Format adapter: real tsci Circuit JSON -> KiCad API -> Specctra. No routing."""
import sys,json,math,hashlib
from pathlib import Path
from collections import Counter
import pcbnew as k
src=Path(sys.argv[1]); out=Path(sys.argv[2]); c=json.loads(src.read_text())
of=lambda t:[x for x in c if x['type']==t]
# This accepts an authored-only CLI capture. Open nets and fanout stubs are
# intentional here; other source geometry errors must be fixed before routing.
bad=[e for e in c if e['type'].endswith('_error') and e['type']!='pcb_port_not_connected_error' and not(e['type']=='pcb_trace_error' and 'dangling endpoint' in e.get('message',''))]
assert not bad,[(e['type'],e.get('message',''))for e in bad[:5]]
mm=k.FromMM
pt=lambda x,y:k.VECTOR2I(mm(100+x),mm(100-y))
size=lambda x,y:k.VECTOR2I(mm(x),mm(y))
layers={'top':k.F_Cu,'inner1':k.In1_Cu,'inner2':k.In2_Cu,'bottom':k.B_Cu}
def layer_set(items):
 s=k.LSET()
 for item in items:s.AddLayer(item)
 return s
parent={}
def root(n):
 parent.setdefault(n,n)
 if parent[n]!=n:parent[n]=root(parent[n])
 return parent[n]
def join(ids):
 for n in ids[1:]:parent[root(n)]=root(ids[0])
for t in of('source_trace'):join(t.get('connected_source_port_ids',[])+t.get('connected_source_net_ids',[]))
for v in of('source_manually_placed_via'):
 join([v['source_net_id']]+[p['source_port_id'] for p in of('source_port') if p['source_component_id']==v['source_manually_placed_via_id']])
b=k.BOARD();b.SetCopperLayerCount(4);b.GetDesignSettings().SetBoardThickness(mm(1.6))
ds=b.GetDesignSettings();ds.m_MinClearance=mm(.15);ds.m_TrackMinWidth=mm(.2)
ds.m_ViasMinSize=mm(.5);ds.m_MinThroughDrill=mm(.2);ds.m_ViasMinAnnularWidth=mm(.15)
ds.m_CopperEdgeClearance=mm(.3);ds.m_HoleClearance=mm(.2)

ns=b.GetDesignSettings().m_NetSettings;default=ns.GetDefaultNetclass()
default.SetClearance(mm(.15));default.SetTrackWidth(mm(.2));default.SetViaDiameter(mm(.5));default.SetViaDrill(mm(.2))
net_by_root={};net_by_name={}
for n in of('source_net'):
 net=k.NETINFO_ITEM(b,n['name']);b.Add(net);net_by_root[root(n['source_net_id'])]=net;net_by_name[n['name']]=net
source_ports={p['source_port_id']:p for p in of('source_port')};pcb_ports={p['pcb_port_id']:p for p in of('pcb_port')}
def get_net(port_id):
 p=pcb_ports.get(port_id,{})
 return net_by_root.get(root(p['source_port_id'])) if p.get('source_port_id') else None
sources={p['source_component_id']:p for p in of('source_component')}
footprints={}
for pc in of('pcb_component'):
 sc=sources.get(pc.get('source_component_id'))
 if not sc:continue
 fp=k.FOOTPRINT(b);fp.SetReference(sc['name']);fp.SetValue(sc.get('manufacturer_part_number',sc.get('ftype','')))
 fp.Reference().SetVisible(False);fp.Value().SetVisible(False);fp.SetLayer(layers[pc['layer']]);fp.SetPosition(pt(pc['center']['x'],pc['center']['y']));b.Add(fp);footprints[pc['pcb_component_id']]=fp
for p in of('pcb_smtpad')+of('pcb_plated_hole'):
 fp=footprints[p['pcb_component_id']];pad=k.PAD(fp);sp=source_ports.get(pcb_ports.get(p.get('pcb_port_id'),{}).get('source_port_id'),{})
 pad.SetNumber(str(sp.get('pin_number',p.get('pcb_port_id',p['type']))))
 shape=p['shape'];w=p.get('width',p.get('outer_width',p.get('rect_pad_width',p.get('outer_diameter',2*p.get('radius',0)))));h=p.get('height',p.get('rect_pad_height',p.get('outer_height',w)))
 if shape in ['circle']:pad.SetShape(k.PAD_SHAPE_CIRCLE)
 elif shape=='pill':pad.SetShape(k.PAD_SHAPE_OVAL)
 elif shape in ['rect','circular_hole_with_rect_pad']:
  radius=p.get('rect_border_radius',0)
  if radius:
   pad.SetShape(k.PAD_SHAPE_RECT) # Conservative envelope for native corner-clearance checks
  else:pad.SetShape(k.PAD_SHAPE_RECT)
 else:raise ValueError('Unsupported pad '+shape)
 pad.SetSize(size(w,h))
 if p['type']=='pcb_smtpad':
  pad.SetAttribute(k.PAD_ATTRIB_SMD);side=p['layer'];extra=[k.F_Mask,k.F_Paste] if side=='top' else [k.B_Mask,k.B_Paste]
  pad.SetLayerSet(layer_set([layers[side],*extra]))
 else:
  pad.SetAttribute(k.PAD_ATTRIB_PTH);dw=p.get('hole_diameter',p.get('hole_width'));dh=p.get('hole_height',dw)
  pad.SetDrillShape(k.PAD_DRILL_SHAPE_CIRCLE if abs(dw-dh)<1e-7 else k.PAD_DRILL_SHAPE_OBLONG);pad.SetDrillSize(size(dw,dh));pad.SetLayerSet(pad.PTHMask())
 pad.SetPosition(pt(p['x'],p['y']));net=get_net(p.get('pcb_port_id'))
 if net:pad.SetNet(net)
 fp.Add(pad)
# NPTHs remain real drill pads, independent of copper mounting-head keepouts.
for i,hole in enumerate(of('pcb_hole')):
 fp=k.FOOTPRINT(b);fp.SetReference('MH'+str(i));fp.SetPosition(pt(hole['x'],hole['y']));b.Add(fp)
 pad=k.PAD(fp);pad.SetNumber('');pad.SetAttribute(k.PAD_ATTRIB_NPTH);pad.SetShape(k.PAD_SHAPE_CIRCLE)
 d=hole.get('hole_diameter');assert hole.get('hole_shape')=='circle'
 pad.SetSize(size(d,d));pad.SetDrillSize(size(d,d));pad.SetLayerSet(pad.PTHMask());pad.SetPosition(pt(hole['x'],hole['y']));fp.Add(pad)
source_traces={t['source_trace_id']:t for t in of('source_trace')}
for t in of('pcb_trace'):
 st=source_traces.get(t.get('source_trace_id'),{});ids=st.get('connected_source_net_ids',[])+st.get('connected_source_port_ids',[])
 net=next((net_by_root[root(n)] for n in ids if root(n) in net_by_root),None)
 assert net,t.get('source_trace_id')
 r=t['route']
 for a,z in zip(r,r[1:]):
  assert a['route_type']==z['route_type']=='wire' and a['layer']==z['layer'],'Unexpected embedded via'
  if math.hypot(a['x']-z['x'],a['y']-z['y'])<1e-8:continue
  track=k.PCB_TRACK(b);track.SetStart(pt(a['x'],a['y']));track.SetEnd(pt(z['x'],z['y']));track.SetWidth(mm(a['width']));track.SetLayer(layers[a['layer']]);track.SetNet(net);track.SetLocked(True);b.Add(track)
for v in of('pcb_via'):
 via=k.PCB_VIA(b);via.SetViaType(k.VIATYPE_THROUGH);via.SetLayerPair(k.F_Cu,k.B_Cu);via.SetPosition(pt(v['x'],v['y']));[via.SetWidth(layer,mm(v['outer_diameter'])) for layer in layers.values()];via.SetDrill(mm(v['hole_diameter']));via.SetLocked(True)
 net=net_by_root.get(root(v['source_net_id']))
 assert net
 via.SetNet(net);b.Add(via)
# Board outline is authoritative from the native board dimensions.
bd=of('pcb_board')[0];x=bd['width']/2;y=bd['height']/2
for a,z in zip([(-x,-y),(x,-y),(x,y),(-x,y)],[ (x,-y),(x,y),(-x,y),(-x,-y)]):
 edge=k.PCB_SHAPE(b);edge.SetShape(k.SHAPE_T_SEGMENT);edge.SetLayer(k.Edge_Cuts);edge.SetWidth(mm(.05));edge.SetStart(pt(*a));edge.SetEnd(pt(*z));b.Add(edge)
def polygon_zone(vertices,layer,net=None,via_only=False):
 zone=k.ZONE(b);zone.SetLayer(layer)
 if net:zone.SetNet(net);zone.SetLocalClearance(mm(.2));zone.SetPadConnection(k.ZONE_CONNECTION_FULL)
 else:
  zone.SetIsRuleArea(True);zone.SetDoNotAllowVias(True);zone.SetDoNotAllowTracks(not via_only);zone.SetDoNotAllowCopperPour(not via_only);zone.SetDoNotAllowPads(False);zone.SetDoNotAllowFootprints(False)
 poly=zone.Outline();poly.NewOutline()
 for x,y in vertices:
  p=pt(x,y);poly.Append(p.x,p.y)
 b.Add(zone);return zone
polygon_zone([(-29.7,-29.7),(29.7,-29.7),(29.7,29.7),(-29.7,29.7)],k.In1_Cu,net_by_name['GND'])

for pour in of('pcb_copper_pour'):
 if pour['layer']!='top':continue
 shape=pour['brep_shape'];z=polygon_zone([(v['x'],v['y']) for v in shape['outer_ring']['vertices']],k.F_Cu,net_by_root[root(pour['source_net_id'])])
 for ring in shape['inner_rings']:
  poly=z.Outline();poly.NewHole()
  for v in ring['vertices']:
   p=pt(v['x'],v['y']);poly.Append(p.x,p.y)

for ko in of('pcb_keepout'):
 assert ko['shape']=='circle'
 x,y=ko['center']['x'],ko['center']['y'];r=ko['radius'];vertices=[(x-r,y-r),(x+r,y-r),(x+r,y+r),(x-r,y+r)] # Native DRC uses the conservative keepout bounding box
 for layer in ko['layers']:polygon_zone(vertices,layers[layer])
# Enforce the native 0.3 mm board-edge rule in the routing input.
for vertices in [ [(-30,-30),(-29.7,-30),(-29.7,30),(-30,30)],[(29.7,-30),(30,-30),(30,30),(29.7,30)],[(-30,-30),(30,-30),(30,-29.7),(-30,-29.7)],[(-30,29.7),(30,29.7),(30,30),(-30,30)]]:
 for layer in layers.values():polygon_zone(vertices,layer)
# A routing-only via exclusion protects the reference under the fixed USB pair.
# It leaves tracks, existing pads and the L2 plane available. Final native copper
# is independently checked by tests/usb-layout.test.ts after importing results.
for t in of('pcb_trace'):
 st=source_traces.get(t.get('source_trace_id'),{})
 if st.get('name') not in ['USB_MAIN_DP','USB_MAIN_DM']:continue
 for a,z in zip(t['route'],t['route'][1:]):
  dx,dy=z['x']-a['x'],z['y']-a['y'];L=math.hypot(dx,dy)
  if L<1e-7:continue
  margin=.8;nx,ny=-dy/L*margin,dx/L*margin
  polygon_zone([(a['x']+nx,a['y']+ny),(z['x']+nx,z['y']+ny),(z['x']-nx,z['y']-ny),(a['x']-nx,a['y']-ny)],k.F_Cu,via_only=True)
# Assign the source's declared power widths, without weakening minimum clearances.
for names,width in [(['PD_CONNECTOR','PD_RAW','PD_PROTECTED','MOTOR_12V','MOTOR_A','MOTOR_B'],1.5),(['HOST_3V3','HOST_5V','CORE_1V1'],.3),(['GND'],.4)]:
 cls=k.NETCLASS('W'+str(width));cls.SetClearance(mm(.15));cls.SetTrackWidth(mm(width));cls.SetViaDiameter(mm(.8 if width==1.5 else .5));cls.SetViaDrill(mm(.4 if width==1.5 else .2));ns.SetNetclass(cls.GetName(),cls)
 for name in names:ns.SetNetclassPatternAssignment(name,cls.GetName())
# Retain a verifiable geometry/net/layer signature through the KiCad round trip.
def copper_signature(board):
 pads=sorted((f.GetReference(),p.GetNumber(),p.GetPosition().x,p.GetPosition().y,
  p.GetSize().x,p.GetSize().y,p.GetShape(),p.GetAttribute(),p.GetDrillSize().x,p.GetDrillSize().y,
  p.GetNetname(),p.GetLayerSet().FmtBin(),round(p.GetRoundRectRadiusRatio(),8))
  for f in board.GetFootprints() for p in f.Pads())
 tracks=sorted((t.GetClass(),t.GetStart().x,t.GetStart().y,t.GetEnd().x,t.GetEnd().y,
  t.GetWidth(k.F_Cu) if t.GetClass()=='PCB_VIA' else t.GetWidth(),t.GetLayer(),t.GetNetname(),t.IsLocked())
  for t in board.GetTracks())
 return {'pads':pads,'tracks':tracks}
original_signature=copper_signature(b)
# Board and input are saved before routing; routes remain the engine's output.
out.parent.mkdir(exist_ok=True,parents=True);k.SaveBoard(str(out),b)
loaded=k.LoadBoard(str(out));assert loaded is not None,'KiCad round-trip failed'
expected=sorted((round(100+v['x'],6),round(100-v['y'],6),v['outer_diameter'],v['hole_diameter']) for v in of('pcb_via'))
actual=sorted((round(k.ToMM(v.GetPosition().x),6),round(k.ToMM(v.GetPosition().y),6),round(k.ToMM(v.GetWidth(k.F_Cu)),6),round(k.ToMM(v.GetDrillValue()),6)) for v in loaded.GetTracks() if v.GetClass()=='PCB_VIA')
assert expected==actual,'Via geometry did not survive KiCad serialization'
assert original_signature==copper_signature(loaded),'Pad/net/layer/fixed-copper round-trip mismatch'
print('footprints',len(list(b.GetFootprints())),'sides',Counter(b.GetLayerName(f.GetLayer()) for f in b.GetFootprints()),flush=True)
print('pads',sum(len(list(f.Pads())) for f in b.GetFootprints()),'tracks/vias',len(list(b.GetTracks())),flush=True)
assert k.ExportSpecctraDSN(b,str(out.with_suffix('.dsn'))),'DSN export failed'
print('Exported',out.with_suffix('.dsn'),flush=True)
out.with_suffix('.source.json').write_text(json.dumps({
 'native_input_sha256':hashlib.sha256(src.read_bytes()).hexdigest(),
 'kicad_version':k.GetBuildVersion(),
 'pads':len(original_signature['pads']),'fixed_copper_objects':len(original_signature['tracks']),
 'routing_envelopes':'Conservative rectangular outline of rounded motor pad; M2 keepout bounding boxes match native DRC; 0.3 mm edge strips retain the native edge margin plus routing clearance.',
 'layer_policy':'L2 GND reference; route only L1/L3/L4; no blind/buried or via-in-pad allowances',
 'copper_signature_sha256':hashlib.sha256(json.dumps(original_signature,sort_keys=True).encode()).hexdigest(),
},indent=2)+'\n')

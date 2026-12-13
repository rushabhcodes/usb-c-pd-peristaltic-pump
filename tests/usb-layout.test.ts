import { test, expect } from 'bun:test'
import { readFileSync } from 'node:fs'

const c: any[] = JSON.parse(readFileSync(process.env.CIRCUIT_JSON ?? 'dist/index/circuit.json','utf8'))
const of = (type: string) => c.filter(x => x.type === type)
const trace = (name: string) => {
  const s = of('source_trace').find(x => x.name === name)
  expect(s,name).toBeDefined()
  const sourcePorts=new Set(s.connected_source_port_ids)
  const pcbPorts=new Map(of('pcb_port').map(p=>[p.pcb_port_id,p.source_port_id]))
  const all = of('pcb_trace').filter(x => x.source_trace_id === s.source_trace_id &&
    sourcePorts.has(pcbPorts.get(x.route[0]?.start_pcb_port_id)) &&
    sourcePorts.has(pcbPorts.get(x.route.at(-1)?.end_pcb_port_id)))
  expect(all,name).toHaveLength(1)
  return all[0]
}
const length = (name: string) => trace(name).trace_length as number

test('the exported L2 ground copper covers the long USB trace widths', () => {
  const gnd=of('source_net').find(n=>n.name==='GND').source_net_id
  const planes=of('pcb_copper_pour').filter(p=>p.layer==='inner1' && p.source_net_id===gnd)
  expect(planes.length).toBeGreaterThan(0)
  const samples: {x:number;y:number}[]=[]
  const inside=(x: number,y: number,vertices: any[])=>{
    let result=false
    for(let i=0,j=vertices.length-1;i<vertices.length;j=i++) {
      const a=vertices[i],b=vertices[j]
      if((a.y>y)!==(b.y>y) && x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x) result=!result
    }
    return result
  }
  for(const name of ['USB_MAIN_DP','USB_MAIN_DM']) {
    const route=trace(name).route
    for(let i=1;i<route.length;i++) {
      const a=route[i-1],b=route[i],dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)
      const steps=Math.ceil(L/0.1)
      for(let k=0;k<=steps;k++) for(const offset of [-a.width/2,0,a.width/2]) {
        const x=a.x+dx*k/steps-dy*offset/L,y=a.y+dy*k/steps+dx*offset/L
        samples.push({x,y})
      }
    }
  }
  // The pour can fracture into several regions during final clearance clipping.
  // Require one connected region to cover BOTH complete main traces.
  const continuous=planes.some(p=>samples.every(({x,y})=>
    inside(x,y,p.brep_shape.outer_ring.vertices) &&
    !p.brep_shape.inner_rings.some((r:any)=>inside(x,y,r.vertices))))
  expect(continuous,'USB pair crosses a void or disconnected L2 region').toBe(true)
})

test('USB long pair stays on L1 with 0.15 mm coupled gap and bounded skew', () => {
  const p = trace('USB_MAIN_DP').route, m = trace('USB_MAIN_DM').route
  for (const r of [p,m]) for (const point of r) {
    expect(point.route_type).toBe('wire')
    expect(point.layer).toBe('top')
    expect(point.width).toBe(0.27)
  }
  // Measure corresponding straight runs in genuine exported copper, including
  // perpendicular separation through the paired 45 degree jog.
  for (let i=1;i<=5;i++) {
    const a=p[i],b=p[i+1],u=m[i],v=m[i+1]
    const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)
    expect(Math.abs(dx*(v.y-u.y)-dy*(v.x-u.x))).toBeLessThan(1e-7)
    const centre=Math.abs(dx*(u.y-a.y)-dy*(u.x-a.x))/L
    expect(centre-(a.width+u.width)/2).toBeCloseTo(0.15,6)
  }
  expect(Math.abs(length('USB_MAIN_DP')-length('USB_MAIN_DM'))).toBeLessThan(2)
  // Both D+ contacts and both D- contacts must work in either cable orientation.
  // D+ contact 1 uses two explicit barrels; include their 3.2 mm path length.
  const thickness=of('pcb_board')[0].thickness
  const bridge=trace('USB_DP_BRIDGE')
  for (const end of [bridge.route[0],bridge.route.at(-1)]) {
    const id=end.start_pcb_port_id ?? end.end_pcb_port_id
    const via=of('pcb_via').find(v=>v.pcb_port_ids?.includes(id))
    expect(via).toBeDefined()
    expect(via.layers).toEqual(['top','inner1','inner2','bottom'])
  }
  const dp0=length('USB_MCU_DP')+length('USB_MAIN_DP')+length('USB_DP_ESD')
  const dm0=length('USB_MCU_DM')+length('USB_MAIN_DM')
  for (const [name,extra] of [['USB_CONNECTOR_DP1',length('USB_DP_BRIDGE')+2*thickness],['USB_CONNECTOR_DP2',0]] as const) {
    for (const other of ['USB_CONNECTOR_DM1','USB_CONNECTOR_DM2']) {
      expect(Math.abs(dp0+length(name)+extra-dm0-length(other))).toBeLessThan(8)
    }
  }
  // This geometric budget applies to 12 Mbit/s USB full speed. It is not an
  // impedance measurement or a claim of 480 Mbit/s high-speed qualification.
})

test('flash bypass exposed copper gap is below 1 mm', () => {
  const t=trace('FLASH_POWER_BYPASS'),r=t.route
  const pads=of('pcb_smtpad')
  const a=pads.find(p=>p.pcb_port_id===r[0].start_pcb_port_id)
  const b=pads.find(p=>p.pcb_port_id===r.at(-1).end_pcb_port_id)
  expect(a).toBeDefined();expect(b).toBeDefined()
  expect(Math.abs(a.x-b.x)).toBeLessThan(1e-6)
  const gap=Math.abs(a.y-b.y)-(a.height+b.height)/2
  expect(gap).toBeGreaterThanOrEqual(0)
  expect(gap).toBeLessThan(1)
  expect(t.trace_length).toBeLessThan(2.1)
})

import { test, expect } from 'bun:test'
import { readFileSync } from 'node:fs'

// Inspect genuine tsci copper. XY trace lengths alone omit the through-board
// barrel, which is a material part of a backside bypass connection.
const c: any[] = JSON.parse(readFileSync(process.env.CIRCUIT_JSON ?? 'dist/index/circuit.json', 'utf8'))
const of = (type: string) => c.filter(x => x.type === type)
const pcbTrace = (name: string) => {
  const s = of('source_trace').find(x => x.name === name)
  expect(s, name).toBeDefined()
  const sourcePorts=new Set(s.connected_source_port_ids)
  const pcbPorts=new Map(of('pcb_port').map(p=>[p.pcb_port_id,p.source_port_id]))
  const traces = of('pcb_trace').filter(x => x.source_trace_id === s.source_trace_id &&
    sourcePorts.has(pcbPorts.get(x.route[0]?.start_pcb_port_id)) &&
    sourcePorts.has(pcbPorts.get(x.route.at(-1)?.end_pcb_port_id)))
  expect(traces, `${name} must have one continuous fixed trace`).toHaveLength(1)
  return traces[0]
}
const length = (t: any) => t.route.slice(1).reduce((n: number, p: any, i: number) => {
  const q = t.route[i]
  expect(p.route_type).toBe('wire')
  expect(p.layer).toBe(q.layer)
  return n + Math.hypot(p.x - q.x, p.y - q.y)
}, 0)

test('RP2040 bypass paths have one explicit barrel and bounded conductor length', () => {
  const thickness = of('pcb_board')[0].thickness
  expect(thickness).toBe(1.6)
  // Local layout budgets, not a signal-integrity or prototype qualification.
  const limits: [string, number, number][] = [
    ['C_IO1',1,3.3], ['C_IO10',10,3.3], ['C_IO22',22,3.3],
    ['C_IO33',33,3.3], ['C_IO42',42,3.3], ['C_IO49',49,3.4],
    ['C_USB',48,4.3], ['C_ADC',43,5.2], ['C_VREG_IN',44,4.3],
    ['C_VREG_OUT',45,3.6], ['C_DVDD23',23,4.2], ['C_DVDD50',50,4.0],
  ]
  const ports = new Map(of('pcb_port').map(x => [x.pcb_port_id, x]))
  for (const [name,pin,max] of limits) {
    const escape = pcbTrace(`MCU_PIN${pin}_ESCAPE`)
    const power = pcbTrace(`${name}_POWER`)
    const a = escape.route.at(-1), b = power.route.at(-1)
    expect(a.layer).toBe('top'); expect(b.layer).toBe('bottom')
    expect(Math.hypot(a.x-b.x,a.y-b.y), name).toBeLessThan(1e-6)
    const top = ports.get(a.end_pcb_port_id)!, bottom = ports.get(b.end_pcb_port_id)!
    expect(top.source_component_id, name).toBe(bottom.source_component_id)
    const via = of('pcb_via').find(v => v.pcb_port_ids?.includes(top.pcb_port_id))
    expect(via, name).toBeDefined()
    expect(via.pcb_port_ids).toContain(bottom.pcb_port_id)
    expect(via.hole_diameter).toBe(0.2)
    expect(via.outer_diameter).toBe(0.5)
    expect(length(escape)+thickness+length(power), name).toBeLessThanOrEqual(max)
    const ground = pcbTrace(`${name}_RETURN`)
    expect(ground.route.every((p: any) => p.layer === 'bottom'), name).toBe(true)
    const groundEnd = ports.get(ground.route.at(-1).end_pcb_port_id)!
    const groundVia = of('pcb_via').find(v => v.pcb_port_ids?.includes(groundEnd.pcb_port_id))
    const gnd = of('source_net').find(n => n.name === 'GND')!
    expect(groundVia?.source_net_id, name).toBe(gnd.source_net_id)
    expect(groundVia?.layers).toContain('inner1')
  }
})

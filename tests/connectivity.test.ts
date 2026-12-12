import { describe, test, expect } from 'bun:test'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

type Item = { type: string; [key: string]: any }
// Read ONLY real tsci output. This test does not construct or patch Circuit JSON.
const circuit: Item[] = JSON.parse(readFileSync('dist/index/circuit.json', 'utf8'))
const of = (type: string) => circuit.filter(x => x.type === type)
const component = (name: string) => {
  const c = of('source_component').find(x => x.name === name)
  if (!c) throw new Error(`Missing component ${name}`)
  return c
}
const port = (name: string, pin: number) => {
  const p = of('source_port').find(x => x.source_component_id === component(name).source_component_id && Number(x.pin_number) === pin)
  if (!p) throw new Error(`Missing pin ${name}.${pin}`)
  return p
}
// Derive connectivity independently from source traces, rather than trusting labels.
const parent = new Map<string, string>()
function root(id: string): string {
  const p = parent.get(id)
  if (!p) { parent.set(id, id); return id }
  if (p === id) return id
  const result = root(p); parent.set(id, result); return result
}
for (const t of of('source_trace')) {
  const ids = [...(t.connected_source_port_ids ?? []), ...(t.connected_source_net_ids ?? [])]
  for (const id of ids.slice(1)) parent.set(root(id), root(ids[0]))
}
const netId = (name: string) => {
  const n = of('source_net').find(x => x.name === name)
  if (!n) throw new Error(`Missing net ${name}`)
  return n.source_net_id as string
}
const on = (name: string, pin: number, net: string) => expect(root(port(name,pin).source_port_id)).toBe(root(netId(net)))
const separate = (a: string, b: string) => expect(root(netId(a))).not.toBe(root(netId(b)))

describe('electrical review invariants (not a fabrication approval)', () => {
  test('review JSON and source provenance are fresh', () => {
    const provenance: {circuit_json_sha256: string; source_sha256: Record<string,string>} = JSON.parse(readFileSync('output/build-provenance.json','utf8'))
    const sha = (path: string) => createHash('sha256').update(readFileSync(path)).digest('hex')
    expect(sha('dist/index/circuit.json')).toBe(provenance.circuit_json_sha256)
    for (const [path,hash] of Object.entries(provenance.source_sha256)) expect(sha(path),path).toBe(hash)
  })
  test('PD and host connector VBUS are separate domains in both cable orientations', () => {
    for (const pin of [7,8,17,18]) { on('J_PD',pin,'PD_RAW'); on('J_DATA',pin,'HOST_5V') }
    for (const a of ['PD_RAW','PD_PROTECTED','MOTOR_12V'])
      for (const b of ['HOST_5V','HOST_3V3','CORE_1V1']) separate(a,b)
    on('J_DATA',11,'USB_DP'); on('J_DATA',13,'USB_DP')
    on('J_DATA',12,'USB_DM'); on('J_DATA',14,'USB_DM')
    on('R_DP',1,'USB_DP'); on('R_DP',2,'MCU_DP'); on('U_MCU',47,'MCU_DP')
    on('R_DM',1,'USB_DM'); on('R_DM',2,'MCU_DM'); on('U_MCU',46,'MCU_DM')
  })
  test('RP2040 power, core regulator, TESTEN and QSPI match manufacturer pin numbers', () => {
    for (const pin of [1,10,22,33,42,43,44,48,49]) on('U_MCU',pin,'HOST_3V3')
    for (const pin of [23,45,50]) on('U_MCU',pin,'CORE_1V1')
    on('U_MCU',19,'GND'); on('U_MCU',57,'GND')
    for (const [pin,net] of [[51,'QSPI_D3'],[52,'QSPI_CLK'],[53,'QSPI_D0'],[54,'QSPI_D2'],[55,'QSPI_D1'],[56,'QSPI_CS']] as const) on('U_MCU',pin,net)
    for (const [pin,net] of [[1,'QSPI_CS'],[2,'QSPI_D1'],[3,'QSPI_D2'],[4,'GND'],[5,'QSPI_D0'],[6,'QSPI_CLK'],[7,'QSPI_D3'],[8,'HOST_3V3']] as const) on('U_FLASH',pin,net)
  })
  test('PD dead-battery connections have no parallel discrete Rd resistors', () => {
    on('U_PD',1,'PD_CC1'); on('U_PD',2,'PD_CC1'); on('J_PD',15,'PD_CC1')
    on('U_PD',4,'PD_CC2'); on('U_PD',5,'PD_CC2'); on('J_PD',9,'PD_CC2')
    on('U_PD',24,'PD_RAW'); on('U_PD',22,'GND'); on('U_PD',25,'GND')
    for (const net of ['PD_CC1','PD_CC2']) {
      const members = of('source_port').filter(p => root(p.source_port_id) === root(netId(net)))
      expect(members).toHaveLength(3)
    }
  })
  test('A0 deliberately cannot energize the motor or feed an unpowered ADC', () => {
    separate('PD_RAW','PD_PROTECTED'); separate('ENABLE_REQUEST','DRV_SLEEP')
    const members = of('source_port').filter(p => root(p.source_port_id) === root(netId('DRV_SLEEP')))
    expect(members.map(p => p.source_component_id).sort()).toEqual([component('U_DRV').source_component_id,component('R_SLEEP').source_component_id].sort())
    on('U_DRV',3,'DRV_SLEEP'); on('R_SLEEP',2,'GND')
    on('U_BUCK',3,'BUCK_EN'); on('R_BUCK_EN',2,'GND')
    separate('IPROPI_LOCAL','CURRENT_ADC'); on('U_MCU',38,'CURRENT_ADC'); on('R_ADC_SAFE',2,'GND')
    on('U_MCU',30,'PD_QUALIFIED'); on('R_PD_SAFE',2,'GND')
    on('U_DRV',8,'MOTOR_A'); on('U_DRV',10,'MOTOR_B'); on('U_DRV',11,'MOTOR_12V')
    for (const pin of [9,15,17]) on('U_DRV',pin,'GND')
  })
  test('every connected source pin has a real pad or plated hole, including exposed pads', () => {
    const connected = new Set(of('source_trace').flatMap(x => x.connected_source_port_ids ?? []))
    for (const p of of('source_port').filter(p => connected.has(p.source_port_id))) {
      const pcbPort = of('pcb_port').find(x => x.source_port_id === p.source_port_id)
      expect(pcbPort,`${p.source_component_id}.${p.pin_number} has no PCB port`).toBeDefined()
      const pads = [...of('pcb_smtpad'),...of('pcb_plated_hole')].filter(x => x.pcb_port_id === pcbPort?.pcb_port_id)
      expect(pads.length,`${p.name} has no copper pad`).toBeGreaterThan(0)
    }
  })
})

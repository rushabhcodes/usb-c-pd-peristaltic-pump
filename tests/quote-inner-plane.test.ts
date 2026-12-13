import { test, expect } from 'bun:test'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

// Genuine CLI-produced review JSON; no synthetic or edited routing geometry.
test('offline quote accepts a native inner copper plane', () => {
  const circuit=JSON.parse(readFileSync('output/pump-controller.circuit.json','utf8'))
  expect(circuit.some((e:any)=>e.type==='pcb_copper_pour' && e.layer==='inner1')).toBe(true)
  const result=spawnSync('bunx',['--no-install','tsci','quote','estimate',
    'output/pump-controller.circuit.json','--quantity','100','--assembled','100','--json'],
    {encoding:'utf8',timeout:120_000,maxBuffer:2_000_000})
  expect(result.status,result.stderr).toBe(0)
  const quote=JSON.parse(result.stdout)
  expect(quote.features.numLayers).toBeGreaterThanOrEqual(4)
  expect(quote.order.quantity).toBe(100)
  expect(quote.fabricationTotal).toBeGreaterThan(0)
},130_000)

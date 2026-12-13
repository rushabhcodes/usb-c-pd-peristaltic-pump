import { test, expect } from 'bun:test'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

// A fixed top trace plus a top-to-bottom connection across a reserved plane.
// The unpatched pipeline reports No path; this uses the real native CLI/DRC.
test('native router crosses a reserved inner plane with a legal through via', () => {
  const run=(args:string[])=>spawnSync('bunx',['--no-install','tsci',...args],
    {encoding:'utf8',timeout:120_000,maxBuffer:1_000_000})
  const build=run(['build','tests/fixtures/plane-via.circuit.tsx',
    '--autorouter-threads','1','--autorouter-timeout','60s'])
  expect(build.status,build.stdout+'\n'+build.stderr).toBe(0)
  const path='dist/tests/fixtures/plane-via/circuit.json'
  const circuit=JSON.parse(readFileSync(path,'utf8'))
  expect(circuit.filter((e:any)=>e.type.endsWith('_error'))).toEqual([])
  expect(circuit.some((e:any)=>e.type==='pcb_copper_pour' && e.layer==='inner1')).toBe(true)
  const vias=circuit.filter((e:any)=>e.type==='pcb_via')
  expect(vias.length).toBeGreaterThan(0)
  expect(vias.every((v:any)=>Math.abs(v.x)<9.5 && Math.abs(v.y)<9.5)).toBe(true)
  const shorts=run(['check','shorts',path])
  expect(shorts.status,shorts.stdout+'\n'+shorts.stderr).toBe(0)
},240_000)

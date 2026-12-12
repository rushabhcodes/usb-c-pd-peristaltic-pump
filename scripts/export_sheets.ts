import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { convertCircuitJsonToSchematicSvg } from 'circuit-to-svg'
const circuit = JSON.parse(readFileSync('dist/index/circuit.json', 'utf8'))
mkdirSync('output/schematic', { recursive: true })
for (const sheet of circuit.filter((e: any) => e.type === 'schematic_sheet')) {
  const svg = convertCircuitJsonToSchematicSvg(circuit, {
    schematicSheetId: sheet.schematic_sheet_id, width: 2000, height: 1400,
  })
  writeFileSync(`output/schematic/${sheet.name}.svg`, svg)
}
console.log('Rendered every sheet from complete, unmodified tsci Circuit JSON')

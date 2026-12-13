import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["pin1"],
  pin2: ["pin2"],
  pin3: ["pin3"],
  pin4: ["pin4"]
} as const

export const LTV_817S_TA1_C = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={pinLabels}
      symbol={
        <symbol>
          <schematicrect schX={0} schY={0} width={1} height={0.68} strokeWidth={0.02} color="#880000" />
          <port name="pin1" pinNumber={1} aliases={["1"]} direction="left" schX={-0.9} schY={0.2} schStemLength={0.4} />
          <port name="pin2" pinNumber={2} aliases={["2"]} direction="left" schX={-0.9} schY={-0.2} schStemLength={0.4} />
          <port name="pin3" pinNumber={3} aliases={["3"]} direction="right" schX={0.9} schY={-0.2} schStemLength={0.4} />
          <port name="pin4" pinNumber={4} aliases={["4"]} direction="right" schX={0.9} schY={0.2} schStemLength={0.4} />
          <schematicpath points={[{"x":0.5,"y":0.2},{"x":0.3,"y":0.06}]} strokeColor="#880000" />
          <schematicpath points={[{"x":0.3,"y":-0.06},{"x":0.5,"y":-0.2}]} strokeColor="#880000" />
          <schematicpath points={[{"x":0.3,"y":0.18},{"x":0.3,"y":-0.18}]} strokeColor="#880000" />
          <schematicpath points={[{"x":0.5,"y":-0.2},{"x":0.44,"y":-0.1},{"x":0.38,"y":-0.18},{"x":0.5,"y":-0.2}]} strokeColor="#880000" isFilled fillColor="#880000" />
          <schematicpath svgPath="M 0.06 -0.16 L 0.02 -0.08 L -0.02 -0.12 Z" strokeColor="#880000" isFilled fillColor="#880000" />
          <schematicpath svgPath="M 0.12 -0.08 L 0.08 0 L 0.04 -0.04 Z" strokeColor="#880000" isFilled fillColor="#880000" />
          <schematicpath points={[{"x":-0.08,"y":-0.02},{"x":0.06,"y":-0.16}]} strokeColor="#880000" />
          <schematicpath points={[{"x":-0.02,"y":0.06},{"x":0.12,"y":-0.08}]} strokeColor="#880000" />
          <schematicpath points={[{"x":-0.08,"y":-0.1},{"x":-0.4,"y":-0.1}]} strokeColor="#880000" />
          <schematicpath svgPath="M -0.36 0.1 L -0.24 -0.1 L -0.1 0.1 Z" strokeColor="#880000" isFilled fillColor="#880000" />
          <schematicpath points={[{"x":-0.5,"y":0.2},{"x":-0.24,"y":0.2},{"x":-0.24,"y":-0.2},{"x":-0.5,"y":-0.2}]} strokeColor="#880000" />
          <schematictext schX={0} schY={0.568} text="{NAME}" fontSize={0.2} anchor="bottom_center" />
        </symbol>
      }
      supplierPartNumbers={{
  "jlcpcb": [
    "C109227"
  ]
}}
      manufacturerPartNumber="LTV-817S-TA1-C"
      footprint={<footprint>
        <smtpad portHints={["pin1"]} pcbX="-1.27mm" pcbY="-4.99999mm" width="1.499997mm" height="2.999994mm" shape="rect" />
<smtpad portHints={["pin2"]} pcbX="1.27mm" pcbY="-4.99999mm" width="1.499997mm" height="2.999994mm" shape="rect" />
<smtpad portHints={["pin3"]} pcbX="1.27mm" pcbY="4.99999mm" width="1.499997mm" height="2.999994mm" shape="rect" />
<smtpad portHints={["pin4"]} pcbX="-1.27mm" pcbY="4.99999mm" width="1.499997mm" height="2.999994mm" shape="rect" />
<silkscreenpath route={[{"x":-2.3000207999999702,"y":-3.3000187999999753},{"x":-2.3000207999999702,"y":3.2999933999999485}]} />
<silkscreenpath route={[{"x":2.3000207999998565,"y":3.300018800000089},{"x":2.3000207999998565,"y":-3.2999933999999485}]} />
<silkscreenpath route={[{"x":-2.3000207999999702,"y":3.300018800000089},{"x":2.3000207999998565,"y":3.2999933999999485}]} />
<silkscreenpath route={[{"x":2.3000207999998565,"y":-3.3000187999999753},{"x":-2.3000207999999702,"y":-3.2999933999999485}]} />
<silkscreencircle pcbX="-2.54mm" pcbY="-4.826mm" radius="0.254mm" />
<silkscreentext text="{NAME}" pcbX="-0.2413mm" pcbY="7.5024mm" anchorAlignment="center" fontSize="1mm" />
<courtyardoutline outline={[{"x":-2.5499954000001708,"y":6.749987000000033},{"x":2.5499953999999434,"y":6.749987000000033},{"x":2.5499953999999434,"y":-6.749986999999919},{"x":-2.5499954000001708,"y":-6.749986999999919},{"x":-2.5499954000001708,"y":6.749987000000033}]} />
      </footprint>}
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C109227.obj?uuid=d6cda2de884741da97ac8a4b11e9c725",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C109227.step?uuid=d6cda2de884741da97ac8a4b11e9c725",
        pcbRotationOffset: 90,
        modelOriginPosition: { x: 0, y: 0, z: -0.07078 },
      }}
      {...props}
    />
  )
}
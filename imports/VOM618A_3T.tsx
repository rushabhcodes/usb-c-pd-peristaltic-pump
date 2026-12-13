import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["Anode"],
  pin2: ["Cathode"],
  pin3: ["Emitter"],
  pin4: ["Collector"]
} as const

export const VOM618A_3T = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={pinLabels}
      symbol={
        <symbol>
          <schematicpath points={[{"x":-0.4,"y":0.2},{"x":-0.14,"y":0.2},{"x":-0.14,"y":-0.2},{"x":-0.4,"y":-0.2}]} strokeColor="#880000" />
          <schematicpath svgPath="M -0.26 0.1 L -0.14 -0.1 L 0 0.1 Z" strokeColor="#880000" isFilled fillColor="#880000" />
          <schematicpath points={[{"x":0.02,"y":-0.1},{"x":-0.3,"y":-0.1}]} strokeColor="#880000" />
          <schematicpath points={[{"x":0.08,"y":0.06},{"x":0.22,"y":-0.08}]} strokeColor="#880000" />
          <schematicpath points={[{"x":0.02,"y":-0.02},{"x":0.16,"y":-0.16}]} strokeColor="#880000" />
          <schematicpath svgPath="M 0.22 -0.08 L 0.18 0 L 0.14 -0.04 Z" strokeColor="#880000" isFilled fillColor="#880000" />
          <schematicpath svgPath="M 0.16 -0.16 L 0.12 -0.08 L 0.08 -0.12 Z" strokeColor="#880000" isFilled fillColor="#880000" />
          <schematicpath points={[{"x":0.6,"y":-0.2},{"x":0.54,"y":-0.1},{"x":0.48,"y":-0.18},{"x":0.6,"y":-0.2}]} strokeColor="#880000" isFilled fillColor="#880000" />
          <schematicpath points={[{"x":0.4,"y":0.18},{"x":0.4,"y":-0.18}]} strokeColor="#880000" />
          <schematicpath points={[{"x":0.4,"y":-0.06},{"x":0.6,"y":-0.2}]} strokeColor="#880000" />
          <schematicpath points={[{"x":0.6,"y":0.2},{"x":0.4,"y":0.06}]} strokeColor="#880000" />
          <port name="pin4" pinNumber={4} aliases={["Collector"]} direction="right" schX={1} schY={0.2} schStemLength={0.4} />
          <port name="pin3" pinNumber={3} aliases={["Emitter"]} direction="right" schX={1} schY={-0.2} schStemLength={0.4} />
          <port name="pin2" pinNumber={2} aliases={["Cathode"]} direction="left" schX={-0.8} schY={-0.2} schStemLength={0.4} />
          <port name="pin1" pinNumber={1} aliases={["Anode"]} direction="left" schX={-0.8} schY={0.2} schStemLength={0.4} />
          <schematicrect schX={0.1} schY={0} width={1} height={0.68} strokeWidth={0.02} color="#880000" />
          <schematictext schX={0.1} schY={0.56} text="{NAME}" fontSize={0.2} anchor="bottom_center" />
        </symbol>
      }
      supplierPartNumbers={{
  "jlcpcb": [
    "C17373983"
  ]
}}
      manufacturerPartNumber="VOM618A-3T"
      footprint={<footprint>
        <smtpad portHints={["pin4"]} pcbX="3.199892mm" pcbY="1.27mm" width="1.5500096mm" height="0.6999986mm" radius="0.3499993mm" shape="pill" />
<smtpad portHints={["pin3"]} pcbX="3.199892mm" pcbY="-1.27mm" width="1.5500096mm" height="0.6999986mm" radius="0.3499993mm" shape="pill" />
<smtpad portHints={["pin2"]} pcbX="-3.199892mm" pcbY="-1.27mm" width="1.5500096mm" height="0.6999986mm" radius="0.3499993mm" shape="pill" />
<smtpad portHints={["pin1"]} pcbX="-3.199892mm" pcbY="1.27mm" width="1.5500096mm" height="0.6999986mm" radius="0.3499993mm" shape="pill" />
<silkscreenpath route={[{"x":-0.49103280000008453,"y":2.0261834000000363},{"x":-1.895221000000106,"y":2.0261834000000363}]} />
<silkscreenpath route={[{"x":0.491058199999884,"y":2.0269453999999314},{"x":1.8951955999998518,"y":2.0269200000000183}]} />
<silkscreenpath route={[{"x":1.8952209999998786,"y":2.0261834000000363},{"x":1.8951955999998518,"y":-2.0261834000000363},{"x":-1.8951956000000791,"y":-2.0261834000000363},{"x":-1.895221000000106,"y":2.0261834000000363}]} />
<silkscreenpath route={[{"x":-0.49103280000008453,"y":2.0261834000000363},{"x":-0.44115706479942673,"y":1.8144141567778433},{"x":-0.30468320087459233,"y":1.644977779922101},{"x":-0.10840011163020336,"y":1.5511334928643237},{"x":0.10916315006875266,"y":1.5513022992229253},{"x":0.30530037634821383,"y":1.645451063442465},{"x":0.44151114626436083,"y":1.815099015082069},{"x":0.491058199999884,"y":2.0269453999999314}]} />
<silkscreencircle pcbX="-1.524mm" pcbY="1.651mm" radius="0.100076mm" />
<silkscreencircle pcbX="-3.048mm" pcbY="2.032mm" radius="0.100076mm" />
<silkscreentext text="{NAME}" pcbX="-0.0127mm" pcbY="3.1336mm" anchorAlignment="center" fontSize="1mm" />
<courtyardoutline outline={[{"x":-4.22489680000001,"y":2.174989799999935},{"x":4.224896799999897,"y":2.174989799999935},{"x":4.224896799999897,"y":-2.1750151999999616},{"x":-4.22489680000001,"y":-2.1750151999999616},{"x":-4.22489680000001,"y":2.174989799999935}]} />
      </footprint>}
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C17373983.obj?uuid=15a01b6692904af0b4fe262febba7d9c",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C17373983.step?uuid=15a01b6692904af0b4fe262febba7d9c",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: 0, y: 0.000012699999956566899, z: -0.1 },
      }}
      {...props}
    />
  )
}
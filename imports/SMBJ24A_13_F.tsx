import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["C"],
  pin2: ["A"]
} as const

export const SMBJ24A_13_F = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={pinLabels}
      symbol={
        <symbol>
          <schematicpath svgPath="M 0.1 -0.12 L -0.1 0 L 0.1 0.14 Z" strokeColor="#880000" />
          <schematicpath points={[{"x":-0.18,"y":0.18},{"x":-0.1,"y":0.1},{"x":-0.1,"y":-0.1},{"x":-0.02,"y":-0.18}]} strokeColor="#880000" />
          <port name="pin1" pinNumber={1} aliases={["C"]} direction="left" schX={-0.4} schY={0} schStemLength={0.3} />
          <port name="pin2" pinNumber={2} aliases={["A"]} direction="right" schX={0.4} schY={0} schStemLength={0.3} />
          <schematictext schX={0} schY={0.38} text="{NAME}" fontSize={0.2} anchor="bottom_center" />
        </symbol>
      }
      supplierPartNumbers={{
  "jlcpcb": [
    "C135060"
  ]
}}
      manufacturerPartNumber="SMBJ24A-13-F"
      footprint={<footprint>
        <smtpad portHints={["pin2"]} pcbX="2.360676mm" pcbY="0mm" width="2.047494mm" height="2.192401mm" shape="rect" />
<smtpad portHints={["pin1"]} pcbX="-2.360676mm" pcbY="0mm" width="2.047494mm" height="2.192401mm" shape="rect" />
<silkscreenpath route={[{"x":-1.0160000000000764,"y":1.8862040000000206},{"x":-1.0160000000000764,"y":-1.886203999999907}]} />
<silkscreenpath route={[{"x":-2.7437080000000833,"y":1.8862040000000206},{"x":2.7437079999999696,"y":1.8862040000000206}]} />
<silkscreenpath route={[{"x":-2.7437080000000833,"y":-1.886203999999907},{"x":2.7437079999999696,"y":-1.886203999999907}]} />
<silkscreenpath route={[{"x":2.7437079999999696,"y":1.8862040000000206},{"x":2.7437079999999696,"y":1.2993877999999768}]} />
<silkscreenpath route={[{"x":2.7437079999999696,"y":-1.886203999999907},{"x":2.7437079999999696,"y":-1.2993877999999768}]} />
<silkscreentext text="{NAME}" pcbX="0mm" pcbY="2.9558mm" anchorAlignment="center" fontSize="1mm" />
<fabricationnotepath route={[{"x":-2.396007400000144,"y":-0.13573759999997037},{"x":-2.396007400000144,"y":0.13573760000008406},{"x":-1.3100049999999328,"y":0.13573760000008406},{"x":-1.3100049999999328,"y":-0.13573759999997037},{"x":-2.396007400000144,"y":-0.13573759999997037}]} strokeWidth="0mm" isFilled hasStroke={false} />
<fabricationnotepath route={[{"x":2.396007400000144,"y":-0.13573759999997037},{"x":2.396007400000144,"y":0.13573760000008406},{"x":1.3100049999999328,"y":0.13573760000008406},{"x":1.3100049999999328,"y":-0.13573759999997037},{"x":2.396007400000144,"y":-0.13573759999997037}]} strokeWidth="0mm" isFilled hasStroke={false} />
<fabricationnotepath route={[{"x":1.988743799999952,"y":-0.9050019999999677},{"x":1.988743799999952,"y":0.9050020000000814},{"x":1.7172431999999844,"y":0.9050020000000814},{"x":1.7172431999999844,"y":-0.9050019999999677},{"x":1.988743799999952,"y":-0.9050019999999677}]} strokeWidth="0mm" isFilled hasStroke={false} />
<courtyardoutline outline={[{"x":-3.6344230000000834,"y":2.0499964000000546},{"x":3.6344229999999698,"y":2.0499964000000546},{"x":3.6344229999999698,"y":-2.049996399999941},{"x":-3.6344230000000834,"y":-2.049996399999941},{"x":-3.6344230000000834,"y":2.0499964000000546}]} />
      </footprint>}
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C135060.obj?uuid=892cc756ed79448ab4afad0e5bfcdfa6",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C135060.step?uuid=892cc756ed79448ab4afad0e5bfcdfa6",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: 0, y: 0, z: -0.1 },
      }}
      {...props}
    />
  )
}
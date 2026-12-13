// Native endpoint selectors. Each selected port expands to its whole net.
// Dense MCU nets precede board signals; broad ground/power routing follows.
// Fixed clock and core-rail traces are authored directly in the layout.
export const routingPhases: string[][] = [
  ["QSPI","U_FLASH.pin1", "U_FLASH.pin2", "U_FLASH.pin3", "U_FLASH.pin5", "U_FLASH.pin6", "U_FLASH.pin7"],
  ["HOST_3V3","U_MCU.pin1"],
  ["SIGNALS_0","J_PD.pin15", "J_PD.pin9", "J_DATA.pin15", "J_DATA.pin9", "R_LED_READY.pin2", "R_LED_STATUS.pin2"],
  ["SIGNALS_1","U_MCU.pin37", "U_PD.pin18", "U_PD.pin9", "U_PD.pin7", "U_PD.pin8", "U_PD.pin20"],
  ["SIGNALS_2","U_PD.pin16", "U_PD.pin21", "U_PD.pin23", "J_PD_PROG.pin4", "U_BUCK.pin3", "U_BUCK.pin4"],
  ["SIGNALS_3","U_BUCK.pin5", "U_BUCK.pin6", "U_BUCK.pin7", "U_BUCK.pin8", "U_DRV.pin13", "U_DRV.pin14"],
  ["SIGNALS_4","U_DRV.pin12", "U_DRV.pin3", "U_MCU.pin29", "U_DRV.pin5", "U_DRV.pin6", "U_MCU.pin17"],
  ["SIGNALS_5","U_MCU.pin18", "U_MCU.pin27", "U_MCU.pin28", "U_MCU.pin30", "U_MCU.pin38", "U_MCU.pin39"],
  ["SIGNALS_6","U_PD.pin24", "R_CONTRACT_LED.pin2", "R_ATTACH_LED.pin2", "U_CONTRACT.pin4", "U_CONTRACT.pin3", "U_ATTACH.pin3"],
  ["SIGNALS_7","U_EFUSE.pin3", "U_EFUSE.pin5", "U_EFUSE.pin6", "U_EFUSE.pin11", "U_EFUSE.pin12", "U_POR.pin2"],
  ["SIGNALS_8","U_INTERLOCK.pin4", "U_ENABLE_GATE.pin7", "U_MCU.pin31", "U_ADC_ISOLATION.pin2", "U_ADC_ISOLATION.pin5", "U_MCU.pin26"],
  ["SIGNALS_9","R_BOOT.pin2", "U_MCU.pin24", "U_MCU.pin25"],
  ["HOST_5V","J_DATA.pin7"],
  ["MOTOR_A","U_DRV.pin8"],
  ["MOTOR_B","U_DRV.pin10"],
  ["MOTOR_12V","L1.pin2"],
  ["PD_PROTECTED","R_PD_DISCH.pin1"],
  ["PD_RAW","R_PD_SENSE.pin1"],
  ["PD_CONNECTOR","J_PD.pin7"],
  ["GROUND","U_MCU.pin57"],
]

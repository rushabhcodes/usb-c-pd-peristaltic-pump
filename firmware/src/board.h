#ifndef PUMP_BOARD_H
#define PUMP_BOARD_H
// Exact RP2040 GPIO assignment from index.circuit.tsx / research/pin-net-table.md.
#define PIN_IN1 14
#define PIN_IN2 15
#define PIN_ENABLE_REQUEST 16
#define PIN_STOP_N 17
#define PIN_FAULT_N 18
#define PIN_PD_QUALIFIED 19
#define PIN_ARM_LATCH 20
#define PIN_CURRENT_ADC 26
#define PIN_STATUS_LED 25
// A1 has a captured protection/latch/ADC path. Qualification remains false until
// the revised layout and physical fault/feedback tests are completed.
#define BOARD_ACTUATION_QUALIFIED 0
#define BOARD_FEEDBACK_QUALIFIED 0
#endif

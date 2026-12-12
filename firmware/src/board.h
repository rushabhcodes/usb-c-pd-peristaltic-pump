#ifndef PUMP_BOARD_H
#define PUMP_BOARD_H
// Exact RP2040 GPIO assignment from index.circuit.tsx / research/pin-net-table.md.
#define PIN_IN1 14
#define PIN_IN2 15
#define PIN_ENABLE_REQUEST 16
#define PIN_STOP_N 17
#define PIN_FAULT_N 18
#define PIN_PD_QUALIFIED 19
#define PIN_CURRENT_ADC 26
#define PIN_STATUS_LED 25
// There is no qualified power path or analog isolation in A0. Never assert drive.
// A later reviewed hardware revision needs a new board definition and bench tests.
#define BOARD_ACTUATION_QUALIFIED 0
#define BOARD_FEEDBACK_QUALIFIED 0
#endif

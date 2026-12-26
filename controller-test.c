/*
 * Firmware test for github.com/abdullah-EE/industrial-can-sensor-node
 * Revision ea72b8fb49b63b5a7772836eab9471654a537266
 * From the project root, with this file in the same directory:
 * zig cc -target wasm32-freestanding -O2 -nostdlib -Wl,--no-entry -Wl,--export=check_all -Ifirmware/inc controller-test.c firmware/src/fault_manager.c firmware/src/motor_control.c -o check.wasm
 * node -e "WebAssembly.instantiate(require('fs').readFileSync('check.wasm')).then(m=>console.log(m.instance.exports.check_all()))"
 * Zero means all checks passed. Each set bit identifies a failed case below.
 *
 * Synthetic measurements, 1 ms ticks. The PWM callback captures the
 * software command. This does not exercise STM32 hardware or bus timing.
 */
#include "platform.h"
#include "motor_control.h"

static uint16_t pwm;

void platform_pwm_set_duty_per_mille(uint16_t duty) {
    pwm = duty;
}

static int check(int current_ma, unsigned age_step,
                  unsigned trip_tick, fault_flags_t expected) {
    motor_control_t motor;
    fault_manager_t faults;
    measurements_t sample = {
        .supply_voltage_v_x1000 = 12000,
        .board_temperature_c_x1000 = 25000,
        .voltage_sensor_valid = 1,
        .temperature_sensor_valid = 1,
        .current_sensor_valid = 1
    };
    motor_control_init(&motor);
    fault_manager_init(&faults);
    motor_control_set_command(&motor, 1, 250);

    for (unsigned tick = 1; tick <= trip_tick + 1; ++tick) {
        /* Return inputs to normal on the last tick to verify latching. */
        sample.motor_current_a_x1000 = tick <= trip_tick ? current_ma : 100;
        unsigned age = tick <= trip_tick ? tick * age_step : 0;
        fault_flags_t status = fault_manager_update(&faults, &sample, 250, age, 1);
        motor_control_apply(&motor, status);
        fault_flags_t want = tick >= trip_tick ? expected : FAULT_NONE;
        if (status != want || pwm != (want ? 0 : 250)) {
            return 1;
        }
    }
    return 0;
}

int check_all(void) {
    int failures = check(100, 1, 101, FAULT_CAN_TIMEOUT);
    failures |= check(910, 0, 10, FAULT_OVERCURRENT) << 1;
    failures |= check(650, 0, 150, FAULT_STALL) << 2;
    failures |= check(600, 0, 200, FAULT_NONE) << 3;
    return failures;
}

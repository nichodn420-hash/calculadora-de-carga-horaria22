import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calculateShift, formatTime, parseTime } from '../src/time.mjs';

const cases = [
  { arrival: '06:40', work: '08:24', breakTime: '00:40', output: '15:44', days: 0, duration: '09:04' },
  { arrival: '07:00', work: '08:24', breakTime: '01:00', output: '16:24', days: 0, duration: '09:24' },
  { arrival: '22:00', work: '08:24', breakTime: '01:00', output: '07:24', days: 1, duration: '09:24' },
  { arrival: '23:59', work: '00:01', breakTime: '00:00', output: '00:00', days: 1, duration: '00:01' },
  { arrival: '00:04', work: '00:00', breakTime: '00:00', output: '00:04', days: 0, duration: '00:00' },
  { arrival: '04:30', work: '48:00', breakTime: '00:00', output: '04:30', days: 2, duration: '48:00' },
];

for (const { arrival, work, breakTime, output, days, duration } of cases) {
  test(`${arrival} + ${work} + ${breakTime} = ${output}`, () => {
    const shift = calculateShift(parseTime(arrival, 'clock'), parseTime(work, 'duration'), parseTime(breakTime, 'duration'));
    assert.equal(formatTime(shift.time), output);
    assert.equal(shift.dayOffset, days);
    assert.equal(formatTime(shift.duration), duration);
  });

  test(`${output} - ${work} - ${breakTime} = ${arrival}`, () => {
    const shift = calculateShift(parseTime(output, 'clock'), parseTime(work, 'duration'), parseTime(breakTime, 'duration'), 'arrival');
    assert.equal(formatTime(shift.time), arrival);
    assert.equal(shift.dayOffset, days === 0 ? 0 : -days);
    assert.equal(formatTime(shift.duration), duration);
  });
}

test('normaliza horários com ou sem separador', () => {
  for (const input of ['6:40', '640', '0640', ' 06:40 ']) {
    assert.equal(formatTime(parseTime(input, 'clock')), '06:40');
  }
});

test('valida minutos, horários de entrada e durações', () => {
  for (const input of ['', '7:', '07:8', '10:60', 'ab:cd', '-1:30', '100:01']) {
    assert.equal(parseTime(input, 'duration'), null);
  }
  assert.equal(parseTime('24:00', 'clock'), null);
  assert.equal(parseTime('24:00', 'duration'), 1440);
});

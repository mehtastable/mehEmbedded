// Runs a compiled Arduino Uno program (.hex) in the avr8js simulator and prints what it sends over Serial.
//   node tools/sim_uno.mjs sketch.hex '{"seconds": 2, "pins": [[0.5, 4, 0]]}'
// Options: seconds; pins: [time, pin, level] changes, or "react" to press the button (pin 4) after the LED (pin 13)
// lights; analog: {channel: volts}; pulses: {pin, hz}; send: text typed into Serial; i2c: addresses that answer;
// watch: a pin whose changes are printed. Needs: npm install avr8js
import fs from "node:fs";
import { CPU, avrInstruction, AVRIOPort, AVRTimer, AVRUSART, AVRADC, AVRTWI, AVREEPROM, EEPROMMemoryBackend, portBConfig, portCConfig, portDConfig,
  timer0Config, timer1Config, timer2Config, usart0Config, adcConfig, twiConfig } from "avr8js";

const [hexFile, optText = "{}"] = process.argv.slice(2), opt = JSON.parse(optText), HZ = 16e6;
const flash = new Uint8Array(0x8000);
for (const line of fs.readFileSync(hexFile, "utf8").split(/\r?\n/)) {
  if (line[0] !== ":" || line.slice(7, 9) !== "00") continue;
  const n = parseInt(line.slice(1, 3), 16), at = parseInt(line.slice(3, 7), 16);
  for (let i = 0; i < n; i++) flash[at + i] = parseInt(line.slice(9 + i * 2, 11 + i * 2), 16);
}
const cpu = new CPU(new Uint16Array(flash.buffer));
const B = new AVRIOPort(cpu, portBConfig), C = new AVRIOPort(cpu, portCConfig), D = new AVRIOPort(cpu, portDConfig);
new AVRTimer(cpu, timer0Config); new AVRTimer(cpu, timer1Config); new AVRTimer(cpu, timer2Config);
new AVREEPROM(cpu, new EEPROMMemoryBackend(1024));
const uart = new AVRUSART(cpu, usart0Config, HZ), adc = new AVRADC(cpu, adcConfig), twi = new AVRTWI(cpu, twiConfig, HZ);
const port = p => p < 8 ? [D, p] : p < 14 ? [B, p - 8] : [C, p - 14];
const set = (p, v) => { const [io, bit] = port(p); io.setPin(bit, !!v); };
const get = p => { const [io, bit] = port(p); return io.pinState(bit) === 1; };
const ms = () => cpu.cycles / HZ * 1000;

let out = "";
uart.onByteTransmit = b => (out += String.fromCharCode(b));
for (const [ch, v] of Object.entries(opt.analog || {})) adc.channelValues[ch] = v;
let answered = false;
twi.eventHandler = {
  start: () => twi.completeStart(), stop: () => twi.completeStop(),
  connectToSlave: a => twi.completeConnect(answered = (opt.i2c || []).includes(a)),
  writeByte: () => twi.completeWrite(answered), readByte: () => twi.completeRead(0xff),
};
for (const p of [2, 4]) set(p, 1);            // inputs with pull-ups rest at HIGH

const events = Array.isArray(opt.pins) ? opt.pins.map(e => [...e]) : [];
const react = opt.pins === "react" ? [243, 212, 230, 198, 221, 205] : null;
let send = opt.send ? [...opt.send].map((c, i) => [600 + i, c.charCodeAt(0)]) : [], pulse = 1, nextPulse = 0, lit = false;
const end = opt.seconds * HZ;
if (opt.watch !== undefined) port(opt.watch)[0].addListener(() => {
  const on = get(opt.watch); if (on !== lit) { lit = on; out += `${String(Math.round(ms())).padStart(5)} ms  LED ${on ? "on" : "off"}\n`; }
});
if (react) B.addListener(() => {
  const on = get(13); if (on && !lit) { const t = ms() + react.shift(); events.push([t / 1000, 4, 0], [t / 1000 + .15, 4, 1]); } lit = on;
});
while (cpu.cycles < end) {
  avrInstruction(cpu); cpu.tick();
  if (events.length && ms() >= events[0][0] * 1000) { const [, p, v] = events.shift(); set(p, v); }
  if (send.length && ms() >= send[0][0]) uart.writeByte(send.shift()[1]);
  if (opt.pulses && cpu.cycles >= nextPulse) { nextPulse += HZ / opt.pulses.hz / 2; pulse ^= 1; set(opt.pulses.pin, pulse); }
}
process.stdout.write(out.slice(0, out.lastIndexOf("\n") + 1).replaceAll("\r", ""));

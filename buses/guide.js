window.GUIDE = {
  id: "buses", name: "I2C, SPI, Serial & CAN", lang: "arduino",
  intro: "How boards talk to sensors, displays and each other.",
  groups: [
    { name: "Choose", categories: ["Choose"] },
    { name: "On one board", categories: ["Short distance"] },
    { name: "Between boards", categories: ["Between boards"] },
  ],
  picks: [
    ["Several slow sensors, few pins", "I2C", "i2c", "Two wires, shared by all of them."],
    ["A display, an SD card or fast data", "SPI", "spi", "Much faster, but needs more wires."],
    ["Two boards or a GPS", "Serial (UART)", "uart", "One wire in each direction."],
    ["Many devices along a vehicle", "CAN", "can-esp32", "Made for long, noisy wiring."],
    ["A 5 V part on a 3.3 V board", "Level shifter", "levels", "Protects the 3.3 V pin."],
  ],
  footnote: "Every example was compiled for the board it names. Those that need another device weren't run.",
};
window.ENTRIES = [];

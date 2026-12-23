// The FPGA course. Lessons are in lessons.js; run tools/check_code.py after changing one.
window.GUIDE = {
  id: "fpga", name: "FPGA & Verilog", lang: "verilog",
  headline: "Design hardware, from zero",
  intro: "Six short lessons in Verilog: logic, numbers, memory, a blinking light, state machines, and a dimmer that tests itself. You don't need a board, because everything runs in a simulator.",
  footnote: "Every program was run with Icarus Verilog 12, and every design was built into hardware with Yosys. They weren't loaded onto an FPGA.",
  open: { note: "Run it with Icarus Verilog on your computer, or online:", links: [["EDA Playground ↗", "https://edaplayground.com/"]] },
  site: {
    name: "meh.Embedded", logo: "brand/meh-embedded-lockup-dark.svg", width: 235,
    links: [["Arduino & ESP32", "../course/index.html"], ["FPGA", "index.html"], ["Look something up", "../index.html"], ["meh.Tutorials ↗", "../../mehTutorials/index.html"]],
  },
};
window.ENTRIES = [];

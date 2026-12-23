window.GUIDE = {
  id: "fpga", name: "FPGA & Verilog", lang: "verilog",
  intro: "Verilog describes hardware, not steps to run. Everything here is SystemVerilog that common FPGA tools accept.",
  groups: [
    { name: "Language", categories: ["Language"] },
    { name: "Building blocks", categories: ["Building blocks"] },
    { name: "Real hardware", categories: ["Real hardware"] },
  ],
  picks: [
    ["Logic with no memory", "assign or always_comb", "comb", "The output follows the inputs."],
    ["Remember something", "always_ff with a clock", "clocked", "Changes only on the clock edge."],
    ["Do things in order", "A state machine", "fsm", "Hardware has no \"next line\"."],
    ["Read a button or another clock's signal", "Two flip-flops in a row", "sync", "Avoids unstable values."],
    ["Check that it works", "A testbench", "testbench", "Much faster than trying it on the board."],
  ],
  footnote: "Every example was run with Icarus Verilog 12, and every design was also checked with Verilator and turned into hardware with Yosys. They weren't loaded onto an FPGA.",
};
window.ENTRIES = [];

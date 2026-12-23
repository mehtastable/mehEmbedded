// top: the module to build into hardware. Each example also contains its own testbench, called tb.
ENTRIES.push(
{ id: "module", title: "Modules & Ports", cat: "Language", tags: ["module", "input", "output", "logic", "instance", "parameter", "wire", "reg"], top: "adder",
  sum: "A module is a block of hardware with inputs and outputs. Bigger designs connect smaller modules.",
  syn: [
    ["module adder (input logic a, output logic y);", "Start a module. End it with endmodule."],
    ["input logic [7:0] a", "An 8-bit input. Bit 7 is the highest."],
    ["parameter int W = 8", "A setting you can change for each copy."],
    ["adder #(.W(4)) u1 (.a(x), .b(y), .sum(s));", "Make a copy named u1 and connect it by name."],
    ["8'hFF   4'b1010   8'd200", "Width, then base (hex, binary, decimal), then value."],
    ["{a, b}   {4{x}}", "Join bits; repeat them."],
    ["a[3:0]", "The lowest 4 bits."],
    ["logic", "Use it for almost everything. Older code uses wire and reg."],
  ],
  code: String.raw`module adder #(parameter int W = 8) (
  input  logic [W-1:0] a, b,
  output logic [W:0]   sum        // one extra bit for the carry
);
  assign sum = a + b;
endmodule

module tb;
  logic [3:0] a, b;
  logic [4:0] sum;
  adder #(.W(4)) dut (.a(a), .b(b), .sum(sum));

  initial begin
    a = 9; b = 8; #1;
    $display("%0d + %0d = %0d", a, b, sum);
    a = 15; b = 15; #1;
    $display("%0d + %0d = %0d", a, b, sum);
  end
endmodule`,
  gotchas: ["If the result is too narrow, the top bits are dropped without an error.", "Connect ports by name. Connecting them by position breaks when someone adds one."],
  docs: [["Verilog tutorial (ASIC World)", "https://www.asic-world.com/verilog/veritut.html"], ["HDLBits practice problems", "https://hdlbits.01xz.net/wiki/Main_Page"]], see: ["comb"] },
{ id: "comb", title: "Combinational Logic", cat: "Language", tags: ["always_comb", "assign", "case", "mux", "latch", "decoder", "ternary"], top: "alu",
  sum: "The outputs depend only on the inputs right now. Nothing is remembered.",
  syn: [
    ["assign y = a & b;", "Always connected. Also | (or), ^ (xor), ~ (not)."],
    ["assign y = sel ? a : b;", "Choose between two."],
    ["always_comb begin ... end", "For longer logic with if and case."],
    ["case (op) ... default: ... endcase", "Always include default."],
    ["=", "Use this kind of assignment here."],
    ["&a   |a   ^a", "Combine all the bits: all ones? any one? odd number of ones?"],
  ],
  code: String.raw`module alu (
  input  logic [1:0] op,
  input  logic [7:0] a, b,
  output logic [7:0] y,
  output logic       zero
);
  always_comb begin
    case (op)
      2'd0:    y = a + b;
      2'd1:    y = a - b;
      2'd2:    y = a & b;
      default: y = a | b;
    endcase
  end
  assign zero = (y == 0);
endmodule

module tb;
  logic [1:0] op;
  logic [7:0] a = 12, b = 12, y;
  logic zero;
  alu dut (.op(op), .a(a), .b(b), .y(y), .zero(zero));

  initial for (int i = 0; i < 4; i++) begin
    op = 2'(i); #1;
    $display("op %0d: y=%0d zero=%0b", op, y, zero);
  end
endmodule`,
  gotchas: ["Give every output a value on every path. If you miss one, you get a latch: accidental memory that causes odd bugs. always_comb makes the tools warn you.", "Don't feed an output back into its own logic without a clock in between."],
  docs: [["HDLBits: combinational always blocks", "https://hdlbits.01xz.net/wiki/Alwaysblock1"]], see: ["clocked"] },
{ id: "clocked", title: "Clocked Logic (Flip-Flops)", cat: "Language", tags: ["always_ff", "posedge", "reset", "register", "nonblocking", "flip-flop", "counter"], top: "counter",
  sum: "A flip-flop remembers a value and updates it only at the clock edge. This is how hardware gets memory.",
  syn: [
    ["always_ff @(posedge clk)", "Do this at each rising clock edge."],
    ["q <= d;", "Use <= here, always."],
    ["if (rst) q <= 0; else ...", "Reset first."],
    ["if (en) q <= d;", "Update only when enabled. Otherwise it keeps its value."],
    ["a <= b;  b <= a;", "Swaps them. Both read the old values."],
  ],
  code: String.raw`module counter (
  input  logic       clk, rst, en,
  output logic [3:0] count
);
  always_ff @(posedge clk) begin
    if (rst)     count <= 0;
    else if (en) count <= count + 1;
  end
endmodule

module tb;
  logic clk = 0, rst = 1, en = 0;
  logic [3:0] count;
  counter dut (.clk(clk), .rst(rst), .en(en), .count(count));
  always #5 clk = ~clk;

  initial begin
    @(negedge clk); rst = 0; en = 1;
    repeat (5) @(negedge clk);
    $display("after 5 clocks: %0d", count);
    en = 0;
    repeat (3) @(negedge clk);
    $display("paused:         %0d", count);
    $finish;
  end
endmodule`,
  gotchas: ["= in combinational logic, <= in clocked logic. Mixing them makes simulation and hardware disagree.", "Set each signal in only one always block.", "Don't make a slower clock with a counter. Keep one clock and use an enable that's on for one cycle."],
  docs: [["Sunburst Design: = and <= (PDF)", "http://www.sunburst-design.com/papers/CummingsSNUG2000SJ_NBA.pdf"], ["HDLBits: D flip-flops", "https://hdlbits.01xz.net/wiki/Dff"]], see: ["comb", "tick"] },
{ id: "testbench", title: "Testbenches", cat: "Language", tags: ["simulation", "$display", "assert", "$dumpvars", "initial", "delay", "vcd", "test"], top: "parity",
  sum: "Code that feeds your design inputs and checks the outputs. It only runs in a simulator and never becomes hardware.",
  syn: [
    ["always #5 clk = ~clk;", "Make a clock."],
    ["#10;", "Wait 10 time units."],
    ["@(negedge clk);", "Wait for the clock to fall. A safe time to change inputs."],
    ["$display(\"%0d %b %h\", a, b, c);", "Print in decimal, binary, hex."],
    ["$dumpfile(\"wave.vcd\"); $dumpvars;", "Save the signals to look at in GTKWave."],
    ["$urandom", "A random 32-bit number."],
    ["$finish;", "End. Without it, a clock runs forever."],
  ],
  code: String.raw`module parity (input logic [7:0] data, output logic odd);
  assign odd = ^data;             // 1 when the number of ones is odd
endmodule

module tb;
  logic [7:0] data;
  logic odd;
  int errors = 0;
  parity dut (.data(data), .odd(odd));

  initial begin
    for (int i = 0; i < 256; i++) begin
      data = 8'(i); #1;
      if (odd !== ($countones(data) % 2 == 1)) begin
        errors++;
        $display("wrong for %b", data);
      end
    end
    $display("tested 256 inputs, %0d errors", errors);
  end
endmodule`,
  gotchas: ["Compare with === and !==, which also catch x (unknown) and z (not connected).", "Work out the expected answer a different way than the design does, or both can be wrong together.", "A red x in the waveform usually means something was never reset."],
  docs: [["Icarus Verilog: getting started", "https://steveicarus.github.io/iverilog/usage/getting_started.html"], ["ZipCPU: Verilog tutorial", "https://zipcpu.com/tutorial/"]] },
{ id: "tick", title: "Slow Things Down", cat: "Building blocks", tags: ["blink", "clock divider", "enable", "tick", "timer", "LED", "strobe"], top: "blink",
  sum: "FPGA clocks run at millions of cycles a second. Count cycles to get a slow tick.",
  syn: [
    ["CLK_HZ / 2 - 1", "Count to this for half a second."],
    ["$clog2(N)", "How many bits are needed to count N things."],
    ["tick <= (count == LAST);", "On for exactly one cycle."],
    ["if (tick) led <= ~led;", "Do something slowly, on the same clock."],
  ],
  code: String.raw`module blink #(parameter int CLK_HZ = 100_000_000) (
  input  logic clk,
  output logic led
);
  localparam int LAST = CLK_HZ / 2 - 1;          // half a second
  logic [$clog2(CLK_HZ/2)-1:0] count = 0;

  initial led = 0;
  always_ff @(posedge clk) begin
    if (32'(count) == LAST) begin
      count <= 0;
      led   <= ~led;
    end else begin
      count <= count + 1;
    end
  end
endmodule

module tb;
  logic clk = 0, led;
  blink #(.CLK_HZ(20)) dut (.clk(clk), .led(led));   // a slow clock, so the test is short
  always #1 clk = ~clk;
  always @(led) $display("cycle %0d: led %0b", $time / 2, led);
  initial #90 $finish;
endmodule`,
  gotchas: ["Make the clock speed a parameter, so the test doesn't have to simulate 100 million cycles.", "Starting values (= 0) work on most FPGAs. On other chips, use a reset."],
  docs: [["Digilent: Basys 3 reference", "https://digilent.com/reference/programmable-logic/basys-3/reference-manual"]], see: ["clocked"] },
{ id: "fsm", title: "State Machines", cat: "Building blocks", tags: ["FSM", "enum", "state", "sequence", "controller", "traffic light", "next state"], top: "lock",
  sum: "How hardware does things in order. It's always in one state, and the inputs decide which comes next.",
  syn: [
    ["typedef enum logic [1:0] {IDLE, RUN, DONE} state_t;", "Name the states."],
    ["always_ff @(posedge clk) state <= rst ? IDLE : next;", "Part 1: remember the state."],
    ["next = state;", "Part 2: stay put unless told otherwise."],
    ["unique case (state)", "Part 2: decide where to go."],
    ["assign done = (state == DONE);", "Part 3: outputs."],
  ],
  code: String.raw`// Opens after the buttons 1, 0, 1 are pressed in that order
module lock (
  input  logic clk, rst, press, value,
  output logic open
);
  typedef enum logic [1:0] {START, GOT1, GOT10, OPEN} state_t;
  state_t state, next;

  always_ff @(posedge clk) state <= rst ? START : next;

  always_comb begin
    next = state;
    if (press) case (state)
      START:   if (value)  next = GOT1;
      GOT1:    if (!value) next = GOT10;
      GOT10:   if (value)  next = OPEN;
               else        next = START;
      default: next = OPEN;
    endcase
  end

  assign open = (state == OPEN);
endmodule

module tb;
  logic clk = 0, rst = 1, press = 0, value = 0, open;
  lock dut (.clk(clk), .rst(rst), .press(press), .value(value), .open(open));
  always #5 clk = ~clk;

  task enter(input logic v);
    value = v; press = 1; @(negedge clk);
    press = 0; @(negedge clk);
    $display("pressed %0b, open=%0b", v, open);
  endtask

  initial begin
    @(negedge clk); rst = 0;
    enter(1); enter(1); enter(0); enter(1);
    $finish;
  end
endmodule`,
  gotchas: ["Write next = state; first, or a forgotten case becomes a latch.", "Draw the states and arrows on paper before you type.", "A button held down looks like thousands of presses. Turn it into one pulse first."],
  docs: [["HDLBits: finite state machines", "https://hdlbits.01xz.net/wiki/Fsm1"]], see: ["sync", "comb"] },
{ id: "memory", title: "Memory (Block RAM)", cat: "Building blocks", tags: ["RAM", "ROM", "BRAM", "$readmemh", "array", "fifo", "storage"], top: "ram",
  sum: "FPGAs have ready-made memory blocks. Write the code in the usual pattern and the tools will use them.",
  syn: [
    ["logic [7:0] mem [0:255];", "256 places, 8 bits each."],
    ["if (we) mem[addr] <= din;", "Write on the clock edge."],
    ["dout <= mem[addr];", "Read on the clock edge too. Needed to get block RAM."],
    ["initial $readmemh(\"data.hex\", mem);", "Fill it from a file. Works on FPGAs too."],
  ],
  code: String.raw`module ram #(parameter int W = 8, parameter int A = 8) (
  input  logic         clk, we,
  input  logic [A-1:0] addr,
  input  logic [W-1:0] din,
  output logic [W-1:0] dout
);
  logic [W-1:0] mem [0:(1<<A)-1];
  always_ff @(posedge clk) begin
    if (we) mem[addr] <= din;
    dout <= mem[addr];
  end
endmodule

module tb;
  logic clk = 0, we = 0;
  logic [7:0] addr = 0, din = 0, dout;
  ram dut (.clk(clk), .we(we), .addr(addr), .din(din), .dout(dout));
  always #5 clk = ~clk;

  initial begin
    @(negedge clk); we = 1; addr = 5; din = 8'hAB;
    @(negedge clk); addr = 6; din = 8'hCD;
    @(negedge clk); we = 0; addr = 5;
    @(negedge clk); $display("mem[5] = %h", dout);
    addr = 6;
    @(negedge clk); $display("mem[6] = %h", dout);
    $finish;
  end
endmodule`,
  gotchas: ["The value arrives one clock after you ask for it. Plan for that.", "Reading without a clock uses up ordinary logic instead, and large memories won't fit.", "You can't clear a whole block RAM in one step with a reset."],
  docs: [["Project F: FPGA memory types", "https://projectf.io/posts/fpga-memory-types/"], ["Yosys: memory patterns", "https://yosyshq.readthedocs.io/projects/yosys/en/latest/using_yosys/synthesis/memory.html"]] },
{ id: "uart-tx", title: "Send Text to a Computer", cat: "Building blocks", tags: ["UART", "serial", "transmitter", "shift register", "baud", "115200"], top: "uart_tx",
  sum: "A serial transmitter: one start bit (0), eight data bits with the lowest first, one stop bit (1).",
  syn: [
    ["CLK_HZ / BAUD", "Clock cycles for each bit. 100 MHz at 115200: 868."],
    ["{1'b1, data, 1'b0}", "Stop bit, data, start bit, ready to send from the right."],
    ["shift <= {1'b1, shift[9:1]};", "Move everything along by one bit."],
    ["busy", "Don't start another byte while this is 1."],
  ],
  code: String.raw`module uart_tx #(parameter int CLK_HZ = 100_000_000, parameter int BAUD = 115_200) (
  input  logic       clk, start,
  input  logic [7:0] data,
  output logic       tx, busy
);
  localparam int DIV = CLK_HZ / BAUD;
  logic [$clog2(DIV)-1:0] count = 0;
  logic [3:0] left  = 0;                     // bits still to send
  logic [9:0] shift = '1;

  assign busy = (left != 0);
  assign tx   = shift[0];

  always_ff @(posedge clk) begin
    if (!busy) begin
      if (start) begin
        shift <= {1'b1, data, 1'b0};
        left  <= 10;
        count <= 0;
      end
    end else if (32'(count) == DIV - 1) begin
      count <= 0;
      shift <= {1'b1, shift[9:1]};
      left  <= left - 1;
    end else begin
      count <= count + 1;
    end
  end
endmodule

module tb;
  logic clk = 0, start = 0, tx, busy;
  logic [7:0] data = "A", got;
  uart_tx #(.CLK_HZ(400), .BAUD(100)) dut (.clk(clk), .start(start), .data(data), .tx(tx), .busy(busy));
  always #5 clk = ~clk;                      // 4 clocks for each bit

  initial begin
    @(negedge clk); start = 1;
    @(negedge clk); start = 0;
    repeat (2) @(negedge clk);               // middle of the start bit
    $display("start bit %0b", tx);
    for (int i = 0; i < 8; i++) begin
      repeat (4) @(negedge clk);
      got[i] = tx;
    end
    repeat (4) @(negedge clk);
    $display("stop bit  %0b", tx);
    $display("received  %s (%b)", got, got);
    $finish;
  end
endmodule`,
  gotchas: ["The line rests at 1, not 0.", "Board labels can be from the computer's side: the pin called RX may be the one you send on. Check the board's manual."],
  docs: [["nandland: UART in an FPGA", "https://nandland.com/uart-serial-port-module/"]], see: ["fsm"] },
{ id: "sync", title: "Buttons & Outside Signals", cat: "Real hardware", tags: ["metastability", "synchronizer", "debounce", "clock domain crossing", "CDC", "edge detect", "async"], top: "button",
  sum: "A signal that isn't tied to your clock can change at the worst moment and leave a flip-flop undecided. Pass it through two flip-flops first.",
  syn: [
    ["sync <= {sync[0], pin};", "Two flip-flops in a row. Use sync[1]."],
    ["pulse = now & ~before;", "One cycle long, when the signal turns on."],
    ["Wait about 10 ms", "To ignore a button's bouncing. That's 1,000,000 cycles at 100 MHz."],
    ["Several bits at once", "Don't do this to a whole number. Use a FIFO or a handshake."],
  ],
  code: String.raw`module button #(parameter int WAIT = 1_000_000) (
  input  logic clk, pin,
  output logic pressed                    // on for one clock per press
);
  logic [1:0] sync = 0;
  logic stable = 0;
  logic [$clog2(WAIT)-1:0] count = 0;

  always_ff @(posedge clk) begin
    sync    <= {sync[0], pin};
    pressed <= 0;
    if (sync[1] == stable) begin
      count <= 0;                         // nothing changed
    end else if (32'(count) == WAIT - 1) begin
      stable  <= sync[1];                 // different for long enough: believe it
      pressed <= sync[1];
      count   <= 0;
    end else begin
      count <= count + 1;
    end
  end
endmodule

module tb;
  logic clk = 0, pin = 0, pressed;
  int presses = 0;
  button #(.WAIT(8)) dut (.clk(clk), .pin(pin), .pressed(pressed));
  always #5 clk = ~clk;
  always @(negedge clk) if (pressed === 1) presses++;

  initial begin
    #33 pin = 1; #14 pin = 0; #11 pin = 1;    // bounces, then stays on
    #400 pin = 0; #12 pin = 1; #9 pin = 0;    // bounces when let go
    #400 $display("presses counted: %0d", presses);
    $finish;
  end
endmodule`,
  gotchas: ["This kind of bug doesn't show up in simulation. On a board it fails once in a while, which is much worse.", "Every input from outside the chip needs this, not only buttons."],
  docs: [["Sunburst Design: crossing clocks (PDF)", "http://www.sunburst-design.com/papers/CummingsSNUG2008Boston_CDC.pdf"], ["ZipCPU: crossing clock domains", "https://zipcpu.com/blog/2017/10/20/cdc.html"]], see: ["clocked"] },
{ id: "constraints", title: "Pins & Timing", cat: "Real hardware", tags: ["xdc", "constraints", "create_clock", "setup time", "slack", "WNS", "timing", "pcf", "pipeline"], lang: "tcl",
  sum: "A constraints file tells the tools which pin each signal uses and how fast the clock is. These are for the Basys 3 in Vivado.",
  syn: [
    ["set_property -dict {PACKAGE_PIN W5 IOSTANDARD LVCMOS33} [get_ports clk]", "The 100 MHz clock pin on a Basys 3."],
    ["create_clock -period 10.0 [get_ports clk]", "10 ns is 100 MHz."],
    ["set_property -dict {PACKAGE_PIN U16 IOSTANDARD LVCMOS33} [get_ports led]", "The first LED."],
    ["set_property -dict {PACKAGE_PIN U18 IOSTANDARD LVCMOS33} [get_ports btn]", "The middle button."],
    ["WNS (worst negative slack)", "Time left over on the slowest path. It must be 0 or more."],
    ["Too slow?", "Put a register in the middle of the long path, or lower the clock."],
  ],
  gotchas: ["Without create_clock, the tools don't check the speed, and the design may fail at random.", "Start from the board maker's own file and remove the # in front of the lines you need.", "A wrong voltage setting can damage the board or whatever is connected."],
  docs: [["Digilent: XDC files for all boards", "https://github.com/Digilent/digilent-xdc"], ["AMD: using constraints (UG903)", "https://docs.amd.com/r/en-US/ug903-vivado-using-constraints"]] },
{ id: "flow", title: "From Code to Chip", cat: "Real hardware", tags: ["synthesis", "implementation", "place and route", "bitstream", "LUT", "flip-flop", "DSP", "flow", "what is an fpga"], lang: "text",
  sum: "An FPGA is a chip full of small logic blocks and wires that you connect however you like. These are the steps.",
  syn: [
    ["1. Simulate", "Does it do what you meant?"],
    ["2. Synthesize", "Turn the code into the chip's own parts. Read the warnings."],
    ["3. Place and route", "Choose where each part goes and connect them. The slow step."],
    ["4. Check timing", "Can every signal arrive before the next clock edge?"],
    ["5. Bitstream", "The file that sets up the chip."],
    ["6. Program the board", "Lost at power-off unless you save it to flash."],
    ["LUT", "A small table that can act as any logic with a few inputs."],
    ["FF", "Flip-flop: remembers one bit."],
    ["BRAM, DSP", "Ready-made memory, and fast multipliers."],
  ],
  gotchas: ["Loops in Verilog make copies of hardware. They don't repeat over time.", "Avoid / and % with numbers that aren't powers of 2. They become large and slow.", "\"Signal is unused\" warnings often point to a real mistake, such as a misspelled name."],
  docs: [["Project F: FPGA graphics tutorials", "https://projectf.io/posts/fpga-graphics/"], ["nandland: what is an FPGA?", "https://nandland.com/lesson-1-what-is-an-fpga/"]], see: ["constraints"] });

// The FPGA course. Every example has its own testbench, so it runs in a simulator with no board. top: the module to build.
ENTRIES.push(
{ id: "gates", lesson: 1, title: "Describe Some Logic", tags: ["module", "assign", "and", "or"], top: "alarm",
  sum: "Write your first piece of hardware and test it in a simulator. You don't need a board for this course.",
  steps: [
    "Go to edaplayground.com and sign in, or install Icarus Verilog on your computer: brew install icarus-verilog on a Mac, sudo apt install iverilog on Ubuntu.",
    "Save the code as alarm.sv. Run iverilog -g2012 -o sim alarm.sv, then vvp sim. In EDA Playground, paste it all into the right-hand box, choose Icarus Verilog, and press Run.",
    "A module is a box with inputs and outputs. The first one is the hardware.",
    "assign connects an output to some logic. It isn't a step that runs once: it's always connected, like a wire.",
    "The second module, tb, is the testbench. It tries different inputs and prints the results. It never becomes hardware.",
  ],
  syn: [["module name (input logic a, output logic y);", "Start a module."], ["assign y = a & b;", "y is a AND b, always."], ["|  ^  ~", "OR, XOR, NOT."], ["#1;", "Wait a moment. Testbench only."], ["$display(\"%b\", y);", "Print in binary. Testbench only."]],
  code: String.raw`// Sound the alarm if it's switched on and a door or window is open
module alarm (
  input  logic armed, door, window,
  output logic siren
);
  assign siren = armed & (door | window);
endmodule

module tb;
  logic armed, door, window, siren;
  alarm dut (.armed(armed), .door(door), .window(window), .siren(siren));

  initial begin
    $display("armed door window | siren");
    for (int i = 0; i < 8; i++) begin
      {armed, door, window} = 3'(i); #1;
      $display("  %b    %b     %b    |   %b", armed, door, window, siren);
    end
  end
endmodule`,
  task: "Write a module called majority with three inputs a, b and c. Its output y is 1 when at least two of them are 1. Test all eight combinations.",
  solution: String.raw`module majority (input logic a, b, c, output logic y);
  assign y = (a & b) | (a & c) | (b & c);
endmodule

module tb;
  logic a, b, c, y;
  majority dut (.a(a), .b(b), .c(c), .y(y));

  initial for (int i = 0; i < 8; i++) begin
    {a, b, c} = 3'(i); #1;
    $display("%b%b%b -> %b", a, b, c, y);
  end
endmodule`,
  solutionTop: "majority",
  gotchas: ["Verilog looks like a program, but all of it works at the same time. Two assign lines don't run one after the other."],
  docs: [["HDLBits: practice in your browser", "https://hdlbits.01xz.net/wiki/Main_Page"], ["EDA Playground", "https://edaplayground.com/"]],
  ref: [["fpga", "module", "Modules & Ports"], ["ides", "fpga-sim", "Verilog Simulators"]] },
{ id: "choose", lesson: 2, title: "Numbers & Choices", tags: ["bits", "always_comb", "case", "if"], top: "compare",
  sum: "Work with groups of bits and make decisions.",
  steps: [
    "logic [7:0] a is eight wires together, a number from 0 to 255.",
    "always_comb is for logic that's easier to write with if or case.",
    "Give every output a value first. Then no path can leave one out, which would create memory by accident.",
    "8'd200 means 8 bits wide, decimal, 200. 8'hFF is hexadecimal and 4'b1010 is binary.",
  ],
  syn: [["logic [7:0] a", "An 8-bit number."], ["always_comb begin ... end", "Logic with if and case."], ["if (a > b) ... else ...", "Choose."], ["8'd200", "Width, base, value."]],
  code: String.raw`module compare (
  input  logic [7:0] a, b,
  output logic [7:0] larger,
  output logic       equal
);
  always_comb begin
    larger = a;              // a value first, for every output
    equal  = 0;
    if (b > a)  larger = b;
    if (a == b) equal  = 1;
  end
endmodule

module tb;
  logic [7:0] a, b, larger;
  logic equal;
  compare dut (.a(a), .b(b), .larger(larger), .equal(equal));

  initial begin
    a = 12; b = 200; #1; $display("%0d and %0d: larger %0d, equal %b", a, b, larger, equal);
    a = 90; b = 45;  #1; $display("%0d and %0d: larger %0d, equal %b", a, b, larger, equal);
    a = 7;  b = 7;   #1; $display("%0d and %0d: larger %0d, equal %b", a, b, larger, equal);
  end
endmodule`,
  task: "Write a module called clamp that passes an 8-bit number through, but never lets it go below 10 or above 100.",
  solution: String.raw`module clamp (input logic [7:0] x, output logic [7:0] y);
  always_comb begin
    y = x;
    if (x < 10)  y = 10;
    if (x > 100) y = 100;
  end
endmodule

module tb;
  logic [7:0] x, y;
  clamp dut (.x(x), .y(y));

  initial begin
    x = 3;   #1; $display("%0d -> %0d", x, y);
    x = 50;  #1; $display("%0d -> %0d", x, y);
    x = 250; #1; $display("%0d -> %0d", x, y);
  end
endmodule`,
  solutionTop: "clamp",
  gotchas: ["255 + 1 in 8 bits is 0. Use a wider result if you need the carry.", "These numbers are never negative unless you write logic signed."],
  docs: [["HDLBits: always blocks (combinational)", "https://hdlbits.01xz.net/wiki/Alwaysblock1"]],
  ref: [["fpga", "comb", "Combinational Logic"]] },
{ id: "remember", lesson: 3, title: "Remember Things", tags: ["clock", "flip-flop", "always_ff", "counter", "reset"], top: "counter",
  sum: "Add a clock, and hardware can remember. This is the most important lesson.",
  steps: [
    "A clock is a signal that keeps switching between 0 and 1. A typical board has one that does it 12 to 100 million times a second.",
    "always_ff @(posedge clk) means: at the moment the clock rises, update these values. In between, they stay the same.",
    "Use <= inside always_ff. All the updates happen together, using the old values.",
    "rst (reset) puts the counter in a known state.",
    "In the testbench, always #5 clk = ~clk makes the clock. Inputs change when it falls, so they're steady when it rises.",
  ],
  syn: [["always_ff @(posedge clk)", "Update at each rising edge."], ["count <= count + 1;", "The new value, from the next edge on."], ["if (rst) count <= 0;", "Reset."], ["repeat (3) @(negedge clk);", "Testbench: wait three clocks."]],
  code: String.raw`module counter (
  input  logic       clk, rst,
  output logic [3:0] count
);
  always_ff @(posedge clk) begin
    if (rst) count <= 0;
    else     count <= count + 1;
  end
endmodule

module tb;
  logic clk = 0, rst = 1;
  logic [3:0] count;
  counter dut (.clk(clk), .rst(rst), .count(count));
  always #5 clk = ~clk;

  initial begin
    @(negedge clk); rst = 0;
    repeat (18) begin
      @(negedge clk);
      $write("%0d ", count);
    end
    $display("");
    $finish;
  end
endmodule`,
  task: "Four bits count from 0 to 15 and start over. Change the counter so it goes from 0 to 9, for one digit of a stopwatch.",
  solution: String.raw`module digit (
  input  logic       clk, rst,
  output logic [3:0] count
);
  always_ff @(posedge clk) begin
    if (rst || count == 9) count <= 0;
    else                   count <= count + 1;
  end
endmodule

module tb;
  logic clk = 0, rst = 1;
  logic [3:0] count;
  digit dut (.clk(clk), .rst(rst), .count(count));
  always #5 clk = ~clk;

  initial begin
    @(negedge clk); rst = 0;
    repeat (13) begin
      @(negedge clk);
      $write("%0d ", count);
    end
    $display("");
    $finish;
  end
endmodule`,
  solutionTop: "digit",
  gotchas: ["Use = in always_comb and <= in always_ff. Mixing them causes bugs that are hard to find.", "Before a reset, a value shows as x: unknown."],
  docs: [["HDLBits: D flip-flop", "https://hdlbits.01xz.net/wiki/Dff"]],
  ref: [["fpga", "clocked", "Clocked Logic"]] },
{ id: "blink-fpga", lesson: 4, title: "Blink a Light", tags: ["divider", "tick", "parameter", "led"], top: "blink",
  sum: "The \"hello world\" of FPGAs. The clock is far too fast to see, so count it.",
  steps: [
    "At 100 MHz, half a second is 50 million clock cycles. Count that many, then flip the light.",
    "A parameter is a setting you can change for each use. The board uses 100 million; the test uses 8, so it finishes at once.",
    "$clog2(HALF) works out how many bits the counter needs.",
    "To see it on a real board you also need a constraints file, which says which pin is the clock and which is the LED.",
  ],
  syn: [["parameter int CLK_HZ = 100_000_000", "A setting. The _ is only for reading."], ["blink #(.CLK_HZ(8)) dut (...)", "Use another value."], ["led <= ~led;", "Flip it."], ["$time", "Testbench: the time now."]],
  code: String.raw`module blink #(parameter int CLK_HZ = 100_000_000) (
  input  logic clk,
  output logic led
);
  localparam int HALF = CLK_HZ / 2;
  logic [$clog2(HALF)-1:0] count = 0;

  initial led = 0;
  always_ff @(posedge clk) begin
    if (32'(count) == HALF - 1) begin
      count <= 0;
      led   <= ~led;
    end else begin
      count <= count + 1;
    end
  end
endmodule

module tb;
  logic clk = 0, led;
  blink #(.CLK_HZ(8)) dut (.clk(clk), .led(led));
  always #5 clk = ~clk;

  initial begin
    repeat (16) begin
      @(negedge clk);
      $write("%b", led);
    end
    $display("");
    $finish;
  end
endmodule`,
  task: "Make the light come on for a quarter of each second instead of half.",
  solution: String.raw`module flash #(parameter int CLK_HZ = 100_000_000) (
  input  logic clk,
  output logic led
);
  logic [$clog2(CLK_HZ)-1:0] count = 0;

  always_ff @(posedge clk) begin
    if (32'(count) == CLK_HZ - 1) count <= 0;
    else                          count <= count + 1;
  end
  assign led = (32'(count) < CLK_HZ / 4);
endmodule

module tb;
  logic clk = 0, led;
  flash #(.CLK_HZ(8)) dut (.clk(clk), .led(led));
  always #5 clk = ~clk;

  initial begin
    repeat (16) begin
      @(negedge clk);
      $write("%b", led);
    end
    $display("");
    $finish;
  end
endmodule`,
  solutionTop: "flash",
  gotchas: ["Set CLK_HZ to your board's real clock: 100 MHz on a Basys 3, 12 MHz on an iCEBreaker, 27 MHz on a Tang Nano 9K."],
  docs: [["Digilent: XDC files for all boards", "https://github.com/Digilent/digilent-xdc"]],
  ref: [["fpga", "tick", "Slow Things Down"], ["fpga", "constraints", "Pins & Timing"], ["fpga", "flow", "From Code to Chip"], ["ides", "which-ide", "Which IDE for Which Board?"]] },
{ id: "states", lesson: 5, title: "Do Things in Order", tags: ["state machine", "enum", "fsm", "traffic light"], top: "traffic",
  sum: "Hardware does everything at once. A state machine is how you get steps.",
  steps: [
    "List the states: here green, yellow and red. enum gives them names.",
    "The state is stored in flip-flops, so it changes only on the clock.",
    "A timer counts how long you've been in this state. When it runs out, move on and set the timer for the next state.",
    "Draw it first: circles for the states, arrows for the changes.",
  ],
  syn: [["typedef enum logic [1:0] {GREEN, YELLOW, RED} light_t;", "Name the states."], ["light_t state;", "A variable of that kind."], ["case (state) ... endcase", "What to do in each one."], ["case (state) GREEN: ...", "Use the names, not the numbers."]],
  code: String.raw`typedef enum logic [1:0] {GREEN, YELLOW, RED} light_t;

module traffic (
  input  logic   clk, rst,
  output light_t light
);
  logic [2:0] left;                 // clocks left in this state

  always_ff @(posedge clk) begin
    if (rst) begin
      light <= RED;
      left  <= 2;
    end else if (left != 0) begin
      left <= left - 1;
    end else begin
      case (light)
        GREEN:   begin light <= YELLOW; left <= 0; end
        YELLOW:  begin light <= RED;    left <= 2; end
        default: begin light <= GREEN;  left <= 3; end
      endcase
    end
  end
endmodule

module tb;
  logic clk = 0, rst = 1;
  light_t light;
  traffic dut (.clk(clk), .rst(rst), .light(light));
  always #5 clk = ~clk;

  initial begin
    @(negedge clk); rst = 0;
    repeat (12) begin
      $write("%s", light == GREEN ? "G " : light == YELLOW ? "Y " : "R ");
      @(negedge clk);
    end
    $display("");
    $finish;
  end
endmodule`,
  task: "Add a button input called walk. Once it's pressed, a green light should change to yellow at the next clock, however much time it has left.",
  solution: String.raw`typedef enum logic [1:0] {GREEN, YELLOW, RED} light_t;

module crossing (
  input  logic   clk, rst, walk,
  output light_t light
);
  logic [2:0] left;

  always_ff @(posedge clk) begin
    if (rst) begin
      light <= RED;
      left  <= 2;
    end else if (light == GREEN && walk) begin
      light <= YELLOW;
      left  <= 0;
    end else if (left != 0) begin
      left <= left - 1;
    end else begin
      case (light)
        GREEN:   begin light <= YELLOW; left <= 0; end
        YELLOW:  begin light <= RED;    left <= 2; end
        default: begin light <= GREEN;  left <= 3; end
      endcase
    end
  end
endmodule

module tb;
  logic clk = 0, rst = 1, walk = 0;
  light_t light;
  crossing dut (.clk(clk), .rst(rst), .walk(walk), .light(light));
  always #5 clk = ~clk;

  initial begin
    @(negedge clk); rst = 0;
    for (int i = 0; i < 9; i++) begin
      walk = (i == 3);              // pressed as soon as it's green
      $write("%s", light == GREEN ? "G " : light == YELLOW ? "Y " : "R ");
      @(negedge clk);
    end
    $display("");
    $finish;
  end
endmodule`,
  solutionTop: "crossing",
  gotchas: ["Always have a default case, so the machine can't get stuck in a state you didn't plan for.", "left counts down to 0, so a state lasts one clock longer than the number."],
  docs: [["HDLBits: finite state machines", "https://hdlbits.01xz.net/wiki/Fsm1"]],
  ref: [["fpga", "fsm", "State Machines"], ["fpga", "sync", "Buttons & Outside Signals"]] },
{ id: "fpga-project", lesson: 6, title: "Project: PWM Dimmer", tags: ["project", "pwm", "testbench", "verify"], top: "pwm",
  sum: "Build a dimmer, then write a test that checks every brightness by itself.",
  steps: [
    "A counter runs around and around from 0 to 255.",
    "The light is on while the counter is below the level you asked for. Level 64 means on for 64 of every 256 clocks: a quarter.",
    "The testbench tries all 256 levels, counts how long the light is on, and compares. Nobody has to read the output line by line.",
    "This is the same thing analogWrite() does on an Arduino. Now you've built it.",
  ],
  syn: [["assign out = (count < level);", "On while the counter is below the level."], ["errors++", "Testbench: count the mistakes."], ["if (errors == 0) $display(\"PASS\");", "One line tells you if it works."]],
  code: String.raw`module pwm (
  input  logic       clk, rst,
  input  logic [7:0] level,
  output logic       out
);
  logic [7:0] count;
  always_ff @(posedge clk) count <= rst ? 0 : count + 1;
  assign out = (count < level);
endmodule

module tb;
  logic clk = 0, rst = 1, out;
  logic [7:0] level = 0;
  int errors = 0, on;
  pwm dut (.clk(clk), .rst(rst), .level(level), .out(out));
  always #5 clk = ~clk;

  initial begin
    @(negedge clk); rst = 0;
    for (int i = 0; i < 256; i++) begin
      level = 8'(i);
      on = 0;
      repeat (256) begin
        @(negedge clk);
        if (out) on++;
      end
      if (on != i) errors++;
      if (i % 64 == 0) $display("level %0d: on for %0d of 256", i, on);
    end
    if (errors == 0) $display("PASS: all 256 levels are right");
    else             $display("FAIL: %0d wrong", errors);
    $finish;
  end
endmodule`,
  task: "Level 255 is still off for 1 clock in 256. Add an input called full that forces the output on, and test that it really never turns off.",
  solution: String.raw`module pwm_full (
  input  logic       clk, rst, full,
  input  logic [7:0] level,
  output logic       out
);
  logic [7:0] count;
  always_ff @(posedge clk) count <= rst ? 0 : count + 1;
  assign out = full | (count < level);
endmodule

module tb;
  logic clk = 0, rst = 1, full = 0, out;
  logic [7:0] level = 255;
  int on;
  pwm_full dut (.clk(clk), .rst(rst), .full(full), .level(level), .out(out));
  always #5 clk = ~clk;

  task count_on();
    on = 0;
    repeat (256) begin
      @(negedge clk);
      if (out) on++;
    end
    $display("full=%b: on for %0d of 256", full, on);
  endtask

  initial begin
    @(negedge clk); rst = 0;
    count_on();
    full = 1;
    count_on();
    $finish;
  end
endmodule`,
  solutionTop: "pwm_full",
  gotchas: ["A test that can never fail is worthless. Break the design on purpose once and check that the test notices."],
  docs: [["ZipCPU: Verilog tutorial", "https://zipcpu.com/tutorial/"], ["Project F: FPGA projects", "https://projectf.io/"]],
  ref: [["fpga", "testbench", "Testbenches"], ["fpga", "uart-tx", "Send Text to a Computer"], ["fpga", "memory", "Memory (Block RAM)"]] });

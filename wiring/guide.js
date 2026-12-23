window.GUIDE = {
  id: "wiring", name: "Wiring & Parts", lang: "arduino",
  intro: "How to connect common parts without breaking anything.",
  groups: [
    { name: "First", categories: ["First"] },
    { name: "Inputs", categories: ["Inputs"] },
    { name: "Outputs", categories: ["Outputs"] },
  ],
  picks: [
    ["Turn on something bigger than an LED", "A MOSFET", "mosfet", "A pin can only supply a little current."],
    ["Move to an exact angle", "A servo", "servo", "It holds its position by itself."],
    ["Switch household power", "A finished, enclosed module", "mosfet", "Bare relay boards leave live metal exposed."],
    ["Read a knob, a light sensor or a thermistor", "A voltage divider", "divider", "Turns resistance into a voltage."],
  ],
  footnote: "Turn the power off before you change any wiring.",
};
window.ENTRIES = [];

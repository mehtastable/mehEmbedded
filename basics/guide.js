window.GUIDE = {
  id: "basics", name: "Arduino Code", lang: "arduino",
  intro: "The code every sketch uses. Works on the Uno and the ESP32 unless a page says otherwise.",
  groups: [
    { name: "Program", categories: ["Program"] },
    { name: "Pins", categories: ["Pins"] },
    { name: "Time", categories: ["Time"] },
    { name: "Memory", categories: ["Memory"] },
  ],
  picks: [
    ["Do two things at once", "millis()", "millis", "delay() stops everything else."],
    ["React to a very short pulse", "attachInterrupt()", "interrupts", "loop() might be busy and miss it."],
    ["Dim an LED or set a motor's speed", "analogWrite()", "pwm", "Switches the pin on and off quickly."],
    ["Read a knob or an analog sensor", "analogRead()", "analog-in", "Turns a voltage into a number."],
    ["Keep a setting after power-off", "EEPROM or Preferences", "save-settings", "Normal variables are lost."],
  ],
  footnote: "Every example was compiled for the board it names with the Arduino AVR core 1.8.6 and the Arduino-ESP32 core 4.0.0. Outputs come from a simulator, not a physical board.",
};
window.ENTRIES = [];

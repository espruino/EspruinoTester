// E.getTemperature - the ESP32 returns a constant 128 (no usable internal sensor), so it doesn't run this
var _n=0,_f=0;
function check(name, ok) { // ok is a function returning true on success
  _n++;
  try { if (typeof ok=="function") ok=ok(); } catch (e) { print("THREW:", name, e); ok=false; }
  if (!ok) { _f++; print("FAILED:", name); }
}
function done() { print((_n-_f)+"/"+_n+" checks passed"); print(_f ? "FAIL" : "PASS"); }

{ // run as one block, once fully uploaded
check("E.getTemperature in range", () => (function(){ var t=E.getTemperature(); return t>-40 && t<100; })());
check("E.getTemperature changes little", () => Math.abs(E.getTemperature()-E.getTemperature())<5);
done();
}

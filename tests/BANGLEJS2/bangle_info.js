// Bangle.js read-only/safe functions (doesn't power off, reset or change apps)
var _n=0,_f=0;
function check(name, ok) { // ok is a function returning true on success
  _n++;
  try { if (typeof ok=="function") ok=ok(); } catch (e) { print("THREW:", name, e); ok=false; }
  if (!ok) { _f++; print("FAILED:", name); }
}
function done() { print((_n-_f)+"/"+_n+" checks passed"); print(_f ? "FAIL" : "PASS"); }

{ // run as one block, once fully uploaded
check("isCharging/isLCDOn/isLocked/isBacklightOn", () => typeof Bangle.isCharging()=="boolean" && typeof Bangle.isLCDOn()=="boolean" &&
  typeof Bangle.isLocked()=="boolean" && typeof Bangle.isBacklightOn()=="boolean");
check("getAccel", () => (function(){ var a=Bangle.getAccel(); return typeof a.x=="number" && a.mag>0.5 && a.mag<1.5; })());
check("getHealthStatus", () => typeof Bangle.getHealthStatus("day").steps=="number");
check("getStepCount/setStepCount", () => (function(){ var s=Bangle.getStepCount(); Bangle.setStepCount(1234); var ok=Bangle.getStepCount()==1234; Bangle.setStepCount(s); return ok; })());
check("getOptions/setOptions", () => (function(){ var o=Bangle.getOptions(); return typeof o.lockTimeout=="number" && typeof o.wakeOnTouch=="boolean"; })());
check("appRect", () => Bangle.appRect.w==176 && Bangle.appRect.h>0);
check("getLCDMode", () => typeof Bangle.getLCDMode()=="string");
check("power queries", () => typeof Bangle.isGPSOn()=="boolean" && typeof Bangle.isHRMOn()=="boolean" && typeof Bangle.isCompassOn()=="boolean" && typeof Bangle.isBarometerOn()=="boolean");
check("compass on/off", () => (function(){ Bangle.setCompassPower(1,"test"); var on=Bangle.isCompassOn(); var c=Bangle.getCompass(); Bangle.setCompassPower(0,"test"); return on && typeof c.x=="number" && !Bangle.isCompassOn(); })());
check("accelRd", () => (function(){ var v=Bangle.accelRd(0x0F); return v>0 && v<255; })()); // WHO_AM_I register
check("buzz/beep return promises", () => (function(){ var b=Bangle.buzz(50,0.1); var p=Bangle.beep(50,4000); return b instanceof Promise && p instanceof Promise; })());
check("drawing on the display", () => (function(){ g.clear(); g.setFont("6x8").drawString("Test",0,0); g.flip(); return g.getWidth()==176 && g.getHeight()==176 && g.getBPP()==3; })());
// pressure reading is async
var pressure;
Bangle.getPressure().then(p => pressure = p);
setTimeout(function() {
  check("getPressure", () => pressure && pressure.pressure>800 && pressure.pressure<1200 && typeof pressure.temperature=="number");
  Bangle.setBarometerPower(0);
  done();
}, 2000);
}

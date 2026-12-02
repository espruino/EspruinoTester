// Timers
var _n=0,_f=0;
function check(name, ok) { // ok is a function returning true on success
  _n++;
  try { if (typeof ok=="function") ok=ok(); } catch (e) { print("THREW:", name, e); ok=false; }
  if (!ok) { _f++; print("FAILED:", name); }
}
function done() { print((_n-_f)+"/"+_n+" checks passed"); print(_f ? "FAIL" : "PASS"); }

{ // run as one block, once fully uploaded
var log = [], t0 = getTime();
setTimeout(function(a, b) { log.push("t"+a+b); }, 10, 1, 2);
var cancelled = setTimeout(function() { log.push("cancelled"); }, 20);
clearTimeout(cancelled);
var n = 0;
var iv = setInterval(function() { n++; if (n==3) { clearInterval(iv); log.push("i3:"+Math.round((getTime()-t0)*1000)); } }, 20);
var iv2 = setInterval(function() { log.push("slow"); }, 1000);
changeInterval(iv2, 30); // much quicker now
setTimeout(function() { clearInterval(iv2); }, 50);
setTimeout(function() {
  check("setTimeout with args", () => log.indexOf("t12")>=0);
  check("clearTimeout", () => log.indexOf("cancelled")<0);
  check("setInterval/clearInterval", () => n==3);
  check("interval timing", () => (function(){ var e=log.find(x=>x.startsWith("i3:")); var ms=e?parseInt(e.substr(3)):0; return ms>=55 && ms<200; })());
  check("changeInterval", () => log.filter(x=>x=="slow").length==1);
  check("clearInterval() all", () => (function(){ var a=setInterval(function(){},100), b=setTimeout(function(){},100); clearInterval(); clearTimeout(); return true; })());
  done();
}, 300);
}

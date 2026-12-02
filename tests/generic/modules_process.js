// Modules, process, heatshrink
var _n=0,_f=0;
function check(name, ok) { // ok is a function returning true on success
  _n++;
  try { if (typeof ok=="function") ok=ok(); } catch (e) { print("THREW:", name, e); ok=false; }
  if (!ok) { _f++; print("FAILED:", name); }
}
function done() { print((_n-_f)+"/"+_n+" checks passed"); print(_f ? "FAIL" : "PASS"); }

{ // run as one block, once fully uploaded
Modules.addCached("zzMod", function() { exports.hello = function(n) { return "Hello "+n; }; });
check("Modules.addCached/require", () => require("zzMod").hello("World")=="Hello World");
check("Modules.getCached", () => Modules.getCached().indexOf("zzMod")>=0);
check("Modules.removeAllCached", () => (function(){ Modules.removeAllCached(); return Modules.getCached().indexOf("zzMod")<0; })());
check("require missing throws", () => (function(){ try { require("zz_no_such_module"); } catch (e) { return true; } return false; })());
check("process.version", () => typeof process.version=="string" && process.version==process.env.VERSION);
check("process.env", () => typeof process.env.BOARD=="string" && process.env.FLASH>=0 && process.env.RAM>0);
check("process.memory", () => (function(){ var m=process.memory(); return m.total>0 && m.free>0 && m.usage+m.free==m.total; })());
check("heatshrink", () => (function(){
  var hs=require("heatshrink"), s="Hello Hello Hello Hello Hello World";
  var c=hs.compress(s); var d=hs.decompress(c);
  return c.length<s.length && E.toString(d)==s; })());
done();
}

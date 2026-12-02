// Global functions
var _n=0,_f=0;
function check(name, ok) { // ok is a function returning true on success
  _n++;
  try { if (typeof ok=="function") ok=ok(); } catch (e) { print("THREW:", name, e); ok=false; }
  if (!ok) { _f++; print("FAILED:", name); }
}
function done() { print((_n-_f)+"/"+_n+" checks passed"); print(_f ? "FAIL" : "PASS"); }

{ // run as one block, once fully uploaded
check("btoa/atob", () => btoa("Hello")=="SGVsbG8=" && atob("SGVsbG8=")=="Hello" && atob(btoa("\x00\xFF"))=="\x00\xFF");
check("encodeURIComponent", () => encodeURIComponent("a b&c/d")=="a%20b%26c%2Fd");
check("decodeURIComponent", () => decodeURIComponent("a%20b%26c")=="a b&c");
check("eval", () => eval("1+2")==3 && eval("var _ev=5;_ev*2")==10);
check("global/globalThis", () => global.Math===Math && globalThis===global && (function(){ global._gt=9; return _gt==9; })());
check("getTime", () => typeof getTime()=="number" && getTime()>1e9);
check("setTime", () => (function(){ var t=getTime(); setTime(2e9); var ok=Math.abs(getTime()-2e9)<1; setTime(t); return ok && Math.abs(getTime()-t)<1; })());
check("getSerial", () => typeof getSerial()=="string" && getSerial().length>0);
check("print/console", () => (function(){ print("print works"); console.log("console.log works"); console.info("info"); console.warn("warn"); console.error("error"); console.debug("debug"); return true; })());
check("typeof", () => typeof require=="function" && typeof undefined=="undefined" && typeof null=="object");
check("__FILE__/echo/trace exist", () => typeof echo=="function" && typeof trace=="function" && typeof dump=="function");
check("peek32 of RAM", () => (function(){ var a=new Uint32Array([0x12345678]); var addr=E.getAddressOf(a.buffer,true); return addr==0 || peek32(addr)==0x12345678; })());
done();
}

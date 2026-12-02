// E.defrag() while code is running. It moves memory around, so must not corrupt the code being executed
var _n=0,_f=0;
function check(name, ok) { // ok is a function returning true on success
  _n++;
  try { if (typeof ok=="function") ok=ok(); } catch (e) { print("THREW:", name, e); ok=false; }
  if (!ok) { _f++; print("FAILED:", name); }
}
function done() { print((_n-_f)+"/"+_n+" checks passed"); print(_f ? "FAIL" : "PASS"); }

var topLevel = "start";
E.defrag();
topLevel = "after defrag"; // this line must still parse correctly
{ // run as one block, once fully uploaded
check("top level code after E.defrag", () => topLevel=="after defrag");
var a = [];
for (var i=0;i<20;i++) a.push("string number "+i); // some variables to move around
a = undefined;
E.defrag();
var inBlock = "after defrag in block";
check("code after E.defrag in a block", () => inBlock=="after defrag in block");
check("function call after E.defrag", () => (function(x) { return x*2; })(21)==42);
check("E.defrag inside a function", () => (function(){ var s="before"; E.defrag(); s+=" after"; return s=="before after"; })());
done();
}

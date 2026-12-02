// UTF8 string support (Bangle.js only)
var _n=0,_f=0;
function check(name, ok) { // ok is a function returning true on success
  _n++;
  try { if (typeof ok=="function") ok=ok(); } catch (e) { print("THREW:", name, e); ok=false; }
  if (!ok) { _f++; print("FAILED:", name); }
}
function done() { print((_n-_f)+"/"+_n+" checks passed"); print(_f ? "FAIL" : "PASS"); }

{ // run as one block, once fully uploaded
var s = String.fromCharCode(0xF0,0x9F,0x8D,0x94);
var u = E.asUTF8(s);
check("E.asUTF8", () => s.length==4 && u.length==1 && E.isUTF8(u) && !E.isUTF8(s));
check("E.fromUTF8", () => E.fromUTF8("π")=="\xCF\x80");
check("unicode literal", () => "π".length==1 && E.isUTF8("π"));
check("E.decodeUTF8", () => E.decodeUTF8("UTF-8 Euro: \xe2\x82\xac", {0x20ac:"\x80"}, "[?]")=="UTF-8 Euro: \x80" && E.decodeUTF8("\xe2\x82\xac", {}, "[?]")=="[?]");
check("UTF8 string methods", () => (function(){ var p=E.asUTF8("a\xCF\x80b"); return p.length==3 && p[1]=="π" && p.indexOf("b")==2; })());
done();
}

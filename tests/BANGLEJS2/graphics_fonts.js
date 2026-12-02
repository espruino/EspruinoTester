// Bangle.js 2 built-in fonts and font helpers, drawn into an offscreen buffer
var _n=0,_f=0;
function check(name, ok) { // ok is a function returning true on success
  _n++;
  try { if (typeof ok=="function") ok=ok(); } catch (e) { print("THREW:", name, e); ok=false; }
  if (!ok) { _f++; print("FAILED:", name); }
}
function done() { print((_n-_f)+"/"+_n+" checks passed"); print(_f ? "FAIL" : "PASS"); }

{ // run as one block, once fully uploaded
var g2 = Graphics.createArrayBuffer(176,64,1);
var fonts = g2.getFonts();
check("fonts present", () => ["4x6","6x8","12x20","6x15","14","17","22","28","Vector"].every(f => fonts.indexOf(f)>=0));
check("font heights", () => [["6x8",8],["12x20",20],["6x15",15],["14",14],["17",17],["22",22],["28",28]].every(f => g2.setFont(f[0]).getFontHeight()==f[1]));
check("setFont shortcuts", () => g2.setFont12x20().getFontHeight()==20 && g2.setFont6x15().getFontHeight()==15 && g2.setFont14().getFontHeight()==14 &&
  g2.setFont17().getFontHeight()==17 && g2.setFont22().getFontHeight()==22 && g2.setFont28().getFontHeight()==28);
check("stringWidth 6x8", () => g2.setFont("6x8").stringWidth("Hello")==30);
check("findFont", () => (function(){ var f=g2.findFont("Hello World", {w:100,h:30}); return typeof f.font=="string" && typeof f.text=="string" && g2.setFont(f.font).stringWidth(f.text)<=100; })());
check("findFont wrap", () => (function(){ var f=g2.findFont("The quick brown fox jumps over the lazy dog", {w:100,h:60,wrap:true}); return f.text.indexOf("\n")>=0; })());
check("drawString with font", () => (function(){ g2.clear().setFont("12x20").drawString("Hi",0,0); var n=0; for (var y=0;y<20;y++) for (var x=0;x<24;x++) if (g2.getPixel(x,y)) n++; return n>20; })());
check("blendColor", () => typeof Graphics.createArrayBuffer(8,8,16).blendColor(0,0xFFFF,0.5)=="number");
check("setTheme/theme", () => (function(){ var t=g.theme; g.setTheme({fg:0,bg:7}); var ok=g.theme.fg==0 && g.theme.bg==7; g.setTheme(t); return ok; })());
done();
}

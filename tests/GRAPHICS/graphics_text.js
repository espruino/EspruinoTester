// Graphics text rendering into an offscreen buffer
var _n=0,_f=0;
function check(name, ok) { // ok is a function returning true on success
  _n++;
  try { if (typeof ok=="function") ok=ok(); } catch (e) { print("THREW:", name, e); ok=false; }
  if (!ok) { _f++; print("FAILED:", name); }
}
function done() { print((_n-_f)+"/"+_n+" checks passed"); print(_f ? "FAIL" : "PASS"); }

{ // run as one block, once fully uploaded
var g = Graphics.createArrayBuffer(64,32,1);
function count() { var n=0, b=new Uint8Array(g.buffer); for (var i=0;i<b.length;i++) { var v=b[i]; while (v) { n+=v&1; v>>=1; } } return n; } // set pixels in a 1bpp buffer
check("getFonts", () => g.getFonts().indexOf("4x6")>=0 && g.getFonts().indexOf("Vector")>=0);
check("setFont/getFont", () => g.setFont("4x6").getFont()=="4x6" && g.getFontHeight()==6);
check("setFont scale", () => g.setFont("4x6",2).getFontHeight()==12 && g.setFont("4x6:2").getFontHeight()==12);
check("stringWidth", () => g.setFont("4x6").stringWidth("Hello")==20 && g.setFont("4x6:2").stringWidth("Hi")==16);
check("stringMetrics", () => (function(){ var m=g.setFont("4x6").stringMetrics("Hi\nthere"); return m.width==20 && m.height==12; })());
check("drawString", () => (function(){ g.clear().setFont("4x6").drawString("Hi",0,0); return count()>10; })());
check("setFontAlign", () => (function(){ g.clear().setFont("4x6").setFontAlign(1,1).drawString("X",63,31); var ok=g.getPixel(0,0)==0 && count()>0; g.setFontAlign(-1,-1); return ok; })());
check("vector font", () => (function(){ g.clear().setFontVector(20).drawString("A",0,0); return g.getFontHeight()>=19 && count()>30; })());
check("getVectorFontPolys", () => g.getVectorFontPolys("A",{x:0,y:0,w:20,h:20}).length>0);
check("wrapString", () => g.setFont("4x6").wrapString("Hello there world",30).length==3);
check("setFontCustom", () => (function(){
  // 2 chars (" " and "!") 4px wide, 8px high
  var bitmap = E.toString(0,0,0,0, 0,0xFA,0,0);
  g.clear().setFontCustom(bitmap, 32, 4, 8).drawString("!",0,0);
  return count()==6; })());
done();
}

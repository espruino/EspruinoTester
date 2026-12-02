// Math
var _n=0,_f=0;
function check(name, ok) { // ok is a function returning true on success
  _n++;
  try { if (typeof ok=="function") ok=ok(); } catch (e) { print("THREW:", name, e); ok=false; }
  if (!ok) { _f++; print("FAILED:", name); }
}
function done() { print((_n-_f)+"/"+_n+" checks passed"); print(_f ? "FAIL" : "PASS"); }

{ // run as one block, once fully uploaded
function near(a,b) { return Math.abs(a-b) < 0.0001; }
check("constants", () => near(Math.PI,3.14159265) && near(Math.E,2.7182818) && near(Math.LN2,0.693147) && near(Math.LN10,2.302585) &&
  near(Math.LOG2E,1.442695) && near(Math.LOG10E,0.434294) && near(Math.SQRT2,1.414213) && near(Math.SQRT1_2,0.707106));
check("abs/sign", () => Math.abs(-3)==3 && Math.abs(2.5)==2.5 && Math.sign(-2)==-1 && Math.sign(3)==1 && Math.sign(0)==0);
check("round/floor/ceil", () => Math.round(2.5)==3 && Math.round(-2.6)==-3 && Math.floor(-1.5)==-2 && Math.ceil(1.1)==2 && Math.floor(7)==7);
check("min/max", () => Math.min(3,1,2)==1 && Math.max(3,1,2)==3 && Math.max()==-Infinity);
check("pow/sqrt/exp/log", () => Math.pow(2,10)==1024 && Math.sqrt(16)==4 && near(Math.exp(1),Math.E) && near(Math.log(Math.E),1) && isNaN(Math.sqrt(-1)));
check("trig", () => near(Math.sin(Math.PI/2),1) && near(Math.cos(0),1) && near(Math.tan(Math.PI/4),1));
check("inverse trig", () => near(Math.asin(1),Math.PI/2) && near(Math.acos(1),0) && near(Math.atan(1),Math.PI/4) && near(Math.atan2(1,-1),3*Math.PI/4));
check("random", () => (function(){ for (var i=0;i<50;i++) { var r=Math.random(); if (!(r>=0 && r<1)) return false; } return true; })());
check("randInt", () => (function(){ for (var i=0;i<50;i++) { var r=Math.randInt(6); if (!(r>=0 && r<6 && r==(r|0))) return false; } return true; })());
check("clip", () => Math.clip(5,0,3)==3 && Math.clip(-1,0,3)==0);
check("wrap", () => Math.wrap(1,5)==1 && near(Math.wrap(7.5,5),2.5) && near(Math.wrap(-5.5,5),4.5));
check("integer maths", () => (7/2)==3.5 && (7%3)==1 && (-7%3)==-1 && (5|0)==5 && (0x7FFFFFFF+1)==2147483648);
check("bitwise", () => (0xF0&0x3C)==0x30 && (1<<31)==-2147483648 && (-1>>>0)==4294967295 && (~5)==-6);
done();
}

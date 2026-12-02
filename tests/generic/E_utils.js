// E.* utility functions
var _n=0,_f=0;
function check(name, ok) { // ok is a function returning true on success
  _n++;
  try { if (typeof ok=="function") ok=ok(); } catch (e) { print("THREW:", name, e); ok=false; }
  if (!ok) { _f++; print("FAILED:", name); }
}
function done() { print((_n-_f)+"/"+_n+" checks passed"); print(_f ? "FAIL" : "PASS"); }

{ // run as one block, once fully uploaded
check("E.clip", () => E.clip(5,0,3)==3 && E.clip(-1,0,3)==0 && E.clip(1.5,0,3)==1.5);
check("E.sum", () => E.sum([1,2,3])==6 && E.sum(new Uint8Array([10,20,30]))==60 && E.sum("AB")==131);
check("E.variance", () => E.variance([1,2,3],2)==2);
check("E.convolve", () => E.convolve(new Int8Array([1,2,3,4]), new Int8Array([1,1,0,0]), 0)==3 && E.convolve(new Int8Array([1,2,3,4]), new Int8Array([1,1,0,0]), 1)==5);
check("E.CRC32", () => E.CRC32("Hello")==4157704578 && E.CRC32([1,2,3]).toString(16)=="55bc801d");
check("E.reverseByte", () => E.reverseByte(1)==128 && E.reverseByte(0b11110000)==0b00001111);
check("E.HSBtoRGB", () => E.HSBtoRGB(0,1,1).toString(16)=="ff" && E.HSBtoRGB(1/3,1,1,true)=="0,255,0" && E.HSBtoRGB(0,1,1,16).toString(16)=="f800");
check("E.toString", () => E.toString(0,1,2,"Hi",3)=="\0\1\2Hi\3" && E.toString(1,2,{data:[3,4],count:4},5,6)=="\1\2\3\4\3\4\3\4\3\4\5\6");
check("E.toFlatString", () => E.toFlatString("Hi",[33,33],{data:"x",count:2})=="Hi!!xx");
check("E.toUint8Array", () => E.toUint8Array([1,{data:2,count:3},3])=="1,2,2,2,3" && E.toUint8Array("Hello")=="72,101,108,108,111" &&
  E.toUint8Array(["hi",{callback:function(){ return [1,2,3]; }}])=="104,105,1,2,3");
check("E.toArrayBuffer", () => new Uint8Array(E.toArrayBuffer("Hello"))=="72,101,108,108,111");
check("E.toJS", () => E.toJS({a:1,b:"Hi",c:[1,2]})=='{a:1,b:"Hi",c:[1,2]}');
check("E.lookupNoCase", () => (function(){ var o={Hello:1,World:2}; return E.lookupNoCase(o,"hello")==1 && E.lookupNoCase(o,"WORLD")==2 && E.lookupNoCase(o,"foo")===undefined && E.lookupNoCase(o,"hello",true)=="Hello"; })());
check("E.mapInPlace lut", () => (function(){ var a=new Uint8Array([1,2,3,1,2,3]); E.mapInPlace(a,a,new Uint8Array([128,129,130,131])); return a=="129,130,131,129,130,131"; })());
check("E.mapInPlace fn/undefined", () => (function(){ var a=new Uint8Array([0x12,0x34,0x56,0x78]), b=new Uint8Array(8);
  E.mapInPlace(a,b,undefined); var ok=b[0]==0x12 && b[3]==0x78 && b[4]==0;
  E.mapInPlace(a,b,(v,i)=>i); return ok && b=="0,1,2,3,0,0,0,0"; })());
check("E.FFT", () => (function(){ var re=new Float32Array([1,0,1,0,1,0,1,0]), im=new Float32Array(8); E.FFT(re,im); return Math.abs(re[0]-4)<0.01 || Math.abs(re[0]-0.5)<0.01; })());
check("E.getSizeOf", () => E.getSizeOf([1,2,3])>0 && E.getSizeOf({a:1,b:2},1).length==2);
check("E.getFlags/setFlags", () => (function(){ var f=E.getFlags(); E.setFlags({pretokenise:1}); var ok=E.getFlags().pretokenise==1; E.setFlags({pretokenise:f.pretokenise}); return ok && typeof f=="object"; })());
check("E.getErrorFlags", () => Array.isArray(E.getErrorFlags()));
check("E.getAnalogVRef", () => (function(){ var v=E.getAnalogVRef(); return v>1.5 && v<5; })());
check("E.hwRand/srand", () => typeof E.hwRand()=="number" && (function(){ E.srand(1234); var a=Math.random(); E.srand(1234); return Math.random()==a; })());
check("E.dumpStr", () => typeof E.dumpStr()=="string");
check("E.getConsole", () => typeof E.getConsole()=="string" && E.getConsole().length>0);
check("E.kickWatchdog", () => (function(){ E.kickWatchdog(); return true; })());
check("E.getClock", () => (function(){ var c=E.getClock(); return c===undefined || typeof c=="object" || typeof c=="number"; })());
check("E.getPowerUsage", () => (function(){ var p=E.getPowerUsage(); return typeof p=="object" && typeof p.total=="number"; })());
done();
}

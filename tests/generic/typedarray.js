// ArrayBuffer and typed arrays (ArrayBufferView methods)
var _n=0,_f=0;
function check(name, ok) { // ok is a function returning true on success
  _n++;
  try { if (typeof ok=="function") ok=ok(); } catch (e) { print("THREW:", name, e); ok=false; }
  if (!ok) { _f++; print("FAILED:", name); }
}
function done() { print((_n-_f)+"/"+_n+" checks passed"); print(_f ? "FAIL" : "PASS"); }

{ // run as one block, once fully uploaded
var u = new Uint8Array([5,3,8,1]);
check("constructors", () => new Uint8Array(4).length==4 && new ArrayBuffer(8).byteLength==8 && new Float64Array(2).length==2);
check("overflow/wrap", () => new Uint8Array([256,257,-1])=="0,1,255" && new Int8Array([128,-129])=="-128,127" && new Uint8ClampedArray([300,-5])=="255,0");
check("int types", () => new Int16Array([40000])[0]==-25536 && new Uint16Array([-1])[0]==65535 && new Int32Array([0x80000000])[0]==-2147483648 &&
  new Uint32Array([-1])[0]==4294967295 && new Uint24Array([-1])[0]==16777215);
check("float types", () => new Float32Array([0.5])[0]==0.5 && Math.abs(new Float32Array([0.1])[0]-0.1)<1e-6 && new Float64Array([0.1])[0]==0.1);
check("shared buffer", () => (function(){ var b=new ArrayBuffer(4); var a8=new Uint8Array(b); var a32=new Uint32Array(b); a32[0]=0x01020304; return a8[0]==4 && a8[3]==1; })());
check("byteOffset view", () => (function(){ var b=new Uint8Array([1,2,3,4]).buffer; var v=new Uint8Array(b,1,2); return v=="2,3" && v.byteOffset==1; })());
check("set", () => (function(){ var a=new Uint8Array(5); a.set([1,2],1); a.set(new Uint8Array([9]),4); return a=="0,1,2,0,9"; })());
check("subarray", () => (function(){ var a=new Uint8Array([1,2,3,4]); var s=a.subarray(1,3); s[0]=9; return s.length==2 && a[1]==9; })());
check("slice copies", () => (function(){ var a=new Uint8Array([1,2,3,4]); var s=a.slice(1,3); s[0]=9; return s=="9,3" && a[1]==2; })());
check("fill", () => new Uint8Array(4).fill(7)=="7,7,7,7" && new Uint8Array(4).fill(1,1,3)=="0,1,1,0");
check("indexOf/includes", () => u.indexOf(8)==2 && u.indexOf(9)==-1 && u.includes(3) && !u.includes(4));
check("join", () => u.join("-")=="5-3-8-1");
check("map", () => u.map(x=>x*2)=="10,6,16,2" && u.map(x=>x*100) instanceof Uint8Array);
check("filter", () => u.filter(x=>x>3)=="5,8");
check("forEach", () => (function(){ var s=0; u.forEach(x=>s+=x); return s==17; })());
check("every/some", () => u.every(x=>x>0) && !u.every(x=>x>3) && u.some(x=>x==8));
check("find/findIndex", () => u.find(x=>x<4)==3 && u.findIndex(x=>x<4)==1 && u.findIndex(x=>x>9)==-1);
check("reduce", () => u.reduce((a,b)=>a+b,0)==17);
check("reverse", () => new Uint8Array([1,2,3]).reverse()=="1,2,3".split(",").reverse().join(","));
check("sort", () => new Uint8Array([5,3,8,1]).sort()=="1,3,5,8" && new Int8Array([5,-3]).sort()=="-3,5");
check("Array.from-ish", () => [].slice.call(new Uint8Array([1,2]))=="1,2");
done();
}

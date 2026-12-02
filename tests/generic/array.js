// Array methods
var _n=0,_f=0;
function check(name, ok) { // ok is a function returning true on success
  _n++;
  try { if (typeof ok=="function") ok=ok(); } catch (e) { print("THREW:", name, e); ok=false; }
  if (!ok) { _f++; print("FAILED:", name); }
}
function done() { print((_n-_f)+"/"+_n+" checks passed"); print(_f ? "FAIL" : "PASS"); }

{ // run as one block, once fully uploaded
var a = [3,1,2];
check("isArray", () => Array.isArray(a) && !Array.isArray({}) && !Array.isArray("a"));
check("length", () => a.length==3 && new Array(5).length==5);
check("toString/join", () => a.toString()=="3,1,2" && a.join("-")=="3-1-2" && [].join()=="");
check("concat", () => [1,2].concat([3],4,[[5]]).length==5 && [1].concat([2,3])=="1,2,3");
check("push/pop", () => (function(){ var b=[1]; var l=b.push(2,3); var p=b.pop(); return l==3 && p==3 && b=="1,2"; })());
check("shift/unshift", () => (function(){ var b=[1,2]; var s=b.shift(); var l=b.unshift(7,8); return s==1 && l==3 && b=="7,8,2"; })());
check("slice", () => [1,2,3,4].slice(1,3)=="2,3" && [1,2,3,4].slice(-2)=="3,4" && [1,2].slice()=="1,2");
check("splice", () => (function(){ var b=[1,2,3,4]; var r=b.splice(1,2,"a","b","c"); return r=="2,3" && b=="1,a,b,c,4"; })());
check("indexOf/includes", () => [1,2,3].indexOf(2)==1 && [1,2].indexOf(5)==-1 && [1,2].includes(2) && ![1,2].includes(5) && [NaN].includes(NaN));
check("reverse", () => [1,2,3].reverse()=="3,2,1");
check("sort", () => [3,10,1].sort()=="1,10,3" && [3,10,1].sort((x,y)=>x-y)=="1,3,10" && ["b","a","c"].sort()=="a,b,c");
check("fill", () => new Array(3).fill(7)=="7,7,7" && [1,2,3,4].fill(0,1,3)=="1,0,0,4");
check("map", () => [1,2,3].map(x=>x*2)=="2,4,6" && [1,2].map((x,i)=>i)=="0,1");
check("filter", () => [1,2,3,4].filter(x=>x&1)=="1,3");
check("forEach", () => (function(){ var s=0; [1,2,3].forEach(function(x,i,arr){ s+=x*i; }); return s==8; })());
check("every/some", () => [2,4].every(x=>!(x&1)) && ![2,3].every(x=>!(x&1)) && [1,2].some(x=>x==2) && ![1].some(x=>x==2));
check("find/findIndex", () => [1,5,9].find(x=>x>3)==5 && [1].find(x=>x>3)===undefined && [1,5,9].findIndex(x=>x>3)==1 && [1].findIndex(x=>x>3)==-1);
check("reduce", () => [1,2,3,4].reduce((s,x)=>s+x)==10 && [1,2].reduce((s,x)=>s+x,10)==13);
check("thisArg", () => [1].map(function(){ return this.v; }, {v:42})=="42");
check("for of", () => (function(){ var s=0; for (var x of [1,2,3]) s+=x; return s==6; })());
done();
}

// Object methods and events
var _n=0,_f=0;
function check(name, ok) { // ok is a function returning true on success
  _n++;
  try { if (typeof ok=="function") ok=ok(); } catch (e) { print("THREW:", name, e); ok=false; }
  if (!ok) { _f++; print("FAILED:", name); }
}
function done() { print((_n-_f)+"/"+_n+" checks passed"); print(_f ? "FAIL" : "PASS"); }

{ // run as one block, once fully uploaded
var o = {a:1, b:2};
check("keys/values/entries", () => Object.keys(o)=="a,b" && Object.values(o)=="1,2" && JSON.stringify(Object.entries(o))=='[["a",1],["b",2]]');
check("fromEntries", () => JSON.stringify(Object.fromEntries([["x",1],["y",2]]))=='{"x":1,"y":2}');
check("assign", () => JSON.stringify(Object.assign({a:0,c:3},o,{d:4}))=='{"a":1,"c":3,"b":2,"d":4}');
check("hasOwnProperty", () => o.hasOwnProperty("a") && !o.hasOwnProperty("z") && !o.hasOwnProperty("toString"));
check("getOwnPropertyNames", () => Object.getOwnPropertyNames(o)=="a,b");
check("clone", () => (function(){ var c=o.clone(); c.a=5; return o.a==1 && c.a==5 && c.b==2; })());
check("create/getPrototypeOf", () => (function(){ var p={hi:function(){return "hi";}}; var c=Object.create(p); return c.hi()=="hi" && Object.getPrototypeOf(c)===p; })());
check("setPrototypeOf", () => (function(){ var p={v:7}; var c=Object.setPrototypeOf({},p); return c.v==7; })());
check("defineProperty getter", () => (function(){ var x={}; Object.defineProperty(x,"v",{get:function(){return 42;}}); return x.v==42; })());
check("defineProperties", () => (function(){ var x={}; Object.defineProperties(x,{a:{value:1},b:{value:2}}); return x.a==1 && x.b==2; })());
check("getOwnPropertyDescriptor", () => (function(){ var d=Object.getOwnPropertyDescriptor({q:5},"q"); return d.value==5; })());
check("getOwnPropertyDescriptors", () => Object.getOwnPropertyDescriptors({q:5}).q.value==5);
check("toString/valueOf", () => ({}).toString()=="[object Object]" && o.valueOf()===o);
check("class", () => (function(){ class A { constructor(x){this.x=x;} get dbl(){return this.x*2;} } class B extends A { inc(){return ++this.x;} } var b=new B(2); return b.inc()==3 && b.dbl==6 && b instanceof A; })());
check("in/delete", () => (function(){ var x={a:1}; var had="a" in x; delete x.a; return had && !("a" in x); })());
// Events are emitted asynchronously, so check results at the end
var ev = {}, got = [];
ev.on("data", function(d) { got.push("on"+d); });
ev.prependListener("data", function(d) { got.push("pre"+d); });
ev.addListener("other", function() { got.push("other"); });
ev.emit("data", 1);
ev.emit("other");
var f = function() { got.push("removed"); };
ev.on("x", f); ev.removeListener("x", f); ev.emit("x");
ev.on("y", function() { got.push("y"); }); ev.removeAllListeners("y"); ev.emit("y");
check("emit is async", () => got.length==0);
setTimeout(function() {
  check("events", () => got.join()=="pre1,on1,other");
  done();
}, 50);
}

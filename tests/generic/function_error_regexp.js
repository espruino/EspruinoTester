// Function, Error types and RegExp
var _n=0,_f=0;
function check(name, ok) { // ok is a function returning true on success
  _n++;
  try { if (typeof ok=="function") ok=ok(); } catch (e) { print("THREW:", name, e); ok=false; }
  if (!ok) { _f++; print("FAILED:", name); }
}
function done() { print((_n-_f)+"/"+_n+" checks passed"); print(_f ? "FAIL" : "PASS"); }

{ // run as one block, once fully uploaded
function add(a,b) { return this.base+a+b; }
check("call", () => add.call({base:1},2,3)==6);
check("apply", () => add.apply({base:1},[2,3])==6);
check("bind", () => add.bind({base:10},1)(2)==13);
check("arguments", () => (function(){ return arguments.length==3 && arguments[2]=="z"; })(1,2,"z"));
check("closures", () => (function(){ var mk=function(){ var c=0; return function(){ return ++c; }; }; var f=mk(); f(); return f()==2; })());
check("arrow this", () => (function(){ var o={v:3,f:function(){ return [1].map(()=>this.v)[0]; }}; return o.f()==3; })());
check("replaceWith", () => (function(){ function hello() { return "Hello"; } var fn=hello; hello.replaceWith(function() { return "Hi"; }); return fn()=="Hi"; })());
check("Error", () => (function(){ var e=new Error("msg"); return e.message=="msg" && e.toString()=="Error: msg" && e instanceof Error; })());
check("TypeError", () => (function(){ try { null.x; } catch (e) { return e instanceof TypeError && e.toString().indexOf("TypeError")==0; } return false; })());
check("ReferenceError", () => (function(){ try { notDefinedVar123; } catch (e) { return e instanceof ReferenceError && e.toString().indexOf("ReferenceError")==0; } return false; })());
check("SyntaxError", () => (function(){ try { eval("1+"); } catch (e) { return e instanceof SyntaxError && e.toString().indexOf("SyntaxError")==0; } return false; })());
check("InternalError", () => new InternalError("x").toString()=="InternalError: x");
check("throw/finally", () => (function(){ var r=[]; try { try { throw "a"; } finally { r.push("f"); } } catch (e) { r.push(e); } return r=="f,a"; })());
check("RegExp test", () => /^h.l+o$/.test("hello") && !/^x/.test("hello") && /AB/i.test("xaby"));
check("RegExp exec", () => (function(){ var m=/(\d+)-(\d+)/.exec("tel 12-34"); return m[0]=="12-34" && m[1]=="12" && m[2]=="34" && m.index==4; })());
check("RegExp classes", () => /^\w+\s\d$/.test("ab_c 5") && /^[a-c]+$/.test("abcab") && !/^[^a]$/.test("a"));
check("RegExp global lastIndex", () => (function(){ var r=/a/g, n=0; while (r.exec("banana")) n++; return n==3; })());
check("new RegExp", () => new RegExp("b+","g").test("abbc"));
done();
}

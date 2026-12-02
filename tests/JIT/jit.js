// Tests for the JIT compiler - see https://github.com/espruino/Espruino/blob/master/README_JIT.md
// Functions that can't be JITed silently fall back to the interpreter, so as well
// as checking results we check each function really was compiled (it then has
// a hidden "\xFFjit" property containing the Thumb code).

var _results = [];
function check(name, f, ok) {
  var jitted = typeof f["\xFFjit"] == "string";
  var pass = false;
  try { pass = !!ok(); } catch (e) { print(name, "threw", e); }
  if (!jitted) print("NOT JIT COMPILED:", name);
  if (!pass) print("WRONG RESULT:", name);
  _results.push(jitted && pass);
}
var out = []; // for checking side effects/call order
function p(x) { out.push(x); }

{ // run as one block, once fully uploaded - JIT compiling as each function arrives over BLE can overflow the input buffer
// ---------------------------------------------------- Constants & return values
function jitInt() {'jit';return 1;}
check("return int", jitInt, () => jitInt()===1);
function jitSum() {'jit';return 1+2+3+4+5;}
check("constant maths", jitSum, () => jitSum()===15);
function jitStr() {'jit';return 'Hello';}
check("return string", jitStr, () => jitStr()==="Hello");
function jitBool() {'jit';return true;}
check("return bool", jitBool, () => jitBool()===true);
function jitCmp() {'jit';return 1<2;}
check("comparison", jitCmp, () => jitCmp()===true);

// ---------------------------------------------------- Unary operators
function jitNot() {'jit';return !123;}
check("!x", jitNot, () => jitNot()===false);
function jitNot0() {'jit';return !0;}
check("!0", jitNot0, () => jitNot0()===true);
function jitInv() {'jit';return ~0;}
check("~x", jitInv, () => jitInv()===-1);
function jitNeg() {'jit';return -(1);}
check("-x", jitNeg, () => jitNeg()===-1);
function jitPlus() {'jit';return +"0123";}
check("+x", jitPlus, () => jitPlus()===+"0123"); // same as the interpreter

// ---------------------------------------------------- Maths
function jitMaths(a,b) {'jit';return (a*b - a/b) % 7 + (a<<2) + (b>>1) + (a&b) + (a|b) + (a^b);}
check("maths operators", jitMaths, () => jitMaths(12,5)===(12*5 - 12/5) % 7 + (12<<2) + (5>>1) + (12&5) + (12|5) + (12^5));
function jitFloat(a) {'jit';return a*1.5;}
check("float maths", jitFloat, () => jitFloat(3)===4.5);
function jitCmps(a,b) {'jit';return [a<b, a<=b, a>b, a>=b, a==b, a!=b, a===b, a!==b];}
check("comparison operators", jitCmps, () => jitCmps(1,2)=="true,true,false,false,false,true,false,true" &&
                                              jitCmps(2,2)=="false,true,false,true,true,false,true,false");

// ---------------------------------------------------- Variables & assignment
var gTest = "Hello world";
function jitGlobal() {'jit';return gTest;}
check("read global", jitGlobal, () => jitGlobal()==="Hello world");
function jitAssign() {'jit';i=42;}
check("assign global", jitAssign, () => { jitAssign(); return i===42; });
function jitPostInc() {'jit';return i++;}
check("i++", jitPostInc, () => { i=0; return jitPostInc()===0 && i===1; });
function jitPreInc() {'jit';return ++i;}
check("++i", jitPreInc, () => { i=0; return jitPreInc()===1 && i===1; });
function jitPostDec() {'jit';return i--;}
check("i--", jitPostDec, () => { i=5; return jitPostDec()===5 && i===4; });
function jitAddEq() {'jit';return i+=" world";}
check("i+= (string)", jitAddEq, () => { i="hello"; return jitAddEq()==="hello world" && i==="hello world"; });
function jitSubEq() {'jit';return i-=2;}
check("i-=", jitSubEq, () => { i=3; return jitSubEq()===1 && i===1; });
function jitLocals() {'jit';var a=1; let b=2; const c=3; a+=b*c; return a;}
check("var/let/const", jitLocals, () => jitLocals()===7);

// ---------------------------------------------------- Arguments
function jitArgs(a,b) {'jit';return a+"Hello world"+b;}
check("arguments", jitArgs, () => jitArgs(1,2)==="1Hello world2");
function jitMissingArg(a,b) {'jit';return b;}
check("missing argument", jitMissingArg, () => jitMissingArg(1)===undefined);

// ---------------------------------------------------- Ternary & short-circuit
function jitTernary(a) {'jit';return a?5:10;}
check("ternary", jitTernary, () => jitTernary(1)===5 && jitTernary(0)===10);
function jitAnd0() {'jit';return 0&&2;}
check("0&&2", jitAnd0, () => jitAnd0()===0);
function jitAnd3() {'jit';return 3&&2;}
check("3&&2", jitAnd3, () => jitAnd3()===2);
function jitOr0() {'jit';return 0||2;}
check("0||2", jitOr0, () => jitOr0()===2);
function jitOr3() {'jit';return 3||2;}
check("3||2", jitOr3, () => jitOr3()===3);
function jitShortCircuit(a) {'jit';a && p("and"); a || p("or");}
check("short-circuit skips call", jitShortCircuit, () => {
  out=[]; jitShortCircuit(1); jitShortCircuit(0); return out=="and,or"; });

// ---------------------------------------------------- Function calls
function helperStr() { return "Hello"; }
function jitCall() {'jit';return helperStr()+" world";}
check("call function", jitCall, () => jitCall()==="Hello world");
function jitCallArgs() {'jit';p(1);p("two");p(1+2);}
check("call with args", jitCallArgs, () => { out=[]; jitCallArgs(); return out=="1,two,3"; });
function jitBuiltin() {'jit';return Math.max(3,7)+parseInt("10");}
check("call builtins", jitBuiltin, () => jitBuiltin()===17);
function jitCallJit() {'jit';return jitSum()+jitInt();}
check("JIT calling JIT", jitCallJit, () => jitCallJit()===16);

// ---------------------------------------------------- if / loops
function jitIf() {'jit';if (i<3) p("T"); else p("X");p("--");}
check("if/else", jitIf, () => { out=[]; i=2; jitIf(); i=5; jitIf(); return out=="T,--,X,--"; });
function jitFor() {'jit';for (i=0;i<5;i=i+1) p(i);}
check("for loop", jitFor, () => { out=[]; jitFor(); return out=="0,1,2,3,4"; });
function jitForVar() {'jit';for (var i=0;i<5;++i) p(i);}
check("for loop (var)", jitForVar, () => { out=[]; jitForVar(); return out=="0,1,2,3,4"; });
function jitWhile0() {'jit';while (0) return 0;return 42;}
check("while (false)", jitWhile0, () => jitWhile0()===42);
function jitWhile1() {'jit';while (1) return 42;}
check("while (true) return", jitWhile1, () => jitWhile1()===42);
function jitWhileArg(i) {'jit';while (i--) p(i);}
check("while (i--)", jitWhileArg, () => { out=[]; jitWhileArg(5); return out=="4,3,2,1,0"; });
function jitDoWhile() {'jit';do { p(i); } while (i--);}
check("do/while", jitDoWhile, () => { out=[]; i=3; jitDoWhile(); return out=="3,2,1,0"; });
function jitFib(n) {'jit';
  var n1 = 0, n2 = 1;
  for (var i = 1; i <= n; i++) { var next = n1 + n2; n1 = n2; n2 = next; }
  return n1;
}
check("fibonacci", jitFib, () => jitFib(10)===55 && jitFib(20)===6765);

// ---------------------------------------------------- Member access
var obj = {b:42, c:function(){ p(this.b); }};
function jitDot() {'jit';return obj.b;}
check("a.b", jitDot, () => jitDot()===42);
function jitIndex() {'jit';return obj["b"];}
check("a[\"b\"]", jitIndex, () => jitIndex()===42);
function jitMethod() {'jit';obj.c();}
check("method call (this)", jitMethod, () => { out=[]; jitMethod(); return out=="42"; });
function jitSetMember() {'jit';obj.d = 5; obj["e"] = obj.d+1;}
check("set member", jitSetMember, () => { jitSetMember(); return obj.d===5 && obj.e===6; });
var arr = new Uint8Array([42,43,44]);
function jitTypedArray() {'jit';var i=1;return arr[i];}
check("typed array index", jitTypedArray, () => jitTypedArray()===43);
function jitSum2(a) {'jit';var s=0;for (var i=0;i<a.length;i++) s+=a[i];return s;}
check("sum array", jitSum2, () => jitSum2([1,2,3,4])===10 && jitSum2(arr)===129);
var jitObj = {a:42, f:function(){'jit';return this.a;}};
check("JIT method using this", jitObj.f, () => jitObj.f()===42);

// ---------------------------------------------------- Array/Object literals & new
function jitArray() {'jit';return [1,2,1+2,"Hello","World"];}
check("array literal", jitArray, () => jitArray()=="1,2,3,Hello,World");
function jitObject() {'jit';return {a:42,b:10,12:5};}
check("object literal", jitObject, () => JSON.stringify(jitObject())=='{"a":42,"b":10,"12":5}');
function jitNewArray() {'jit';return new Array(1,2,3,4);}
check("new Array()", jitNewArray, () => jitNewArray()=="1,2,3,4");
function A() { this.foo=42; }
function jitNew() {'jit';return new A();}
check("new X()", jitNew, () => { var a=jitNew(); return a instanceof A && JSON.stringify(a)=='{"foo":42}'; });

// ---------------------------------------------------- Performance
// The JIT should be faster than the interpreter for a simple loop
function nojitLoop() {for (var i=0;i<2000;i++);}
function jitLoop() {'jit';for (var i=0;i<2000;i++);}
var t = getTime(); nojitLoop(); var tNoJit = getTime()-t;
t = getTime(); jitLoop(); var tJit = getTime()-t;
print("Loop: interpreted "+(tNoJit*1000).toFixed(1)+"ms, JIT "+(tJit*1000).toFixed(1)+"ms");
check("JIT faster than interpreter", jitLoop, () => tJit < tNoJit);

// ----------------------------------------------------
var _passed = _results.filter(r=>r).length;
print("JIT: "+_passed+"/"+_results.length+" checks passed");
print(_passed==_results.length ? "PASS" : "FAIL");
}

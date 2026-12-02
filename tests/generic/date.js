// Date
var _n=0,_f=0;
function check(name, ok) { // ok is a function returning true on success
  _n++;
  try { if (typeof ok=="function") ok=ok(); } catch (e) { print("THREW:", name, e); ok=false; }
  if (!ok) { _f++; print("FAILED:", name); }
}
function done() { print((_n-_f)+"/"+_n+" checks passed"); print(_f ? "FAIL" : "PASS"); }

{ // run as one block, once fully uploaded
E.setTimeZone(0);
var d = new Date("2025-01-15T13:45:30.123Z");
check("parse ISO", () => d.getTime()==1736948730123 && Date.parse("2025-01-15T13:45:30.123Z")==1736948730123);
check("getters", () => d.getFullYear()==2025 && d.getMonth()==0 && d.getDate()==15 && d.getDay()==3 &&
  d.getHours()==13 && d.getMinutes()==45 && d.getSeconds()==30 && d.getMilliseconds()==123);
check("UTC getters", () => d.getUTCFullYear()==2025 && d.getUTCMonth()==0 && d.getUTCDate()==15 && d.getUTCDay()==3 &&
  d.getUTCHours()==13 && d.getUTCMinutes()==45 && d.getUTCSeconds()==30 && d.getUTCMilliseconds()==123);
check("valueOf", () => d.valueOf()==d.getTime() && (d-0)==d.getTime());
check("toISOString/toJSON", () => d.toISOString()=="2025-01-15T13:45:30.123Z" && d.toJSON()==d.toISOString() && JSON.stringify({d:d})=='{"d":"2025-01-15T13:45:30.123Z"}');
check("toUTCString", () => d.toUTCString()=="Wed, 15 Jan 2025 13:45:30 GMT");
check("toString", () => typeof d.toString()=="string" && d.toString().indexOf("2025")>=0);
check("constructor parts", () => new Date(2025,0,15,13,45,30,123).getTime()==1736948730123 && new Date(0).getTime()==0);
check("setters", () => (function(){
  var x=new Date(0);
  x.setFullYear(2024); x.setMonth(1); x.setDate(29); x.setHours(23); x.setMinutes(59); x.setSeconds(58); x.setMilliseconds(5);
  return x.toISOString()=="2024-02-29T23:59:58.005Z"; })());
check("setTime", () => (function(){ var x=new Date(); x.setTime(1000); return x.getTime()==1000; })());
check("date rollover", () => (function(){ var x=new Date("2025-01-31T00:00:00Z"); x.setDate(32); return x.getMonth()==1 && x.getDate()==1; })());
check("Date.now", () => Math.abs(Date.now()-getTime()*1000)<1000);
check("timezone", () => (function(){
  E.setTimeZone(1);
  var r = d.getHours()==14 && d.getTimezoneOffset()==-60 && d.toLocalISOString()=="2025-01-15T14:45:30.123+0100";
  E.setTimeZone(0);
  return r; })());
check("DST", () => (function(){
  E.setDST(60,0,4,0,2,0,60,4,0,9,0,120); // UK
  var r = new Date("2025-07-01T12:00:00Z").getIsDST()===true && new Date("2025-01-01T12:00:00Z").getIsDST()===false &&
          new Date("2025-07-01T12:00:00Z").getHours()==13;
  E.setDST(0,0,0,0,0,0,0,0,0,0,0,0);
  return r; })());
done();
}

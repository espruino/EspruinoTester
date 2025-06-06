{
  var res = [];
  if (process.env.HWVERSION!="2.1") console.log("Needs hardware 2.1");
  res.push(D25.read() == true);  // IR off
  D27.set(); // FET on
  res.push(D25.read() == false);  // IR on
  D27.set(); // FET off
  setWatch(print, D25, {edge:"both",repeat:true,debounce:0});
  // just try sending something - hopefully it doesn't crash!
  Puck.IR([9.6,5,0.5,0.7,0.5,0.7,0.5,0.7,0.5,0.7,0.5,0.7,0.5,0.7,0.5,0.7,0.5,0.7,0.5,1.9,0.5,1.9,0.5,1.9,0.6,1.9,0.5,1.9,0.5,1.9,0.5,1.9,0.5,1.9,0.5,0.7,0.5,1.9,0.5,1.9,0.5,0.7,0.5,0.7,0.5,0.7,0.5,0.7,0.5,0.7,0.5,1.9,0.5,0.7,0.5,0.7,0.5,1.9,0.5,1.9,0.5,1.9,0.5,1.9,0.5,1.9,0.5]);
  console.log(res.every(a=>a) ? "PASS" : "FAIL");
}

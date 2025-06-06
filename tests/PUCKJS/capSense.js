{
  var res = [];
  var s = 0;
  for (var i=0;i<10;i++) s += Puck.capSense()/10;
  res.push((s>2000) && (s<5000));  
  console.log(res.every(a=>a) ? "PASS" : "FAIL");
}

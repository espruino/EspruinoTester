{
  var res = [];
  res.push(getPinMode(BTN)==="input_pulldown");
  res.push(BTN.read() === false);
  pinMode(BTN,"input_pullup");
  res.push(BTN.read() === true);
  pinMode(BTN,"input_pulldown");
  res.push(BTN.read() === false);
  var watchresults = [];
  setWatch(e => {
    watchresults.push(e.state);
  }, BTN, {repeat:true,debounce:0,edge:"both"})
  pinMode(BTN,"input_pullup");
  pinMode(BTN,"input_pulldown");
  pinMode(BTN,"input_pullup");
  pinMode(BTN,"input_pulldown");
  setTimeout(function() {
    res.push(watchresults == "true,false,true,false")
    //print(res);
    console.log(res.every(a=>a) ? "PASS" : "FAIL");
  }, 100);
}

// use capsense (connected D11/D12 with resistor) to check digitalPulse
{  
  var waveform = [];
  D12.reset();
  setWatch(e => {
    var d = e.time-(e.lastTime||e.time);
    waveform.push(Math.round(d*100)*10); // nearest 10ms
  },D11,{repeat:1,edge:0});
  digitalPulse(D12,1,[10,20,30,40,10,20,30,40,50]);
  setTimeout(function() {
    print(waveform);
    var res = [waveform == "0,10,20,30,40,10,20,30,40,50"];
    console.log(res.every(a=>a) ? "PASS" : "FAIL");
  },300);
}

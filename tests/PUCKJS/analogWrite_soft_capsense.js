{  
  var res = [];
  var waveform = [];
  D12.set();
  setWatch(e => {
    var d = e.time-(e.lastTime||e.time);
    waveform.push(Math.round(d*500)*2); // nearest 2ms
  },D11,{repeat:1,edge:0});
  analogWrite(D12,0.2,{freq:20,soft:true,forceSoft:true});
  setTimeout(function() {
    analogWrite(D12,0.4,{freq:20,soft:true,forceSoft:true}); // change duty - completes the cycle first
    waveform.shift(); // remove first item - we don't care about this
    print(waveform+"");    
    res.push(waveform == "40,10,40,10,40,10,40,10,40");
    waveform = [];
    setTimeout(function() {
      analogWrite(D12,0.5,{freq:50,soft:true,forceSoft:true}); // change freq
      waveform.shift();waveform.shift(); // remove first 2 items - we don't care about this
      print(waveform+"");      
      res.push(waveform == "20,30,20,30,20,30,20,30,20,30");
      waveform = [];
      setTimeout(function() {
        D12.reset();
        waveform.shift(); // remove first item - we don't care about this
        print(waveform+"");        
        res.push(waveform == "10,10,10,10,10,10");
        waveform = [];
        print(res);
        console.log(res.every(a=>a) ? "PASS" : "FAIL");
      }, 95);
    }, 300);
  },300);
}

{
  var res = [];
  NRF.nfcURL("https://espruino.com");
  res.push(global["\xff"].NfcData === "_\xAAz\7j\x7F\xC5\xF0 \3\xFF\xFF\xE1\x11|\x0F\3\x14\xC1\1\0\0\0\rU\4espruino.com\xFE");
  console.log(res.every(a=>a) ? "PASS" : "FAIL");
}

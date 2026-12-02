{
  var res = [];
  NRF.nfcURL("https://espruino.com");
  var d = global["\xff"].NfcData;
  // Bytes 1..8 are the tag's UID, which is derived from the chip's unique ID - so don't compare them
  res.push(d[0] === "_"); // Nordic manufacturer ID
  res.push(d.length === 39);
  res.push(d.substr(9) === "\3\xFF\xFF\xE1\x11|\x0F\3\x14\xC1\1\0\0\0\rU\4espruino.com\xFE");
  console.log(res.every(a=>a) ? "PASS" : "FAIL");
}

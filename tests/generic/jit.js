
function fib(n) { "jit"
  let n1 = 0, n2 = 1;
  for (let i = 1; i <= n; i++) {
    console.log(n1);
    var next = n1 + n2;
    n1 = n2;
    n2 = next;
  }
  return n1;
}


if (fib(10)==55) console.log("PASS");
else console.log("FAIL");

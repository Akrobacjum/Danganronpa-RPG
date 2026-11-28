// T2-12: the ROLL-26 test's source hold, /meansWrite\(actor, [^]*trustedWrite\(actor/, on a body whose write stands OUTSIDE meansWrite.
const re = /meansWrite\(actor, [^]*trustedWrite\(actor/;
const outside = "async function f(actor){ await meansWrite(actor, () => null); await trustedWrite(actor, { x: 1 }, { reason: 'spend' }); }";
console.log("write outside meansWrite matches:", re.test(outside.replace(/\s+/g, " ")));

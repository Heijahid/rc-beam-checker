const assert = require('assert'); const RC = require('../rc.js');
const near = (a, b, t = 1e-3) => assert.ok(Math.abs(a - b) <= t * Math.abs(b), a + ' vs ' + b);
// beta1
assert.strictEqual(RC.beta1(25), 0.85); near(RC.beta1(35), 0.80); near(RC.beta1(56), 0.65); assert.strictEqual(RC.beta1(80), 0.65);
// Hand calc: b=300 d=450 fc=25 fy=420 As=1500
let r = RC.check({ b: 300, d: 450, fc: 25, fy: 420, As: 1500 });
near(r.a, 630000 / 6375); near(r.c, 98.8235 / 0.85); near(r.Mn, 630000 * (450 - 98.8235 / 2) / 1e6); near(r.Mn, 252.37, 2e-4);
near(r.et, 0.003 * (450 - 116.2630) / 116.2630, 1e-3); assert.strictEqual(r.phi, 0.9); near(r.phiMn, 227.13, 3e-4); assert.ok(r.tensionControlled && r.okMin);
// As,min: max(0.25*5/420, 1.4/420)=0.003333 -> *300*450
near(r.AsMin, 1.4 / 420 * 300 * 450);
// phi transition: heavy steel gives phi < 0.9
r = RC.check({ b: 300, d: 450, fc: 25, fy: 420, As: 4000 }); assert.ok(r.phi < 0.9 && r.phi >= 0.65);
near(RC.phiFor(0.00355, 420), 0.65 + 0.25 * (0.00355 - 0.0021) / (0.005 - 0.0021));
// Design: capacity at designed As equals Mu; closed form agrees when tension-controlled
let d = RC.design({ Mu: 200, b: 300, d: 450, fc: 25, fy: 420 });
near(d.result.phiMn, 200, 1e-4);
const Rn = 200e6 / (0.9 * 300 * 450 ** 2), asClosed = 0.85 * 25 * 300 * 450 / 420 * (1 - Math.sqrt(1 - 2 * Rn / (0.85 * 25)));
near(d.AsReq, asClosed, 1e-4);
// light moment -> As,min governs
d = RC.design({ Mu: 10, b: 300, d: 450, fc: 25, fy: 420 }); assert.ok(d.governedByMin); near(d.As, d.AsMin);
// too large moment
assert.throws(() => RC.design({ Mu: 2000, b: 200, d: 300, fc: 20, fy: 420 }), /too small/);
// Shear hand calc: Vc = 0.17*5*300*450 = 114.75 kN
let s = RC.shear({ Vu: 150, b: 300, d: 450, fc: 25, fyt: 420, dia: 10 });
near(s.Vc, 114.75); near(s.Vs, 150 / 0.75 - 114.75); near(s.reqAvs, (200 - 114.75) * 1000 / (420 * 450)); near(s.minAvs, Math.max(0.062 * 5 * 300 / 420, 0.35 * 300 / 420));
assert.strictEqual(s.spacing % 5, 0); assert.ok(s.spacing <= 225);
assert.ok(RC.shear({ Vu: 30, b: 300, d: 450, fc: 25, fyt: 420 }).noStirrupNeeded);
assert.ok(RC.shear({ Vu: 700, b: 300, d: 450, fc: 25, fyt: 420 }).enlargeSection);
// bars
const bs = RC.bars(1299, 300, 40, 10); assert.ok(bs.find(x => x.db === 20).provided >= 1299);
assert.throws(() => RC.check({ b: 0, d: 450, fc: 25, fy: 420, As: 1 }));
console.log('all rc tests passed');

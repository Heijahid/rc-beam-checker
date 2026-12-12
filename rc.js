/* Singly reinforced rectangular RC beam, ACI 318-style strength design (SI: mm, N, MPa).
   Educational. Verify against the Code edition you are required to use (e.g. BNBC 2020 Part 6 / ACI 318). */
(function (root) {
  const ES = 200000, ECU = 0.003;
  const beta1 = fc => fc <= 28 ? 0.85 : Math.max(0.65, 0.85 - 0.05 * (fc - 28) / 7);
  const phiFor = (et, fy) => { const ey = fy / ES; if (et >= 0.005) return 0.9; if (et <= ey) return 0.65; return 0.65 + 0.25 * (et - ey) / (0.005 - ey); };
  const asMin = (b, d, fc, fy) => Math.max(0.25 * Math.sqrt(fc) / fy, 1.4 / fy) * b * d;
  function check(o) {
    const { b, d, fc, fy, As } = o; if (!(b > 0 && d > 0 && fc > 0 && fy > 0 && As > 0)) throw new Error('All inputs must be positive');
    const a = As * fy / (0.85 * fc * b), c = a / beta1(fc), et = ECU * (d - c) / c, phi = phiFor(et, fy);
    if (a > d) throw new Error('Too much steel: compression block deeper than d');
    const Mn = As * fy * (d - a / 2) / 1e6;
    return { a, c, et, phi, Mn, phiMn: phi * Mn, AsMin: asMin(b, d, fc, fy), okMin: As >= asMin(b, d, fc, fy), tensionControlled: et >= 0.005, underMinStrain: et < fy / ES };
  }
  function design(o) {
    const { Mu, b, d, fc, fy } = o; if (!(Mu > 0 && b > 0 && d > 0 && fc > 0 && fy > 0)) throw new Error('All inputs must be positive');
    const cmax = ECU * d / (ECU + fy / ES), hi = 0.85 * fc * b * beta1(fc) * cmax / fy; // As at ey (limit of useful range)
    if (check({ b, d, fc, fy, As: hi }).phiMn < Mu) throw new Error('Section too small for singly reinforced design: increase b or d (or use compression steel)');
    let lo = 1e-6, up = hi; for (let i = 0; i < 80; i++) { const mid = (lo + up) / 2; if (check({ b, d, fc, fy, As: mid }).phiMn < Mu) lo = mid; else up = mid; }
    let As = up; const mn = asMin(b, d, fc, fy), governedByMin = As < mn; if (governedByMin) As = mn;
    return { AsReq: up, AsMin: mn, As, governedByMin, result: check({ b, d, fc, fy, As }) };
  }
  function shear(o) {
    const { Vu, b, d, fc, fyt, lambda = 1, dia = 10, legs = 2 } = o; if (!(Vu >= 0 && b > 0 && d > 0 && fc > 0 && fyt > 0)) throw new Error('Check shear inputs');
    const phi = 0.75, sq = Math.sqrt(fc), Vc = 0.17 * lambda * sq * b * d / 1000, VuN = Vu, Vsmax = 0.66 * sq * b * d / 1000;
    const Av = legs * Math.PI / 4 * dia * dia, minAvs = Math.max(0.062 * sq * b / fyt, 0.35 * b / fyt);
    const Vs = Math.max(0, VuN / phi - Vc), enlarge = Vs > Vsmax;
    const noStirrup = VuN <= phi * Vc / 2, req = Vs * 1000 / (fyt * d);
    const smax = Vs <= 0.33 * sq * b * d / 1000 ? Math.min(d / 2, 600) : Math.min(d / 4, 300);
    let s = Math.min(Av / Math.max(req, minAvs), smax); s = Math.floor(s / 5) * 5;
    return { phi, Vc, phiVc: phi * Vc, Vs, Vsmax, noStirrupNeeded: noStirrup, enlargeSection: enlarge, reqAvs: req, minAvs, sMax: smax, spacing: s, Av };
  }
  function bars(As, b, cover, stirrupDia) {
    const out = []; for (const db of [12, 16, 20, 22, 25, 28, 32]) { const a1 = Math.PI / 4 * db * db, n = Math.max(2, Math.ceil(As / a1));
      const clear = Math.max(25, db), need = n * db + (n - 1) * clear + 2 * (cover + stirrupDia);
      out.push({ db, n, provided: n * a1, fitsOneLayer: need <= b, widthNeeded: Math.ceil(need) }); } return out;
  }
  const api = { beta1, phiFor, asMin, check, design, shear, bars }; if (typeof module !== 'undefined') module.exports = api; else root.RC = api;
})(typeof window !== 'undefined' ? window : globalThis);

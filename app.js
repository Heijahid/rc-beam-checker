(function () {
  const $ = id => document.getElementById(id), v = id => parseFloat($(id).value);
  const f = (x, d = 1) => x.toFixed(d), html = h => { $('result').innerHTML = h; };
  const row = (k, val) => `<tr><td>${k}</td><td>${val}</td></tr>`;
  const sec = () => ({ b: v('b'), d: v('d'), fc: v('fc'), fy: v('fy') });
  const flag = (ok, t) => `<span style="color:${ok ? '#1b7f3b' : '#b00020'};font-weight:600">${ok ? '✔' : '✘'} ${t}</span>`;
  function flex(r) {
    return row('a (mm)', f(r.a)) + row('c (mm)', f(r.c)) + row('εt', r.et.toFixed(5)) + row('φ', f(r.phi, 3)) + row('Mn (kN·m)', f(r.Mn)) + row('φMn (kN·m)', '<b>' + f(r.phiMn) + '</b>') +
      row('As,min (mm²)', f(r.AsMin, 0)) + row('Checks', flag(r.okMin, 'As ≥ As,min') + '<br>' + flag(r.tensionControlled, 'tension-controlled (εt ≥ 0.005)'));
  }
  function barTable(As) {
    const b = v('b'), cov = v('cov'), sd = v('sd'); const rows = RC.bars(As, b, cov, sd).map(x => `<tr><td>${x.n} – Ø${x.db}</td><td>${f(x.provided, 0)}</td><td>${x.fitsOneLayer ? 'one layer OK' : 'needs ≥ ' + x.widthNeeded + ' mm width / 2 layers'}</td></tr>`).join('');
    return `<h3>Bar options (clear spacing ≥ max(25 mm, bar dia))</h3><table><thead><tr><th>Bars</th><th>As prov. (mm²)</th><th>Fit in b = ${b}</th></tr></thead><tbody>${rows}</tbody></table>`;
  }
  const guard = fn => { $('err').textContent = ''; try { fn(); } catch (e) { $('err').textContent = e.message; } };
  $('bC').onclick = () => guard(() => { const r = RC.check({ ...sec(), As: v('As') }), Mu = v('Mu');
    html(`<h3>Capacity check</h3><table>${flex(r)}${isFinite(Mu) ? row('Demand Mu (kN·m)', f(Mu)) + row('Result', flag(r.phiMn >= Mu, r.phiMn >= Mu ? 'φMn ≥ Mu (OK), ratio ' + f(Mu / r.phiMn, 2) : 'φMn < Mu (NOT OK)')) : ''}</table>`); });
  $('bD').onclick = () => guard(() => { const o = RC.design({ ...sec(), Mu: v('Mu') }), r = o.result;
    html(`<h3>Required steel for Mu = ${f(v('Mu'))} kN·m</h3><table>${row('As required (mm²)', f(o.AsReq, 0))}${row('As,min (mm²)', f(o.AsMin, 0))}${row('Use As (mm²)', '<b>' + f(o.As, 0) + '</b>' + (o.governedByMin ? ' (As,min governs)' : ''))}${flex(r)}</table>${barTable(o.As)}`); $('As').value = Math.ceil(o.As); });
  $('bS').onclick = () => guard(() => { const s = RC.shear({ Vu: v('Vu'), b: v('b'), d: v('d'), fc: v('fc'), fyt: v('fyt'), dia: +$('sd').value });
    html(`<h3>Shear (2-legged stirrups Ø${$('sd').value})</h3><table>${row('φVc (kN)', f(s.phiVc))}${row('Vs required (kN)', f(s.Vs))}${row('Vs max = 0.66√f′c·b·d (kN)', f(s.Vsmax))}${row('Av/s required (mm²/mm)', s.reqAvs.toFixed(3))}${row('Av/s minimum (mm²/mm)', s.minAvs.toFixed(3))}${row('Max spacing (mm)', f(s.sMax, 0))}
    ${s.enlargeSection ? row('Result', flag(false, 'Section too small for this shear: increase b or d')) : row('Suggested stirrups', '<b>Ø' + $('sd').value + ' @ ' + s.spacing + ' mm c/c</b>' + (s.noStirrupNeeded ? '<br>Vu ≤ φVc/2: stirrups not required by strength, but provide minimum per your Code' : ''))}</table>`); });
})();

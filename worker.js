// worker.js - realiza cálculos pesados en segundo plano
self.addEventListener('message', (e) => {
  const msg = e.data;
  if (msg?.cmd !== 'run' || !msg?.p) return;
  const p = msg.p;

  try {
    // Definiciones matemáticas
    function Qcool(T, p) { return p.kAC * (T - p.Tset); }

    // UTIL interpolation for U(t) series (p.U_series expected as [{tmin, util},...])
    function getUtilAtTime(tSeconds, p) {
      if (!p.U_series?.length) return p.cpu; // fallback to constant
      const tmin = tSeconds / 60;
      const s = p.U_series;
      if (tmin <= s[0].tmin) return s[0].util;
      if (tmin >= s[s.length-1].tmin) return s[s.length-1].util;
      // find interval
      for (let i=0;i<s.length-1;i++){
        const a = s[i], b = s[i+1];
        if (tmin >= a.tmin && tmin <= b.tmin) {
          const frac = (tmin - a.tmin) / (b.tmin - a.tmin);
          return a.util + frac * (b.util - a.util);
        }
      }
      return p.cpu;
    }

    // Qgen now depends on time via U(t)
    function QgenAt(tSeconds, p) { const u = getUtilAtTime(tSeconds, p); return p.N * p.P * u; }

    // COP model: supports simple (base+slope*(T-18)) or table interpolation p.copModel={type:'simple'|'table', base, slope, table:[{T,COP}]}
    function getCOPvalue(Tset, p) {
      if (!p.copModel) return Math.max(1.5, 3 + (Tset - 18) * 0.15);
      const m = p.copModel;
      if (m.type === 'simple') return Math.max(1, m.base + (Tset - 18) * m.slope);
      if (m.type === 'table' && Array.isArray(m.table) && m.table.length) {
        const tbl = m.table.slice().sort((a,b)=>a.T-b.T);
        if (Tset <= tbl[0].T) return tbl[0].COP;
        if (Tset >= tbl[tbl.length-1].T) return tbl[tbl.length-1].COP;
        for (let i=0;i<tbl.length-1;i++){
          const a = tbl[i], b = tbl[i+1];
          if (Tset >= a.T && Tset <= b.T) {
            const frac = (Tset - a.T) / (b.T - a.T);
            return a.COP + frac * (b.COP - a.COP);
          }
        }
      }
      return Math.max(1, 3 + (Tset - 18) * 0.15);
    }

    function fT_static(T, p, utilAverage) { return (p.N * p.P * utilAverage) - Qcool(T, p); }
    function dTdt(T, tSeconds, p) { return (QgenAt(tSeconds, p) - Qcool(T, p)) / p.mc; }

    // BisecciÃ³n
    function calcBiseccion(p) {
      // For bisection (static root) use average utilization if series provided
      const utilAvg = p.U_series?.length ? (p.U_series.reduce((s,x)=>s+x.util,0)/p.U_series.length) : p.cpu;
      let a = p.Tset, b = p.Tamb + 30;
      if (fT_static(a, p, utilAvg) * fT_static(b, p, utilAvg) > 0) {
        b = 100;
        if (fT_static(a, p, utilAvg) * fT_static(b, p, utilAvg) > 0) return null;
      }
      const rows = [];
      let Tm_prev = null;
      let Tm = 0;
      for (let i = 1; i <= 100; i++) {
        Tm = (a + b) / 2;
        const fa = fT_static(a, p, utilAvg), fTm = fT_static(Tm, p, utilAvg);
        const err = Tm_prev === null ? null : Math.abs((Tm - Tm_prev) / Tm) * 100;
        rows.push({ i, a, b, Tm, fa, fTm, err });
        if (err !== null && err < p.tol) break;
        if (fa * fTm < 0) b = Tm; else a = Tm;
        Tm_prev = Tm;
      }
      return { Teq: Tm, rows };
    }

    // EDO
    function calcEDO(p) {
      const steps = Math.ceil(p.dur * 3600 / p.dt);
      const h = p.dt;
      const rk4 = [p.T0], euler = [p.T0], times = [0];
      let Trk = p.T0, Te = p.T0;
      for (let i = 0; i < steps; i++) {
        const t = i * h;
        const k1 = dTdt(Trk, t, p);
        const k2 = dTdt(Trk + h / 2 * k1, t + h / 2, p);
        const k3 = dTdt(Trk + h / 2 * k2, t + h / 2, p);
        const k4 = dTdt(Trk + h * k3, t + h, p);
        Trk = Trk + (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
        Te = Te + h * dTdt(Te, t, p);
        rk4.push(Trk); euler.push(Te);
        times.push((i + 1) * h);
      }
      return { rk4, euler, times };
    }

    // Integración
    function calcIntegracion(p, edoResult) {
      const T = edoResult.rk4;
      const h = p.dt;
      const Q = T.map(t => Qcool(t, p));
      let trap = 0;
      for (let i = 0; i < Q.length - 1; i++) trap += (h / 2) * (Q[i] + Q[i + 1]);
      let n = Q.length - 1;
      if (n % 2 !== 0) n -= 1;
      let simp = Q[0] + Q[n];
      for (let i = 1; i < n; i++) simp += (i % 2 === 0 ? 2 : 4) * Q[i];
      simp *= h / 3;
      return { trap, simp, Q };
    }

    // Diferenciación
    function calcDiferenciacion(p, edoResult) {
      const T = edoResult.rk4;
      const h = p.dt / 60; // minutos
      const deriv = [];
      for (let i = 0; i < T.length; i++) {
        let d, method;
        if (i === 0) { d = (T[1] - T[0]) / h; method = 'Progresiva'; }
        else if (i === T.length - 1) { d = (T[i] - T[i - 1]) / h; method = 'Regresiva'; }
        else { d = (T[i + 1] - T[i - 1]) / (2 * h); method = 'Centrada'; }
        deriv.push({ t: (edoResult.times[i] / 60).toFixed(1), T: T[i], d, method });
      }
      return deriv;
    }

    // Costos
    function calcCostos(p, integResult, edoResult) {
      let tTotal = edoResult.times?.length ? edoResult.times[edoResult.times.length - 1] : 0;
      if (!tTotal || tTotal <= 0) tTotal = p.dur * 3600;
      const P_cool_avg_W = tTotal > 0 ? (integResult.trap / tTotal) : 0;
      const cop_actual = getCOPvalue(p.Tset, p);
      const P_ac_elec_W = P_cool_avg_W / cop_actual;
      const E_ac_24h = (P_ac_elec_W * 24) / 1000;
      const P_serv_W = p.N * p.P * p.cpu;
      const E_serv_24h = (P_serv_W * 24) / 1000;
      const c_ac = E_ac_24h * p.tarifa;
      const c_serv = E_serv_24h * p.tarifa;
      const c_total = c_ac + c_serv;
      const escenarios = [
        { nombre: 'Excesivo', tset: 18 },
        { nombre: 'Óptimo', tset: 22 },
        { nombre: 'Mínimo', tset: 27 }
      ].map(esc => {
        const cop = getCOPvalue(esc.tset, p);
        const e_ac = E_serv_24h / cop;
        const cost_ac = e_ac * p.tarifa;
        return { ...esc, cop: cop, e_ac: e_ac, cost_ac: cost_ac, cost_total: cost_ac + c_serv };
      });
      return { E_ac_24h, E_serv_24h, c_ac, c_serv, c_total, cop_actual, escenarios };
    }

    // Ejecutar pipeline
    const bisec = calcBiseccion(p);
    const edo = calcEDO(p);
    const integ = calcIntegracion(p, edo);
    const deriv = calcDiferenciacion(p, edo);
    const costRes = calcCostos(p, integ, edo);

    self.postMessage({ type: 'result', bisec, edo, integ, deriv, costRes });
  } catch (err) {
    self.postMessage({ type: 'error', message: err.message || String(err) });
  }
});

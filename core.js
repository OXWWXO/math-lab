'use strict';

const MathLab = (() => {
  const curves = [
    { name: 'x²', f: x => x*x, df: x => 2*x, rule: '2x', step: '2x₀ + h' },
    { name: 'x³', f: x => x*x*x, df: x => 3*x*x, rule: '3x²', step: '3x₀² + 3x₀h + h²' },
    { name: 'sin x', f: Math.sin, df: Math.cos, rule: 'cos x', step: '2 cos(x₀ + h/2) sin(h/2) / h' }
  ];

  function derivative({curve, x, h}) {
    const {f, df} = curves[curve];
    const y = f(x), b = x+h, z = f(b);
    return { x, y, b, z, rise: z-y, secant: h === 0 ? null : (z-y)/h, tangent: df(x) };
  }

  function determinant({a, b, c, d}) {
    const det = Math.round((a*d-b*c)*1e8)/1e8;
    return {det, area: Math.abs(det), direction: det > 0 ? '逆时针' : det < 0 ? '顺时针' : '共线'};
  }

  // 每种产品的数量是 100 的倍数，所以整数百分率对应整数件。
  function bayes({prior, hit, falseAlarm}) {
    const faulty = 10*prior, good = 1000-faulty;
    const tp = faulty*hit/100, fp = good*falseAlarm/100;
    const flagged = tp+fp;
    return {faulty, good, tp, fp, flagged, missed: faulty-tp, clear: good-fp,
      posterior: flagged ? tp/flagged : null};
  }

  return {curves, derivative, determinant, bayes};
})();
if (typeof module !== 'undefined') module.exports = MathLab;

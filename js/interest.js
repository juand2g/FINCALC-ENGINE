/**
 * FinCalc Engine — Módulo de Interés Simple y Compuesto
 * Despejes de VP, VF, i y n.
 * Implementación: Paso 3
 */

window.FinCalc = window.FinCalc || {};

window.FinCalc.Interest = {
  /**
   * Calcula interés simple. Despeja la variable indicada.
   * Fórmula base: VF = VP × (1 + i × n)
   *
   * @param {Object} params
   * @param {string} params.solveFor - 'vp' | 'vf' | 'rate' | 'periods'
   * @param {number} [params.vp] - Valor presente
   * @param {number} [params.vf] - Valor futuro
   * @param {number} [params.rate] - Tasa por período (decimal, ej: 0.10)
   * @param {number} [params.periods] - Número de períodos
   * @param {number} [params.base] - 365 (racional) o 360 (comercial), solo informativo
   * @returns {number} Valor calculado
   */
  simple(params) {
    const { solveFor, vp, vf, rate, periods } = params;

    switch (solveFor) {
      case 'vf':
        // VF = VP × (1 + i × n)
        return vp * (1 + rate * periods);

      case 'vp':
        // VP = VF / (1 + i × n)
        return vf / (1 + rate * periods);

      case 'rate':
        // i = (VF / VP - 1) / n
        if (periods === 0) return null;
        return (vf / vp - 1) / periods;

      case 'periods':
        // n = (VF / VP - 1) / i
        if (rate === 0) return null;
        return (vf / vp - 1) / rate;

      default:
        return null;
    }
  },

  /**
   * Calcula interés compuesto. Despeja la variable indicada.
   * Fórmula base: VF = VP × (1 + i)^n
   *
   * @param {Object} params
   * @param {string} params.solveFor - 'vp' | 'vf' | 'rate' | 'periods'
   * @param {number} [params.vp] - Valor presente
   * @param {number} [params.vf] - Valor futuro
   * @param {number} [params.rate] - Tasa por período (decimal)
   * @param {number} [params.periods] - Número de períodos
   * @returns {number} Valor calculado
   */
  compound(params) {
    const { solveFor, vp, vf, rate, periods } = params;

    switch (solveFor) {
      case 'vf':
        // VF = VP × (1 + i)^n
        return vp * Math.pow(1 + rate, periods);

      case 'vp':
        // VP = VF / (1 + i)^n
        return vf / Math.pow(1 + rate, periods);

      case 'rate':
        // i = (VF / VP)^(1/n) - 1
        if (periods === 0 || vp === 0) return null;
        return Math.pow(vf / vp, 1 / periods) - 1;

      case 'periods':
        // n = ln(VF / VP) / ln(1 + i)
        if (rate <= 0 || vp === 0) return null;
        return Math.log(vf / vp) / Math.log(1 + rate);

      default:
        return null;
    }
  },
};

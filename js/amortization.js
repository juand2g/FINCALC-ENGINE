/**
 * FinCalc Engine — Módulo de Amortización
 * Anualidades vencidas/anticipadas y tablas de amortización.
 * Implementación: Paso 4
 */

window.FinCalc = window.FinCalc || {};

window.FinCalc.Amortization = {
  /**
   * Calcula el valor de una cuota (anualidad).
   *
   * Vencida:    A = PV × [i(1+i)^n] / [(1+i)^n - 1]
   * Anticipada: A = PV × [i(1+i)^n] / [(1+i)^n - 1] / (1+i)
   *
   * @param {number} pv - Valor presente (monto del préstamo)
   * @param {number} rate - Tasa periódica (decimal, ej: 0.01 para 1%)
   * @param {number} periods - Número de cuotas
   * @param {string} type - 'due' (vencida) o 'anticipated' (anticipada)
   * @returns {number} Valor de la cuota
   */
  calculateInstallment(pv, rate, periods, type) {
    if (rate === 0) {
      // Sin interés: cuota = monto / períodos
      return pv / periods;
    }

    const factor = Math.pow(1 + rate, periods);
    // Anualidad vencida (ordinaria)
    let installment = pv * (rate * factor) / (factor - 1);

    if (type === 'anticipated') {
      // Anticipada: se divide por (1+i) porque la primera cuota es al inicio
      installment = installment / (1 + rate);
    }

    return installment;
  },

  /**
   * Genera la tabla de amortización completa.
   * Cada fila: período, saldo inicial, interés, abono a capital, cuota, saldo final.
   * La última cuota se ajusta para que el saldo final sea exactamente $0.
   *
   * @param {number} pv - Valor presente (monto del préstamo)
   * @param {number} rate - Tasa periódica (decimal)
   * @param {number} periods - Número de cuotas
   * @param {string} type - 'due' (vencida) o 'anticipated' (anticipada)
   * @returns {Array<Object>} Tabla de amortización
   */
  generateTable(pv, rate, periods, type) {
    const installment = this.calculateInstallment(pv, rate, periods, type);
    if (!installment || isNaN(installment)) return [];

    const table = [];
    let balance = pv;

    for (let p = 1; p <= periods; p++) {
      const initialBalance = balance;
      const interest = this._round(balance * rate);

      let principalPayment;
      let currentInstallment;

      if (p === periods) {
        // Última cuota: ajustar para cerrar saldo a 0
        principalPayment = this._round(initialBalance);
        currentInstallment = this._round(principalPayment + interest);
      } else {
        currentInstallment = this._round(installment);
        principalPayment = this._round(currentInstallment - interest);
      }

      balance = this._round(initialBalance - principalPayment);

      table.push({
        period: p,
        initialBalance: this._round(initialBalance),
        interest: interest,
        principalPayment: principalPayment,
        installment: currentInstallment,
        finalBalance: Math.max(0, balance), // evitar -0.00
      });
    }

    return table;
  },

  /**
   * Redondea a 2 decimales (precisión monetaria).
   * @param {number} value
   * @returns {number}
   */
  _round(value) {
    return Math.round(value * 100) / 100;
  },
};

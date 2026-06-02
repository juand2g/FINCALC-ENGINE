/**
 * FinCalc Engine — Módulo de Seguro de Vida
 * Cálculo aproximado de prima de seguro sobre saldo.
 */

window.FinCalc = window.FinCalc || {};

window.FinCalc.Insurance = {
  /**
   * Tasas anuales aproximadas de seguro de vida por rango de edad y género.
   * Valores representativos del mercado colombiano (por mil sobre saldo).
   * Se expresan como tasa mensual por cada $1.000.000 de saldo.
   */
  RATES_PER_MILLION: {
    // [edadMin, edadMax, tasaMensualMasculino, tasaMensualFemenino]
    ranges: [
      { min: 18, max: 25, M: 450,  F: 350  },
      { min: 26, max: 30, M: 520,  F: 400  },
      { min: 31, max: 35, M: 620,  F: 480  },
      { min: 36, max: 40, M: 780,  F: 600  },
      { min: 41, max: 45, M: 1000, F: 780  },
      { min: 46, max: 50, M: 1350, F: 1050 },
      { min: 51, max: 55, M: 1850, F: 1400 },
      { min: 56, max: 60, M: 2600, F: 1950 },
      { min: 61, max: 65, M: 3800, F: 2800 },
      { min: 66, max: 70, M: 5500, F: 4000 },
      { min: 71, max: 99, M: 8000, F: 6000 },
    ],
  },

  /**
   * Calcula la edad en años a partir de una fecha de nacimiento.
   * @param {string} birthdate - Fecha en formato YYYY-MM-DD
   * @returns {number} Edad en años
   */
  calculateAge(birthdate) {
    const today = new Date();
    const birth = new Date(birthdate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  },

  /**
   * Obtiene la tasa mensual de seguro por millón según edad y género.
   * @param {number} age - Edad del solicitante
   * @param {string} gender - 'M' o 'F'
   * @returns {number} Tasa mensual por cada $1.000.000 de saldo
   */
  getMonthlyRatePerMillion(age, gender) {
    const ranges = this.RATES_PER_MILLION.ranges;
    for (const range of ranges) {
      if (age >= range.min && age <= range.max) {
        return gender === 'M' ? range.M : range.F;
      }
    }
    // Fuera de rango: usar la más alta
    return gender === 'M' ? 8000 : 6000;
  },

  /**
   * Calcula el seguro mensual sobre un saldo dado.
   * @param {number} balance - Saldo sobre el que se calcula el seguro
   * @param {number} age - Edad del solicitante
   * @param {string} gender - 'M' o 'F'
   * @returns {number} Prima mensual del seguro
   */
  calculateMonthlyPremium(balance, age, gender) {
    const ratePerMillion = this.getMonthlyRatePerMillion(age, gender);
    // Tasa mensual = ratePerMillion / 1.000.000
    return (balance / 1000000) * ratePerMillion;
  },

  /**
   * Genera la columna de seguro para toda la tabla de amortización.
   * @param {Array} amortTable - Tabla de amortización generada por Amortization.generateTable()
   * @param {number} age - Edad del solicitante
   * @param {string} gender - 'M' o 'F'
   * @returns {Array<number>} Array de primas mensuales por período
   */
  generateInsuranceColumn(amortTable, age, gender) {
    return amortTable.map(row => {
      return Math.round(this.calculateMonthlyPremium(row.initialBalance, age, gender));
    });
  },
};

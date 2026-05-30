/**
 * FinCalc Engine — Módulo de Tasas
 * Conversiones entre tasas efectivas, nominales y periódicas.
 * Implementación: Paso 2
 */

window.FinCalc = window.FinCalc || {};

window.FinCalc.Rates = {
  /**
   * Períodos por año para cada tipo de tasa periódica.
   */
  PERIODS_PER_YEAR: {
    monthly: 12,
    bimonthly: 6,
    quarterly: 4,
    semiannual: 2,
    annual: 1,
  },

  /**
   * Metadata de cada tipo de tasa.
   * periodicity: null para EA y nominales (se necesita capitalización aparte)
   * isAnticipated: true para tasas anticipadas
   */
  RATE_TYPES: {
    EA:  { label: 'Efectiva Anual',          periodicity: null, isNominal: false, isAnticipated: false },
    MV:  { label: 'Mes Vencido',             periodicity: 12,   isNominal: false, isAnticipated: false },
    MA:  { label: 'Mes Anticipado',          periodicity: 12,   isNominal: false, isAnticipated: true  },
    BV:  { label: 'Bimestre Vencido',        periodicity: 6,    isNominal: false, isAnticipated: false },
    BA:  { label: 'Bimestre Anticipado',     periodicity: 6,    isNominal: false, isAnticipated: true  },
    TV:  { label: 'Trimestre Vencido',       periodicity: 4,    isNominal: false, isAnticipated: false },
    TA:  { label: 'Trimestre Anticipado',    periodicity: 4,    isNominal: false, isAnticipated: true  },
    SV:  { label: 'Semestre Vencido',        periodicity: 2,    isNominal: false, isAnticipated: false },
    SA:  { label: 'Semestre Anticipado',     periodicity: 2,    isNominal: false, isAnticipated: true  },
    NM:  { label: 'Nominal Mensual',         periodicity: 12,   isNominal: true,  isAnticipated: false },
    NB:  { label: 'Nominal Bimestral',       periodicity: 6,    isNominal: true,  isAnticipated: false },
    NT:  { label: 'Nominal Trimestral',      periodicity: 4,    isNominal: true,  isAnticipated: false },
    NS:  { label: 'Nominal Semestral',       periodicity: 2,    isNominal: true,  isAnticipated: false },
  },

  /**
   * Convierte una tasa de un tipo a otro.
   * @param {number} value - Valor de la tasa como porcentaje (ej: 10 para 10%)
   * @param {string} fromType - Tipo de tasa origen (clave de RATE_TYPES)
   * @param {string} toType - Tipo de tasa destino
   * @returns {number} Tasa convertida como porcentaje
   */
  convert(value, fromType, toType) {
    if (fromType === toType) return value;

    const rateDecimal = value / 100;

    // Paso 1: Convertir a EA (pivote)
    const ea = this.toEA(rateDecimal, fromType);

    // Paso 2: Convertir de EA al tipo destino
    const result = this.fromEA(ea, toType);

    // Devolver como porcentaje
    return result * 100;
  },

  /**
   * Convierte cualquier tasa a Efectiva Anual (EA).
   * @param {number} rate - Tasa como decimal (ej: 0.10 para 10%)
   * @param {string} type - Tipo de tasa origen
   * @returns {number} EA como decimal
   */
  toEA(rate, type) {
    if (type === 'EA') return rate;

    const meta = this.RATE_TYPES[type];
    if (!meta) return null;

    const m = meta.periodicity; // períodos por año

    if (meta.isNominal) {
      // Nominal → Periódica vencida → EA
      // i_p = j / m   →   EA = (1 + i_p)^m - 1
      const ip = rate / m;
      return Math.pow(1 + ip, m) - 1;
    }

    if (meta.isAnticipated) {
      // Anticipada → Vencida → EA
      // i_v = i_a / (1 - i_a)   →   EA = (1 + i_v)^m - 1
      const iv = this.anticipatedToDue(rate);
      return Math.pow(1 + iv, m) - 1;
    }

    // Periódica vencida → EA
    // EA = (1 + i_p)^m - 1
    return Math.pow(1 + rate, m) - 1;
  },

  /**
   * Convierte EA a cualquier otro tipo de tasa.
   * @param {number} ea - Tasa EA como decimal
   * @param {string} type - Tipo de tasa destino
   * @returns {number} Tasa convertida como decimal
   */
  fromEA(ea, type) {
    if (type === 'EA') return ea;

    const meta = this.RATE_TYPES[type];
    if (!meta) return null;

    const m = meta.periodicity;

    // Primero obtenemos la periódica vencida equivalente
    // i_p = (1 + EA)^(1/m) - 1
    const ip = Math.pow(1 + ea, 1 / m) - 1;

    if (meta.isNominal) {
      // Nominal = i_p × m
      return ip * m;
    }

    if (meta.isAnticipated) {
      // Vencida → Anticipada
      // i_a = i_v / (1 + i_v)
      return this.dueToAnticipated(ip);
    }

    // Periódica vencida directamente
    return ip;
  },

  /**
   * Convierte tasa anticipada a vencida.
   * Fórmula: i_v = i_a / (1 - i_a)
   * @param {number} ia - Tasa anticipada como decimal
   * @returns {number} Tasa vencida como decimal
   */
  anticipatedToDue(ia) {
    if (ia >= 1) return null; // tasa anticipada no puede ser >= 100%
    return ia / (1 - ia);
  },

  /**
   * Convierte tasa vencida a anticipada.
   * Fórmula: i_a = i_v / (1 + i_v)
   * @param {number} iv - Tasa vencida como decimal
   * @returns {number} Tasa anticipada como decimal
   */
  dueToAnticipated(iv) {
    return iv / (1 + iv);
  },
};

/**
 * Simulador Crédito de Consumo — Controlador Principal
 * Universidad Distrital Francisco José de Caldas
 * Navegación de tabs, formateo, y orquestación de módulos.
 */

(function () {
  'use strict';

  /* ──────────────────────────────────
     UTILIDADES DE FORMATEO
  ────────────────────────────────── */

  const fmt = {
    /**
     * Formatea un número como moneda COP (sin decimales, con punto de miles).
     * @param {number} value
     * @returns {string} Ej: "$ 10.000.000"
     */
    currency(value) {
      if (value == null || isNaN(value)) return '—';
      return '$ ' + Math.round(value).toLocaleString('es-CO');
    },

    /**
     * Formatea un número como moneda COP con decimales.
     * @param {number} value
     * @returns {string} Ej: "$ 10.000.000,52"
     */
    currencyFull(value) {
      if (value == null || isNaN(value)) return '—';
      return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(value);
    },

    /**
     * Formatea un número como porcentaje.
     * @param {number} value - Valor como porcentaje (ej: 10.5)
     * @param {number} [decimals=4]
     * @returns {string} Ej: "10,5000%"
     */
    percent(value, decimals = 4) {
      if (value == null || isNaN(value)) return '—';
      return value.toFixed(decimals).replace('.', ',') + '%';
    },

    /**
     * Parsea un input numérico de forma segura.
     * @param {string|HTMLElement} input - ID del input o elemento
     * @returns {number|null}
     */
    parseInput(input) {
      const el = typeof input === 'string' ? document.getElementById(input) : input;
      if (!el || el.value.trim() === '') return null;
      const val = parseFloat(el.value.replace(/\./g, '').replace(/,/g, '.'));
      return isNaN(val) ? null : val;
    },

    /**
     * Formatea un número de input como moneda mientras se escribe.
     * @param {HTMLInputElement} input
     */
    formatCurrencyInput(input) {
      input.addEventListener('input', function () {
        // Extraer solo dígitos
        let raw = this.value.replace(/\D/g, '');
        if (!raw) {
          this.value = '';
          return;
        }
        const num = parseInt(raw, 10);
        this.value = '$ ' + num.toLocaleString('es-CO');
      });
    },

    /**
     * Extrae el valor numérico de un input con formato de moneda.
     * @param {string} inputId
     * @returns {number|null}
     */
    parseCurrencyInput(inputId) {
      const el = document.getElementById(inputId);
      if (!el || el.value.trim() === '') return null;
      const raw = el.value.replace(/\$\s?/g, '').replace(/\./g, '').replace(/,/g, '');
      const val = parseInt(raw, 10);
      return isNaN(val) ? null : val;
    },
  };

  // Exponer utilidades globalmente
  window.FinCalc = window.FinCalc || {};
  window.FinCalc.fmt = fmt;

  /* ──────────────────────────────────
     NAVEGACIÓN DE TABS
  ────────────────────────────────── */

  function initTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetTab = btn.dataset.tab;

        // Desactivar todos
        tabButtons.forEach(b => b.classList.remove('active'));
        tabContents.forEach(c => c.classList.remove('active'));

        // Activar seleccionado
        btn.classList.add('active');
        const targetContent = document.getElementById(targetTab + '-section');
        if (targetContent) {
          targetContent.classList.add('active');
        }
      });
    });
  }

  /* ──────────────────────────────────
     CONVERTIDOR DE TASAS (Tab 2)
  ────────────────────────────────── */

  function initRatesConverter() {
    const fromType = document.getElementById('rate-from-type');
    const toType = document.getElementById('rate-to-type');
    const rateInput = document.getElementById('rate-input-value');
    const convertBtn = document.getElementById('rate-convert-btn');
    const resultEl = document.getElementById('rate-result-value');
    const resultLabel = document.getElementById('rate-result-label');
    const errorEl = document.getElementById('rate-error');

    if (!convertBtn) return;

    convertBtn.addEventListener('click', () => {
      errorEl.classList.remove('visible');
      const value = fmt.parseInput(rateInput);

      if (value === null || value < 0) {
        errorEl.textContent = 'Ingrese un valor de tasa válido.';
        errorEl.classList.add('visible');
        return;
      }

      const from = fromType.value;
      const to = toType.value;

      if (from === to) {
        resultEl.textContent = fmt.percent(value);
        resultLabel.textContent = window.FinCalc.Rates.RATE_TYPES[to]?.label || to;
        updateRateDetail(from, to, value, value);
        return;
      }

      const result = window.FinCalc.Rates.convert(value, from, to);
      if (result === null || isNaN(result)) {
        errorEl.textContent = 'No se pudo realizar la conversión.';
        errorEl.classList.add('visible');
        return;
      }

      resultEl.textContent = fmt.percent(result, 6);
      resultLabel.textContent = window.FinCalc.Rates.RATE_TYPES[to]?.label || to;
      updateRateDetail(from, to, value, result);
    });

    function updateRateDetail(from, to, original, converted) {
      const detailEl = document.querySelector('#rates-section .result-display__detail');
      if (detailEl) {
        const fromLabel = window.FinCalc.Rates.RATE_TYPES[from]?.label || from;
        const toLabel = window.FinCalc.Rates.RATE_TYPES[to]?.label || to;
        detailEl.textContent = fmt.percent(original) + ' ' + fromLabel + ' → ' + fmt.percent(converted, 6) + ' ' + toLabel;
      }
    }
  }

  /* ──────────────────────────────────
     CALCULADORA DE INTERÉS (Tab 3)
  ────────────────────────────────── */

  function initInterestCalc() {
    // Toggle simple/compuesto
    const toggleBtns = document.querySelectorAll('#interest-section .toggle-btn');
    const baseGroup = document.getElementById('interest-base-group');

    toggleBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        toggleBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        // Mostrar/ocultar base solo para interés simple
        if (baseGroup) {
          baseGroup.classList.toggle('hidden', btn.dataset.type !== 'simple');
        }
      });
    });

    // Cambiar variable a resolver: ocultar su input
    const solveFor = document.getElementById('interest-solve-for');
    if (solveFor) {
      solveFor.addEventListener('change', () => {
        updateInterestFields(solveFor.value);
      });
      // Inicializar
      updateInterestFields(solveFor.value);
    }

    // Botón calcular
    const calcBtn = document.getElementById('interest-calc-btn');
    if (calcBtn) {
      calcBtn.addEventListener('click', handleInterestCalc);
    }
  }

  function updateInterestFields(solveForValue) {
    const fields = ['vp', 'vf', 'rate', 'periods'];
    fields.forEach(field => {
      const group = document.getElementById('interest-' + field + '-group');
      if (group) {
        group.classList.toggle('hidden', field === solveForValue);
      }
    });
  }

  function handleInterestCalc() {
    const errorEl = document.getElementById('interest-error');
    const resultEl = document.getElementById('interest-result-value');
    const resultLabel = document.getElementById('interest-result-label');
    errorEl.classList.remove('visible');

    const type = document.querySelector('#interest-section .toggle-btn.active')?.dataset.type || 'simple';
    const solveFor = document.getElementById('interest-solve-for').value;

    const params = { solveFor };
    if (solveFor !== 'vp') params.vp = fmt.parseInput('interest-vp');
    if (solveFor !== 'vf') params.vf = fmt.parseInput('interest-vf');
    if (solveFor !== 'rate') params.rate = fmt.parseInput('interest-rate');
    if (solveFor !== 'periods') params.periods = fmt.parseInput('interest-periods');

    // Convertir tasa de % a decimal para el cálculo
    if (params.rate !== undefined && params.rate !== null) {
      params.rate = params.rate / 100;
    }

    if (type === 'simple') {
      params.base = parseInt(document.getElementById('interest-base')?.value || '365');
    }

    // Validar que todos los campos requeridos estén llenos
    const requiredFields = Object.entries(params).filter(([k]) => k !== 'solveFor' && k !== 'base');
    const missing = requiredFields.filter(([, v]) => v === null);
    if (missing.length > 0) {
      errorEl.textContent = 'Complete todos los campos requeridos.';
      errorEl.classList.add('visible');
      return;
    }

    let result;
    if (type === 'simple') {
      result = window.FinCalc.Interest.simple(params);
    } else {
      result = window.FinCalc.Interest.compound(params);
    }

    if (result === null || isNaN(result)) {
      errorEl.textContent = 'No se pudo calcular. Verifique los datos ingresados.';
      errorEl.classList.add('visible');
      return;
    }

    // Formatear resultado según el tipo de variable
    const labels = {
      vp: 'Valor Presente (VP)',
      vf: 'Valor Futuro (VF)',
      rate: 'Tasa (i)',
      periods: 'Períodos (n)',
    };

    resultLabel.textContent = labels[solveFor] || solveFor;
    const detailEl = document.querySelector('#interest-section .result-display__detail');
    const typeLabel = type === 'simple' ? 'Interés Simple' : 'Interés Compuesto';

    if (solveFor === 'rate') {
      resultEl.textContent = fmt.percent(result * 100, 6);
      if (detailEl) detailEl.textContent = typeLabel + ' — Tasa por período';
    } else if (solveFor === 'vp' || solveFor === 'vf') {
      resultEl.textContent = fmt.currency(result);
      if (detailEl) detailEl.textContent = typeLabel + ' — ' + labels[solveFor];
    } else {
      resultEl.textContent = result.toFixed(4);
      if (detailEl) detailEl.textContent = typeLabel + ' — Número de períodos';
    }
  }

  /* ──────────────────────────────────
     SIMULADOR DE CRÉDITO (Tab 1 — Principal)
  ────────────────────────────────── */

  // Estado del simulador
  let simState = {
    showAmortTable: false,
  };

  function initSimulator() {
    const simBtn = document.getElementById('sim-calculate-btn');
    if (simBtn) {
      simBtn.addEventListener('click', handleSimulation);
    }

    // Botón nueva simulación
    const newBtn = document.getElementById('sim-new-btn');
    if (newBtn) {
      newBtn.addEventListener('click', () => {
        document.getElementById('sim-form-view').classList.remove('hidden');
        document.getElementById('sim-results-view').classList.add('hidden');
        simState.showAmortTable = false;
      });
    }

    // Toggle tabla de amortización
    const amortToggle = document.getElementById('sim-amort-toggle');
    if (amortToggle) {
      amortToggle.addEventListener('click', () => {
        const table = document.getElementById('sim-amort-table');
        simState.showAmortTable = !simState.showAmortTable;
        table.classList.toggle('hidden', !simState.showAmortTable);
        amortToggle.textContent = simState.showAmortTable
          ? '📋 Ocultar tabla de amortización'
          : '📋 Mostrar tabla de amortización';
      });
    }

    // Seguro toggle
    const insuranceSelect = document.getElementById('sim-insurance');
    if (insuranceSelect) {
      insuranceSelect.addEventListener('change', () => {
        const isYes = insuranceSelect.value === 'yes';
        const policyType = document.getElementById('sim-policy-type');
        const gender = document.getElementById('sim-gender');
        const birthdate = document.getElementById('sim-birthdate');

        if (policyType) policyType.disabled = !isYes;
        if (gender) gender.disabled = !isYes;
        if (birthdate) birthdate.disabled = !isYes;
      });
    }

    // Formateo de moneda en input
    const loanInput = document.getElementById('sim-loan-amount');
    if (loanInput) {
      fmt.formatCurrencyInput(loanInput);
    }
  }

  function handleSimulation() {
    const errorEl = document.getElementById('sim-error');
    errorEl.classList.remove('visible');

    const loanAmount = fmt.parseCurrencyInput('sim-loan-amount');
    const interestRate = fmt.parseInput('sim-interest-rate');
    const rateType = document.getElementById('sim-rate-type')?.value;
    const paymentFreq = document.getElementById('sim-payment-freq')?.value;
    const numInstallments = fmt.parseInput('sim-num-installments');
    const annuityType = document.getElementById('sim-annuity-type')?.value || 'due';
    const creditType = document.getElementById('sim-credit-type')?.value;
    const useInsurance = document.getElementById('sim-insurance')?.value === 'yes';

    // Validaciones
    if (!creditType) {
      errorEl.textContent = 'Seleccione un tipo de crédito.';
      errorEl.classList.add('visible');
      return;
    }
    if (!loanAmount || loanAmount <= 0) {
      errorEl.textContent = 'Ingrese un valor de préstamo válido.';
      errorEl.classList.add('visible');
      return;
    }
    if (interestRate === null || interestRate < 0 || interestRate > 100) {
      errorEl.textContent = 'Ingrese una tasa de interés válida (entre 0 y 100%).';
      errorEl.classList.add('visible');
      return;
    }
    if (!numInstallments || numInstallments <= 0 || !Number.isInteger(numInstallments)) {
      errorEl.textContent = 'Ingrese un número de cuotas válido (entero positivo).';
      errorEl.classList.add('visible');
      return;
    }

    // Validar datos de seguro si aplica
    let insuranceAge = null;
    let insuranceGender = null;
    if (useInsurance) {
      const birthdate = document.getElementById('sim-birthdate')?.value;
      insuranceGender = document.getElementById('sim-gender')?.value || 'F';

      if (!birthdate) {
        errorEl.textContent = 'Ingrese la fecha de nacimiento para calcular el seguro.';
        errorEl.classList.add('visible');
        return;
      }

      insuranceAge = window.FinCalc.Insurance.calculateAge(birthdate);
      if (insuranceAge < 18 || insuranceAge > 99) {
        errorEl.textContent = 'La edad debe estar entre 18 y 99 años.';
        errorEl.classList.add('visible');
        return;
      }
    }

    // Convertir tasa a periódica según frecuencia
    const freqMap = {
      monthly: 12,
      bimonthly: 6,
      quarterly: 4,
      semiannual: 2,
      annual: 1,
    };
    const freqLabels = {
      monthly: 'Mensual',
      bimonthly: 'Bimestral',
      quarterly: 'Trimestral',
      semiannual: 'Semestral',
      annual: 'Anual',
    };
    const annuityLabels = {
      due: 'Mes vencido',
      anticipated: 'Mes anticipado',
    };

    const periodsPerYear = freqMap[paymentFreq] || 12;

    // Determinar tasa periódica
    let periodicRate;
    const rateDecimal = interestRate / 100;

    if (rateType === 'EA') {
      periodicRate = Math.pow(1 + rateDecimal, 1 / periodsPerYear) - 1;
    } else {
      const Rates = window.FinCalc.Rates;
      const ea = Rates.toEA(rateDecimal, rateType);
      periodicRate = Math.pow(1 + ea, 1 / periodsPerYear) - 1;
    }

    // Calcular EA equivalente para mostrar
    let eaEquiv;
    if (rateType === 'EA') {
      eaEquiv = rateDecimal * 100;
    } else {
      eaEquiv = window.FinCalc.Rates.toEA(rateDecimal, rateType) * 100;
    }

    // Calcular cuota y tabla
    const Amort = window.FinCalc.Amortization;
    const installment = Amort.calculateInstallment(loanAmount, periodicRate, numInstallments, annuityType);
    const table = Amort.generateTable(loanAmount, periodicRate, numInstallments, annuityType);

    if (!installment || table.length === 0) {
      errorEl.textContent = 'Error al calcular la amortización. Verifique los datos.';
      errorEl.classList.add('visible');
      return;
    }

    // Calcular seguro si aplica
    let insurancePremiums = [];
    let totalInsurance = 0;
    if (useInsurance && insuranceAge !== null) {
      insurancePremiums = window.FinCalc.Insurance.generateInsuranceColumn(table, insuranceAge, insuranceGender);
      totalInsurance = insurancePremiums.reduce((sum, p) => sum + p, 0);
    }

    // Calcular totales
    const totalPaid = table.reduce((sum, row) => sum + row.installment, 0) + totalInsurance;
    const totalInterest = table.reduce((sum, row) => sum + row.interest, 0);
    const firstInsurance = insurancePremiums.length > 0 ? insurancePremiums[0] : 0;
    const totalInstallment = installment + firstInsurance;

    // Cambiar a vista de resultados
    document.getElementById('sim-form-view').classList.add('hidden');
    document.getElementById('sim-results-view').classList.remove('hidden');

    // Renderizar resultados
    renderSimResults({
      installment: Math.round(installment),
      insurance: Math.round(firstInsurance),
      totalInstallment: Math.round(totalInstallment),
      numInstallments,
      totalPaid: Math.round(totalPaid),
      totalInterest: Math.round(totalInterest),
      periodicRate: periodicRate * 100,
      eaEquiv,
      paymentFreq: freqLabels[paymentFreq] || paymentFreq,
      annuityType: annuityLabels[annuityType] || annuityType,
      useInsurance,
    });

    renderAmortTable(table, insurancePremiums, useInsurance);

    // Reset toggle
    simState.showAmortTable = false;
    document.getElementById('sim-amort-table').classList.add('hidden');
    const toggle = document.getElementById('sim-amort-toggle');
    if (toggle) toggle.textContent = '📋 Mostrar tabla de amortización';
  }

  function renderSimResults(data) {
    const panel = document.getElementById('sim-results-panel');

    let html = '<div class="results-panel">';
    html += '<div class="results-panel__header">Resultados de la Simulación</div>';

    // Fila 1: Cards principales
    html += '<div class="results-grid">';
    html += renderCard('Cuota Base', fmt.currency(data.installment), false);
    html += renderCard('Seguro de Vida', data.useInsurance ? fmt.currency(data.insurance) : 'No aplica', false);
    html += renderCard('Cuota Total', fmt.currency(data.totalInstallment), true);
    html += renderCard('N.° de Cuotas', data.numInstallments + ' cuotas', false);
    html += '</div>';

    // Fila 2: Cards secundarias
    html += '<div class="results-grid results-grid--2">';
    html += renderCard('Total a Pagar', fmt.currency(data.totalPaid), false);
    html += renderCard('Total Intereses', fmt.currency(data.totalInterest), false);
    html += renderCard('Tasa ' + data.paymentFreq.toLowerCase(), fmt.percent(data.periodicRate), false);
    html += renderCard('Tasa EA Equiv.', fmt.percent(data.eaEquiv, 2), false);
    html += '</div>';

    // Banner informativo
    html += '<div class="results-info-banner">';
    html += 'Pago <strong>' + data.paymentFreq + '</strong> bajo la modalidad <strong>' + data.annuityType + '</strong>.';
    html += '</div>';

    html += '</div>';

    panel.innerHTML = html;
  }

  function renderCard(label, value, highlight) {
    let cls = 'result-card';
    if (highlight) cls += ' result-card--highlight';
    return '<div class="' + cls + '">' +
      '<div class="result-card__label">' + label + '</div>' +
      '<div class="result-card__value' + (highlight ? ' result-card__value--accent' : '') + '">' + value + '</div>' +
      '</div>';
  }

  function renderAmortTable(table, insurancePremiums, useInsurance) {
    const container = document.getElementById('sim-amort-table');
    container.innerHTML = '';

    if (table.length === 0) return;

    let totalInterest = 0;
    let totalPrincipal = 0;
    let totalInstallment = 0;
    let totalInsurance = 0;

    let html = '<div class="glass" style="padding: var(--space-lg);">';
    html += '<h3 class="glass__title"><span class="glass__title-icon">📋</span> Tabla de Amortización</h3>';
    html += '<div class="table-container"><table class="amort-table">';
    html += '<thead><tr>';
    html += '<th>#</th>';
    html += '<th>Cuota</th>';
    html += '<th>Capital</th>';
    html += '<th>Interés</th>';
    if (useInsurance) html += '<th>Seguro</th>';
    html += '<th>Saldo</th>';
    html += '</tr></thead><tbody>';

    table.forEach((row, index) => {
      totalInterest += row.interest;
      totalPrincipal += row.principalPayment;
      const insurance = useInsurance ? (insurancePremiums[index] || 0) : 0;
      totalInsurance += insurance;
      const cuotaTotal = row.installment + insurance;
      totalInstallment += cuotaTotal;

      html += '<tr>';
      html += '<td>' + row.period + '</td>';
      html += '<td>' + fmt.currency(cuotaTotal) + '</td>';
      html += '<td>' + fmt.currency(row.principalPayment) + '</td>';
      html += '<td class="interest-col">' + fmt.currency(row.interest) + '</td>';
      if (useInsurance) html += '<td>' + fmt.currency(insurance) + '</td>';
      html += '<td>' + fmt.currency(row.finalBalance) + '</td>';
      html += '</tr>';
    });

    html += '</tbody><tfoot><tr>';
    html += '<td>Total</td>';
    html += '<td>' + fmt.currency(totalInstallment) + '</td>';
    html += '<td>' + fmt.currency(totalPrincipal) + '</td>';
    html += '<td>' + fmt.currency(totalInterest) + '</td>';
    if (useInsurance) html += '<td>' + fmt.currency(totalInsurance) + '</td>';
    html += '<td></td>';
    html += '</tr></tfoot></table></div></div>';

    container.innerHTML = html;
  }

  /* ──────────────────────────────────
     INICIALIZACIÓN
  ────────────────────────────────── */

  document.addEventListener('DOMContentLoaded', () => {
    initTabs();
    initRatesConverter();
    initInterestCalc();
    initSimulator();
  });
})();

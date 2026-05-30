/**
 * FinCalc Engine — Controlador Principal
 * Navegación de tabs, formateo, y orquestación de módulos.
 */

(function () {
  'use strict';

  /* ──────────────────────────────────
     UTILIDADES DE FORMATEO
  ────────────────────────────────── */

  const fmt = {
    /**
     * Formatea un número como moneda COP.
     * @param {number} value
     * @returns {string} Ej: "$ 10.000.000,00"
     */
    currency(value) {
      if (value == null || isNaN(value)) return '—';
      return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(value);
    },

    /**
     * Formatea un número como porcentaje.
     * @param {number} value - Valor como porcentaje (ej: 10.5)
     * @param {number} [decimals=4]
     * @returns {string} Ej: "10.5000%"
     */
    percent(value, decimals = 4) {
      if (value == null || isNaN(value)) return '—';
      return value.toFixed(decimals) + '%';
    },

    /**
     * Parsea un input numérico de forma segura.
     * @param {string|HTMLElement} input - ID del input o elemento
     * @returns {number|null}
     */
    parseInput(input) {
      const el = typeof input === 'string' ? document.getElementById(input) : input;
      if (!el || el.value.trim() === '') return null;
      const val = parseFloat(el.value.replace(/,/g, ''));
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
     CONVERTIDOR DE TASAS (Tab 1)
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
     CALCULADORA DE INTERÉS (Tab 2)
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
     SIMULADOR DE PRÉSTAMOS (Tab 3)
  ────────────────────────────────── */

  function initSimulator() {
    const simBtn = document.getElementById('sim-calculate-btn');
    if (simBtn) {
      simBtn.addEventListener('click', handleSimulation);
    }
  }

  function handleSimulation() {
    const errorEl = document.getElementById('sim-error');
    errorEl.classList.remove('visible');

    const loanAmount = fmt.parseInput('sim-loan-amount');
    const interestRate = fmt.parseInput('sim-interest-rate');
    const rateType = document.getElementById('sim-rate-type')?.value;
    const paymentFreq = document.getElementById('sim-payment-freq')?.value;
    const numInstallments = fmt.parseInput('sim-num-installments');
    const annuityType = document.getElementById('sim-annuity-type')?.value || 'due';

    // Validaciones
    if (!loanAmount || loanAmount <= 0) {
      errorEl.textContent = 'Ingrese un monto de préstamo válido.';
      errorEl.classList.add('visible');
      return;
    }
    if (interestRate === null || interestRate < 0) {
      errorEl.textContent = 'Ingrese una tasa de interés válida.';
      errorEl.classList.add('visible');
      return;
    }
    if (!numInstallments || numInstallments <= 0 || !Number.isInteger(numInstallments)) {
      errorEl.textContent = 'Ingrese un número de cuotas válido (entero positivo).';
      errorEl.classList.add('visible');
      return;
    }

    // Convertir tasa a periódica según frecuencia
    const freqMap = {
      monthly: 12,
      bimonthly: 6,
      quarterly: 4,
      semiannual: 2,
      annual: 1,
    };
    const periodsPerYear = freqMap[paymentFreq] || 12;

    // Determinar tasa periódica
    let periodicRate;
    const rateDecimal = interestRate / 100;

    if (rateType === 'EA') {
      // EA a periódica: i_p = (1 + EA)^(1/m) - 1
      periodicRate = Math.pow(1 + rateDecimal, 1 / periodsPerYear) - 1;
    } else {
      // Usar módulo de tasas para convertir primero a EA, luego a periódica
      const Rates = window.FinCalc.Rates;
      const ea = Rates.toEA(rateDecimal, rateType);
      periodicRate = Math.pow(1 + ea, 1 / periodsPerYear) - 1;
    }

    // Calcular cuota y tabla
    const Amort = window.FinCalc.Amortization;
    const installment = Amort.calculateInstallment(loanAmount, periodicRate, numInstallments, annuityType);
    const table = Amort.generateTable(loanAmount, periodicRate, numInstallments, annuityType);

    if (!installment || table.length === 0) {
      errorEl.textContent = 'El módulo de amortización aún no está implementado. Disponible en el Paso 4.';
      errorEl.classList.add('visible');
      return;
    }

    // Calcular totales
    const totalPaid = table.reduce((sum, row) => sum + row.installment, 0);
    const totalInterest = table.reduce((sum, row) => sum + row.interest, 0);

    // Renderizar resultados
    renderSimResults({
      installment,
      totalPaid,
      totalInterest,
      periodicRate: periodicRate * 100,
    });

    renderAmortTable(table);
  }

  function renderSimResults(data) {
    const panel = document.getElementById('sim-results-panel');
    panel.classList.remove('hidden');

    const cards = [
      { label: 'Valor Cuota', value: fmt.currency(data.installment), highlight: true },
      { label: 'Total Pagado', value: fmt.currency(data.totalPaid), highlight: false },
      { label: 'Total Intereses', value: fmt.currency(data.totalInterest), highlight: false },
      { label: 'Tasa Periódica', value: fmt.percent(data.periodicRate, 4), highlight: false },
    ];

    // Preservar el título h3 y reemplazar solo el grid
    const title = '<h3 class="glass__title"><span class="glass__title-icon">📊</span> Resultados</h3>';
    let gridHtml = '<div class="results-grid">';

    cards.forEach(card => {
      gridHtml += '<div class="result-card' + (card.highlight ? ' result-card--highlight' : '') + '">';
      gridHtml += '<div class="result-card__label">' + card.label + '</div>';
      gridHtml += '<div class="result-card__value' + (card.highlight ? ' result-card__value--accent' : '') + '">' + card.value + '</div>';
      gridHtml += '</div>';
    });
    gridHtml += '</div>';

    panel.innerHTML = title + gridHtml;
  }

  function renderAmortTable(table) {
    const container = document.getElementById('sim-amort-table');
    container.innerHTML = '';
    container.classList.remove('hidden');

    if (table.length === 0) return;

    let totalInterest = 0;
    let totalPrincipal = 0;
    let totalInstallment = 0;

    let html = '<div class="glass">';
    html += '<h3 class="glass__title"><span class="glass__title-icon">📋</span> Tabla de Amortización</h3>';
    html += '<div class="table-container"><table class="amort-table">';
    html += '<thead><tr>';
    html += '<th>Período</th>';
    html += '<th>Saldo Inicial</th>';
    html += '<th>Interés</th>';
    html += '<th>Abono Capital</th>';
    html += '<th>Cuota</th>';
    html += '<th>Saldo Final</th>';
    html += '</tr></thead><tbody>';

    table.forEach(row => {
      totalInterest += row.interest;
      totalPrincipal += row.principalPayment;
      totalInstallment += row.installment;

      html += '<tr>';
      html += '<td>' + row.period + '</td>';
      html += '<td>' + fmt.currency(row.initialBalance) + '</td>';
      html += '<td>' + fmt.currency(row.interest) + '</td>';
      html += '<td>' + fmt.currency(row.principalPayment) + '</td>';
      html += '<td>' + fmt.currency(row.installment) + '</td>';
      html += '<td>' + fmt.currency(row.finalBalance) + '</td>';
      html += '</tr>';
    });

    html += '</tbody><tfoot><tr>';
    html += '<td>Total</td>';
    html += '<td></td>';
    html += '<td>' + fmt.currency(totalInterest) + '</td>';
    html += '<td>' + fmt.currency(totalPrincipal) + '</td>';
    html += '<td>' + fmt.currency(totalInstallment) + '</td>';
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

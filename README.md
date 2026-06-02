# 🏦 Simulador de Crédito de Consumo

**Universidad Distrital Francisco José de Caldas**
Facultad Tecnológica · Ingeniería Económica · 2026

---

## 🌐 Demo en Vivo

> **👉 [Abrir Simulador](https://juand2g.github.io/FINCALC-ENGINE/)**

No requiere instalación. Funciona directamente en el navegador.

---

## 📋 Descripción

Aplicación web para la simulación de créditos de consumo con tabla de amortización, cálculo de seguro de vida y herramientas financieras complementarias. Diseñada como proyecto académico de Ingeniería Económica.

### Funcionalidades

| Herramienta | Descripción |
|---|---|
| **Simulador de Crédito** | Simulación de préstamos con cuota fija, seguro de vida, tabla de amortización y múltiples modalidades de pago |
| **Convertidor de Tasas** | Conversión entre tasas efectivas, nominales, periódicas (vencidas y anticipadas) |
| **Calculadora de Interés** | Cálculo de VP, VF, tasa o períodos con interés simple y compuesto |

### Características del Simulador

- Tipos de crédito: Libranza, Personal, Vehículo, Hipotecario
- Modalidades de tasa: EA, MV, MA, BV, BA, TV, TA, SV, SA, NM, NB, NT, NS
- Frecuencias de pago: Mensual, Bimestral, Trimestral, Semestral, Anual
- Anualidad vencida y anticipada
- Seguro de vida sobre saldo con cálculo actuarial por edad y género
- Tabla de amortización detallada con desglose de capital, interés y seguro
- Formato de moneda COP

---

## 🚀 Uso Local

1. Clone o descargue el repositorio
2. Abra el archivo `index.html` directamente en su navegador
3. **No requiere internet ni instalaciones adicionales**

```bash
git clone https://github.com/juand2g/FINCALC-ENGINE.git
cd FINCALC-ENGINE
# Abra index.html en su navegador
```

---

## 📁 Estructura del Proyecto

```
FINCALC-ENGINE/
├── index.html              # Página principal
├── css/
│   └── styles.css          # Estilos institucionales UD (tema rojo)
├── js/
│   ├── app.js              # Controlador principal y navegación
│   ├── rates.js            # Módulo de conversión de tasas
│   ├── interest.js         # Módulo de interés simple/compuesto
│   ├── amortization.js     # Módulo de amortización y tabla
│   └── insurance.js        # Módulo de seguro de vida actuarial
├── assets/
│   ├── Escudo_UD.png       # Logo Universidad Distrital
│   └── favicon.svg         # Favicon
├── tests/
│   └── test_rates.html     # Tests del convertidor de tasas
├── GUIA_DE_USO.md          # Guía detallada con ejemplos
└── README.md               # Este archivo
```

---

## 🛠️ Tecnologías

- **HTML5** + **CSS3** + **JavaScript ES6** (vanilla, sin frameworks)
- Tipografía: [Google Fonts Inter](https://fonts.google.com/specimen/Inter)
- Despliegue: GitHub Pages
- Compatible con ejecución local vía `file://` (USB portátil)

---

## 👥 Créditos

**Docente:** Edwing Oswaldo Berdugo Romero

**Estudiantes:**
- Duvan David Riaño Salazar
- Jhonatan Camilo Perez Ochoa
- Omar Santiago Díaz Ramirez
- Juan Diego González García

---

*Universidad Distrital Francisco José de Caldas — Facultad Tecnológica — Ingeniería Económica © 2026*

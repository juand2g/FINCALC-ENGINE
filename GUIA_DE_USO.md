# 📘 Guía de Uso — FinCalc Engine

**Motor de Cálculo Financiero para Ingeniería Económica**

---

## 📦 Requisitos

- Un navegador web moderno (Chrome, Firefox o Edge)
- **No requiere internet**
- **No requiere instalar nada**

---

## 🚀 ¿Cómo abrir la aplicación?

1. Abra la carpeta `SoftwareEconomia` en su computador (o desde la USB)
2. Haga **doble clic** en el archivo `index.html`
3. La aplicación se abrirá automáticamente en su navegador
4. ¡Listo! Ya puede usar las tres herramientas

> **Nota:** Si el archivo no se abre con doble clic, haga clic derecho → "Abrir con" → seleccione su navegador.

---

## 🔄 Herramienta 1: Convertidor de Tasas

Convierte entre tasas efectivas, nominales y periódicas.

### Tasas disponibles

| Sigla | Nombre | Tipo |
|-------|--------|------|
| EA | Efectiva Anual | Efectiva |
| MV | Mes Vencido | Periódica vencida |
| MA | Mes Anticipado | Periódica anticipada |
| BV | Bimestre Vencido | Periódica vencida |
| BA | Bimestre Anticipado | Periódica anticipada |
| TV | Trimestre Vencido | Periódica vencida |
| TA | Trimestre Anticipado | Periódica anticipada |
| SV | Semestre Vencido | Periódica vencida |
| SA | Semestre Anticipado | Periódica anticipada |
| NM | Nominal Mensual | Nominal |
| NB | Nominal Bimestral | Nominal |
| NT | Nominal Trimestral | Nominal |
| NS | Nominal Semestral | Nominal |

### Pasos

1. Seleccione la **Tasa Origen** (ej: Efectiva Anual)
2. Ingrese el **valor** de la tasa en porcentaje (ej: `10` para 10%)
3. Seleccione la **Tasa Destino** (ej: Mes Vencido)
4. Presione **🔄 Convertir Tasa**
5. El resultado aparece en el panel derecho

### Ejemplo práctico

> **Convertir 10% Efectiva Anual a Mes Vencido:**
>
> - Tasa Origen: `Efectiva Anual (EA)`
> - Valor: `10`
> - Tasa Destino: `Mes Vencido (MV)`
> - **Resultado:** `0.7974%`
>
> Fórmula aplicada: `i_mensual = (1 + 0.10)^(1/12) - 1 = 0.7974%`

### Ejemplo con tasa nominal

> **Convertir 24% Nominal Mensual a Efectiva Anual:**
>
> - Tasa Origen: `Nominal Mensual (NM)`
> - Valor: `24`
> - Tasa Destino: `Efectiva Anual (EA)`
> - **Resultado:** `26.8242%`
>
> Fórmula: `EA = (1 + 0.24/12)^12 - 1 = (1.02)^12 - 1 = 26.82%`

---

## 📊 Herramienta 2: Calculadora de Interés

Calcula cualquiera de las cuatro variables (VP, VF, Tasa, Períodos) con interés simple o compuesto.

### Pasos

1. Seleccione el tipo de interés: **Simple** o **Compuesto**
2. Elija la **variable a calcular** (la que desea despejar)
3. Complete los campos restantes:
   - **Valor Presente (VP):** Monto inicial en pesos
   - **Valor Futuro (VF):** Monto final en pesos
   - **Tasa de Interés (%):** Tasa por período (ej: 2 para 2% mensual)
   - **Número de Períodos (n):** Cantidad de períodos
4. Para interés simple, seleccione la **Base de Cálculo** (365 o 360 días)
5. Presione **🧮 Calcular**

### Fórmulas utilizadas

**Interés Simple:**
```
VF = VP × (1 + i × n)
```

**Interés Compuesto:**
```
VF = VP × (1 + i)^n
```

### Ejemplo — Interés Simple

> **¿Cuánto tendré en 6 meses si invierto $5.000.000 al 2% mensual simple?**
>
> - Tipo: `Simple`
> - Variable a calcular: `Valor Futuro (VF)`
> - VP: `5000000`
> - Tasa: `2` (2% mensual)
> - Períodos: `6`
> - **Resultado:** `$5.600.000`
>
> Cálculo: `5.000.000 × (1 + 0.02 × 6) = 5.000.000 × 1.12 = 5.600.000`

### Ejemplo — Interés Compuesto

> **¿A qué tasa mensual debo invertir $1.000.000 para tener $1.500.000 en 24 meses?**
>
> - Tipo: `Compuesto`
> - Variable a calcular: `Tasa de Interés (i)`
> - VP: `1000000`
> - VF: `1500000`
> - Períodos: `24`
> - **Resultado:** `1.6990%` mensual
>
> Cálculo: `i = (1.500.000 / 1.000.000)^(1/24) - 1 = 1.699%`

---

## 🏦 Herramienta 3: Simulador de Préstamos

Simula un préstamo con cuota fija y genera la tabla de amortización completa.

### Pasos

1. Ingrese el **Monto del Préstamo** en pesos (ej: `10000000` para $10M)
2. Ingrese la **Tasa de Interés** en porcentaje (ej: `10`)
3. Seleccione el **Tipo de Tasa** (ej: Efectiva Anual)
4. Seleccione la **Frecuencia de Pago**:
   - Mensual (12 pagos/año)
   - Bimestral (6 pagos/año)
   - Trimestral (4 pagos/año)
   - Semestral (2 pagos/año)
   - Anual (1 pago/año)
5. Ingrese el **Número de Cuotas**
6. Seleccione el **Tipo de Anualidad**:
   - **Vencida (Ordinaria):** La cuota se paga al final del período
   - **Anticipada:** La cuota se paga al inicio del período
7. Presione **🚀 Simular Préstamo**

### Resultados que obtiene

- **Valor Cuota:** Monto de cada cuota fija
- **Total Pagado:** Suma de todas las cuotas
- **Total Intereses:** Lo que paga de más por concepto de interés
- **Tasa Periódica:** Tasa equivalente por período de pago

### Tabla de Amortización

La tabla muestra para cada período:

| Columna | Significado |
|---------|-------------|
| **Período** | Número de cuota (1, 2, 3...) |
| **Saldo Inicial** | Lo que debe al inicio del período |
| **Interés** | Lo que paga de interés en esa cuota |
| **Abono Capital** | Lo que efectivamente abona a la deuda |
| **Cuota** | Monto total del pago |
| **Saldo Final** | Lo que queda debiendo después del pago |

> La fila **Total** al final suma los intereses, abonos y cuotas de todo el préstamo.

### Fórmula de la cuota (Anualidad Vencida)

```
              i × (1 + i)^n
Cuota = VP × ─────────────────
              (1 + i)^n - 1
```

Donde:
- `VP` = Monto del préstamo
- `i` = Tasa periódica (convertida automáticamente)
- `n` = Número de cuotas

### Ejemplo completo

> **Préstamo de $10.000.000 al 10% EA, pagadero mensualmente en 12 cuotas:**
>
> - Monto: `10000000`
> - Tasa: `10`
> - Tipo de Tasa: `Efectiva Anual (EA)`
> - Frecuencia: `Mensual`
> - Cuotas: `12`
> - Tipo de Anualidad: `Vencida`
>
> **Resultados:**
> - Tasa periódica mensual: `0.7974%`
> - Cuota mensual: `$877.155,45`
> - Total pagado: `$10.525.865,37`
> - Total intereses: `$525.865,37`
> - Saldo final: `$0,00` ✓

---

## 💡 Consejos

- **Los valores monetarios** se muestran en pesos colombianos (COP)
- **La tasa siempre se ingresa en porcentaje** (escriba `10` para 10%, no `0.10`)
- **El sistema convierte las tasas automáticamente** en el simulador según la frecuencia de pago seleccionada
- **La última cuota** puede diferir ligeramente de las demás para que el saldo cierre exactamente en $0
- **Puede cambiar de herramienta** haciendo clic en las pestañas de la parte superior

---

## 📐 Referencia de Fórmulas

### Conversiones de Tasas

| Conversión | Fórmula |
|---|---|
| EA → Periódica vencida | `i_p = (1 + EA)^(1/m) - 1` |
| Periódica → EA | `EA = (1 + i_p)^m - 1` |
| Nominal → Periódica | `i_p = j / m` |
| Nominal → EA | `EA = (1 + j/m)^m - 1` |
| Anticipada → Vencida | `i_v = i_a / (1 - i_a)` |
| Vencida → Anticipada | `i_a = i_v / (1 + i_v)` |

> Donde `m` = número de períodos por año (12 mensual, 4 trimestral, etc.)

### Interés

| Tipo | Fórmula |
|---|---|
| Simple | `VF = VP × (1 + i × n)` |
| Compuesto | `VF = VP × (1 + i)^n` |

### Amortización

| Tipo | Fórmula de la cuota |
|---|---|
| Vencida | `A = VP × [i(1+i)^n] / [(1+i)^n - 1]` |
| Anticipada | `A = VP × [i(1+i)^n] / [(1+i)^n - 1] / (1+i)` |

---

*FinCalc Engine — Ingeniería Económica © 2026*

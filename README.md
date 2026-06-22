# Future Event Prediction Experiment

Proyecto de ciencia de datos para evaluar experimentalmente la capacidad humana de predecir eventos aleatorios generados despues de la prediccion. Incluye recoleccion de datos, analisis estadistico y simulaciones Monte Carlo.

## Hipotesis

- **H0 (Nula):** P(acierto) = 0.25 — No existe capacidad predictiva.
- **H1 (Alternativa):** P(acierto) > 0.25 — Existe capacidad predictiva superior al azar.

## Diseno Experimental

### Opciones
4 colores equiprobables: Rojo, Azul, Verde, Amarillo.

### Flujo
1. Eliges un color.
2. Ingresas tu nivel de confianza (0-100).
3. Presionas "Generar".
4. El programa genera aleatoriamente un color (DESPUES de tu eleccion).
5. Se guardan los datos automaticamente.
6. Se muestra si acertaste.

### Variables registradas

| Campo            | Descripcion                                      |
|-----------------|--------------------------------------------------|
| timestamp       | Fecha y hora ISO 8601                            |
| session_id      | Identificador de sesion                          |
| prediction      | Color elegido                                    |
| confidence      | Nivel de confianza (0-100)                       |
| mental_state    | Estado mental (normal, concentrado, cansado, distraido) |
| reaction_time_ms| Milisegundos entre primera interaccion y "Generar" |
| actual_color    | Color generado aleatoriamente                    |
| correct         | 1 = acierto, 0 = fallo                          |

### Meta de datos
- Meta inicial: 1,000 intentos
- Meta ideal: 5,000 intentos
- No sacar conclusiones antes de completar la meta.

## Regla Anti-Sesgo

> **No se analizaran resultados parciales.**
>
> **El analisis final se realizara unicamente al completar 5000 intentos.**
>
> Si miras los resultados cada 50 intentos vas a contaminar el experimento.

## Uso

Abrir `app/index.html` en el navegador. Los datos se guardan en LocalStorage y se pueden exportar a CSV.

## Analisis

Al completar los 5000 intentos, ejecutar los notebooks en `analysis/`:

1. **analysis.ipynb** — Precision global, por confianza, por hora, rachas, test binomial.
2. **monte_carlo.ipynb** — 1,000,000 simulaciones comparativas, distribucion, rachas, evolucion acumulada.

### Analisis incluidos

| # | Analisis              | Descripcion                                               |
|---|-----------------------|----------------------------------------------------------|
| 1 | Precision global      | Accuracy total vs 25% esperado                           |
| 2 | Confianza             | Precision por grupo de confianza (0-20, 21-40, ...)      |
| 3 | Hora del dia          | Precision por franja horaria                             |
| 4 | Rachas                | Racha maxima de aciertos y errores                       |
| 5 | Estado mental         | Precision por estado (normal, concentrado, cansado, distraido) |
| 6 | Tiempo de reaccion    | Correlacion entre velocidad de decision y accuracy       |
| 7 | Sesgo secuencial      | Patrones en predicciones (repeticion, alternancia)       |
| 8 | Uniformidad RNG       | Chi-squared test de la distribucion del generador        |
| 9 | Monte Carlo           | 1M simulaciones de jugador aleatorio como baseline       |

## Estructura

```
app/
  index.html        # Interfaz del experimento
  style.css         # Estilos
  script.js         # Logica, datos, sesiones

data/
  attempts.csv      # Datos exportados

analysis/
  analysis.ipynb    # Analisis estadistico
  monte_carlo.ipynb # Simulacion Monte Carlo

results/
  graphs/           # Graficos generados
```

## Resultado esperado

Lo mas probable estadisticamente: **24-26%** sin senal.

Resultado que amerita investigacion: 5000 intentos con >35% global, o >45% cuando confianza > 90.

## Tecnologias

- HTML/CSS/JS (frontend)
- LocalStorage (datos)
- Python + pandas + numpy + scipy + matplotlib (analisis)

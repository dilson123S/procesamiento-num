# Sistema de Enfriamiento Óptimo

Aplicación web estática para analizar la temperatura de equilibrio en una sala de servidores y comparar métodos numéricos de raíz, simulación e integración. El proyecto permite explorar cómo cambia la carga térmica del sistema y cómo impacta en la temperatura objetivo de enfriamiento.

## Resumen

El problema central consiste en estimar una temperatura de operación que mantenga el hardware dentro de un rango seguro sin gastar energía de refrigeración de forma innecesaria. Para ello, la interfaz modela el balance térmico y ejecuta cálculos numéricos que ayudan a encontrar una solución aproximada.

## Funcionalidades

- Configuración de parámetros como número de servidores, carga CPU, potencia por servidor, temperatura ambiente y coeficiente de aire acondicionado.
- Cálculo de la temperatura de equilibrio mediante bisección.
- Simulación de la evolución térmica con Euler y Runge-Kutta 4.
- Cálculo de integración numérica con Trapecio y Simpson.
- Estimación de derivadas numéricas para detectar picos de riesgo térmico.
- Exportación de resultados en PDF con gráficas y tablas resumidas.
- Persistencia de algunos ajustes en `localStorage`.

## Archivos principales

- [index.html](index.html): interfaz principal de la demo web.
- [worker.js](worker.js): cálculos pesados ejecutados en segundo plano cuando el navegador lo permite.
- [carga_ut_ejemplo.csv](carga_ut_ejemplo.csv): ejemplo de serie de carga.
- [cop_tabla_ejemplo.csv](cop_tabla_ejemplo.csv): ejemplo de tabla de apoyo para pruebas o carga de datos.

## Requisitos

- Un navegador moderno.
- Servir la carpeta por HTTP para evitar problemas con Web Workers en algunos navegadores.

## Ejecución local

Desde la carpeta del proyecto:

```bash
python -m http.server 8000
```

Luego abre `http://localhost:8000` y carga la aplicación desde [index.html](index.html).

## Despliegue en GitHub Pages

Este repositorio incluye un flujo de GitHub Actions para publicar automáticamente la web en GitHub Pages desde la rama `main`.

Pasos para activarlo:

1. En GitHub, ve a `Settings` del repositorio.
2. Abre `Pages`.
3. En `Build and deployment`, selecciona `GitHub Actions`.
4. Haz un push a `main` para disparar el flujo de publicación.

La acción copia el contenido estático del repositorio y lo publica como sitio web.

## Notas técnicas

- [worker.js](worker.js) contiene los cálculos intensivos y se usa cuando el navegador soporta Web Workers.
- Si el worker no está disponible, la aplicación usa un fallback síncrono.
- Los valores de resolución de gráficos y límite de pasos se guardan localmente en el navegador.

## Casos de prueba sugeridos

### Caso base

- Parámetros: `N=10`, `cpu=0.70`, `P=400 W`, `Tamb=28°C`, `Tset=22°C`, `T0=30°C`, `kAC=500 W/°C`, `mc=50000 J/°C`, `dt=60 s`, `dur=8 h`.
- Verificación: Euler y RK4 deben dar resultados cercanos; la diferencia entre Simpson y Trapecio debe ser pequeña.

### Caso de estrés térmico

- Parámetros: `N=20`, `cpu=0.95`, `P=500 W`, `Tamb=32°C`, `Tset=20°C`, `T0=35°C`, `kAC=600 W/°C`, `mc=40000 J/°C`, `dt=30 s`, `dur=6 h`.
- Verificación: detectar picos de temperatura y evaluar si la bisección encuentra raíz o no según el balance térmico.

### Serie temporal con picos

- Usa un CSV con columnas `time_min,util`.
- Ejemplo: `0,0.4`, `60,0.8`, `120,0.5`, `240,0.9`, `480,0.3`.

## Bibliografía

- Masanet, E., Shehabi, A., Lei, N., Smith, S., & Koomey, J. (2020). Recalibrating global data center energy-use estimates. *Science*, 367(6481), 984–986. https://doi.org/10.1126/science.aba3758
- ASHRAE Technical Committee 9.9. (2021). *Thermal Guidelines for Data Processing Environments* (5th ed.).
- Chapra, S. C., & Canale, R. P. (2015). *Métodos Numéricos para Ingenieros*.
- Burden, R. L., & Faires, J. D. (2011). *Numerical Analysis*.

## Próximos pasos

- Añadir documentación de pruebas comparativas entre Euler y RK4.
- Incorporar carga de series temporales reales de temperatura o utilización.
- Separar la UI en componentes si se migra a una SPA en el futuro.

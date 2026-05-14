Sistema de Enfriamiento Óptimo — Segundo Entregable
===================================================

Introducción
------------

En la actualidad, las salas de servidores son espacios esenciales para el funcionamiento de empresas, universidades, bancos e instituciones, ya que allí se alojan equipos encargados del procesamiento y almacenamiento de información. Estos servidores operan de manera continua y, como consecuencia, generan una gran cantidad de calor. Si la temperatura interna supera los niveles recomendados, pueden presentarse fallas en el hardware, disminución del rendimiento, interrupciones del servicio e incluso pérdida de datos importantes. Por otro lado, mantener una refrigeración excesiva también representa un problema, ya que incrementa el consumo de energía eléctrica y los costos operativos.

El problema que se busca resolver en este proyecto consiste en determinar la temperatura óptima de enfriamiento en una sala de servidores según la carga de trabajo de los equipos. Es decir, se desea encontrar un valor de temperatura que permita mantener el correcto funcionamiento del hardware sin desperdiciar energía en refrigeración innecesaria. Este problema aparece en situaciones reales donde la cantidad de servidores activos cambia constantemente, provocando variaciones en el calor generado dentro de la sala.

Resolver este problema de forma analítica no siempre es sencillo, debido a que intervienen múltiples variables como la cantidad de equipos encendidos, la carga de procesamiento, la temperatura ambiente y la capacidad del sistema de aire acondicionado. Además, estas variables cambian con el tiempo, dificultando obtener una fórmula exacta directa.

Por esta razón, es necesario utilizar métodos numéricos, especialmente métodos para raíces de ecuaciones. El problema puede modelarse mediante una función que represente el equilibrio entre el calor generado por los servidores y el enfriamiento aplicado. La temperatura óptima será aquella donde dicha función tome valor cero, es decir, donde exista equilibrio térmico.

Para encontrar esa solución se empleará el método de bisección, el cual permite localizar una raíz dentro de un intervalo conocido y aproximarse progresivamente al valor buscado. También se calculará el error porcentual aproximado en cada iteración para medir la precisión del resultado. El uso de estos métodos ofrece ventajas importantes, ya que permite resolver problemas reales de forma sencilla, precisa y aplicable mediante herramientas computacionales.

En consecuencia, este proyecto propone diseñar un sistema que calcule la temperatura ideal de enfriamiento en salas de servidores utilizando métodos numéricos de raíces, bisección y análisis del error, contribuyendo a la eficiencia energética y a la protección de los equipos tecnológicos.

Estado del Arte
----------------

1. Descripción del fenómeno estudiado

El control térmico en salas de servidores y centros de datos es un tema de gran importancia en la ingeniería moderna. Los equipos informáticos convierten parte de la energía eléctrica consumida en calor, lo que eleva la temperatura del ambiente. Si este calor no es controlado adecuadamente, los componentes electrónicos pueden sufrir daños prematuros o fallas operativas.

Diversos estudios y estándares técnicos, como los de ASHRAE, recomiendan mantener rangos adecuados de temperatura para garantizar el funcionamiento seguro de servidores y dispositivos de red. A nivel empresarial, la refrigeración representa una parte considerable del consumo energético total de un centro de datos.

Matemáticamente, este fenómeno puede representarse mediante una función donde se compare:

- Calor generado por los servidores.
- Capacidad de enfriamiento del sistema.
- Temperatura interna de la sala.

La temperatura óptima se obtiene cuando ambas fuerzas se equilibran. Esto se traduce en encontrar la raíz de una ecuación, es decir, el valor de temperatura donde la función sea igual a cero.

2. Descripción de los métodos numéricos utilizados

- Raíces de ecuaciones: búsqueda de la temperatura de equilibrio mediante el método de bisección.
- Ecuaciones diferenciales: integración de la EDO de balance térmico usando Euler y Runge-Kutta 4 (RK4).
- Integración numérica: reglas del Trapecio y Simpson para calcular la energía total disipada.
- Diferenciación numérica: diferencias finitas (centrada, progresiva, regresiva) para estimar dT/dt y detectar picos de riesgo térmico.

Aplicación práctica
-------------------

La interfaz incluida en este repositorio (`index.html`) permite:

- Configurar parámetros del sistema (número de servidores, carga CPU, potencia por servidor, temperatura ambiente, T_set, coeficiente AC, etc.).
- Ejecutar: calcular la temperatura de equilibrio por bisección, simular la evolución térmica (RK4/Euler), integrar la potencia de enfriamiento (Trapecio/Simpson) y calcular derivadas numéricas para riesgos.
- Ajustar la resolución de gráficos y el límite de pasos de simulación desde la barra lateral (persisten entre sesiones).
- Exportar resultados en JSON y restablecer valores por defecto.

Cómo ejecutar
-------------

Para usar la demo localmente, lo más sencillo es servir los archivos con un servidor estático (algunas funciones, como Web Workers, requieren servir los archivos por HTTP en algunos navegadores).

Ejemplo con Python 3 (desde la carpeta del proyecto):

```bash
python -m http.server 8000
```

Luego abra `http://localhost:8000` en su navegador y cargue `index.html`.

Notas técnicas
--------------

- `worker.js` contiene los cálculos pesados y se invoca desde `index.html` si el navegador soporta Web Workers. Si no, la aplicación ejecuta un fallback síncrono.
- Los resultados pueden exportarse como `thermoresultados.json` desde la UI.
- Los valores de `Resolución máxima gráficos` y `Límite pasos simulación` se almacenan en `localStorage`.

Siguientes pasos recomendados
----------------------------

- Documentar casos de prueba (conjuntos de parámetros) y comparar RK4 vs Euler en distintos Δt.
- Añadir soporte para cargar series temporales reales de carga (U(t)).
- Migrar a una app React/SPA si se requiere una UI más compleja o compartir componentes reutilizables.

Referencias
-----------

Las referencias empleadas y sugeridas en la memoria del proyecto incluyen publicaciones y estándares de ASHRAE, artículos sobre consumo energético en centros de datos y textos clásicos de métodos numéricos.

Bibliografía completa
---------------------

[1] Masanet, E., Shehabi, A., Lei, N., Smith, S., & Koomey, J. (2020). Recalibrating global data center energy-use estimates. Science, 367(6481), 984–986. <https://doi.org/10.1126/science.aba3758>

[2] ASHRAE Technical Committee 9.9. (2021). Thermal Guidelines for Data Processing Environments (5th ed.). American Society of Heating, Refrigerating and Air-Conditioning Engineers. Atlanta, GA.

[3] Patterson, M. K., & Fenwick, D. (2008). The State of Data Center Cooling: A Review of Current Air Cooling Technology. Intel Corporation White Paper. Santa Clara, CA.

[4] Chapra, S. C., & Canale, R. P. (2015). Métodos Numéricos para Ingenieros (7ma ed.). McGraw-Hill Education. Ciudad de México.

[5] Burden, R. L., & Faires, J. D. (2011). Numerical Analysis (9th ed.). Brooks/Cole, Cengage Learning. Boston, MA.

[6] Press, W. H., Teukolsky, S. A., Vetterling, W. T., & Flannery, B. P. (2007). Numerical Recipes: The Art of Scientific Computing (3rd ed.). Cambridge University Press. Cambridge, UK.

[7] Bejan, A., Tsatsaronis, G., & Moran, M. (2017). Thermal Design and Optimization. John Wiley & Sons. New Jersey, USA.

[8] Koomey, J., Berard, S., Sanchez, M., & Wong, H. (2011). Implications of historical trends in the electrical efficiency of computing. IEEE Annals of the History of Computing, 33(3), 46–54.

Casos de prueba sugeridos
------------------------

1) Caso base (convergencia y comparación RK4 vs Euler)
- Parámetros: N=10, cpu=0.70, P=400 W, Tamb=28°C, Tset=22°C, T0=30°C, kAC=500 W/°C, mc=50000 J/°C, dt=60 s, dur=8 h.
- Qué verificar: RK4 y Euler deben coincidir cercanamente; temperatura máxima < 40°C; energía (Simpson vs Trapecio) con diferencia < 5% para dt=60 s.

2) Caso de estrés térmico
- Parámetros: N=20, cpu=0.95, P=500 W, Tamb=32°C, Tset=20°C, T0=35°C, kAC=600 W/°C, mc=40000 J/°C, dt=30 s, dur=6 h.
- Qué verificar: detectar picos de dT/dt > 0.5 °C/min y alertas en dashboard; bisección quizá no encuentre raíz si generación > capacidad de enfriamiento.

3) Serie U(t) con picos
- Use CSV `time_min,util` con valores: 0,0.4; 60,0.8; 120,0.5; 240,0.9; 480,0.3 (tiempo en minutos). Ejecutar simulación con N=10,P=400 y comparar energy/time series.

Cómo reproducir pruebas
- Cargue los parámetros en la UI y, si aplica, suba el CSV para U(t). Ejecute `CALCULAR TODO` y exporte resultados con `Exportar resultados`.



---
Generado: README básico para la demo web. Puedes pedirme que exporte esto a otro formato (PDF, LaTeX) o que convierta la interfaz a React.

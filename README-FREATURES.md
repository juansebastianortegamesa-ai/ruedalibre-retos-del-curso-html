================================================================================
BITÁCORA DE DESARROLLO - T3.1: CONEXIÓN JAVASCRIPT Y COTIZADOR EN CONSOLA
Fecha: 14/12/2026
Rama: feature/rl-js-setup
================================================================================

1. QUÉ SE AGREGÓ HOY:
- Se creó la carpeta `js/` y el archivo `js/main.js`.
- Se declararon las 9 tarifas oficiales de alquiler (Urbana, Montaña y Eléctrica
  por 1 hora, medio día y día completo) usando constantes `const` y valores
  numéricos puros.
- Se estructuró el objeto `tablaTarifas` y se imprimió en consola con
  `console.table()`.
- Se implementó el cálculo de cotización de ejemplo (2 bicicletas eléctricas
  por medio día = $140.000) usando `let`, operadores aritméticos, template
  literals y `.toLocaleString('es-CO')`.
- Se enlazó `main.js` con el atributo `defer` dentro del `<head>` de las tres
  páginas respetando sus rutas relativas:
  * `index.html` -> `./js/main.js`
  * `paginas/tarifas.html` -> `../js/main.js`
  * `paginas/reservas.html` -> `../js/main.js`

2. EVIDENCIA DE LA FUNCIONALIDAD:
- Captura guardada en: `img/evidencia-t3-1.png`
- Salida verificada en DevTools > Console:
  * Mensaje inicial: "Rueda Libre JS v0.1 cargado"
  * Tabla interactiva con las 3 categorías y 3 planes de tiempo.
  * Cotización calculada: "2 bicicletas eléctricas por medio día = $140.000"

3. CÓMO SE PROBÓ:
- Se ejecutó el proyecto con Live Server en Visual Studio Code.
- Se inspeccionaron las tres vistas (Inicio, Tarifas y Reservas) en DevTools.
- En la pestaña Console se validó que no existieran errores de referencia ni
  sintaxis.
- En la pestaña Network (con "Disable cache" activo) se confirmó que `main.js`
  responde con estado HTTP 200 OK en las tres páginas sin errores 404.
================================================================================
Se estructuró el objeto tablaTarifas y se imprimió en consola con
console.table().

Se implementó el cálculo de cotización de ejemplo (2 bicicletas eléctricas
por medio día = $140.000) usando let, operadores aritméticos, template
literals y .toLocaleString('es-CO').

Se enlazó main.js con el atributo defer dentro del <head> de las tres
páginas respetando sus rutas relativas:

index.html -> ./js/main.js

paginas/tarifas.html -> ../js/main.js

paginas/reservas.html -> ../js/main.js

EVIDENCIA DE LA FUNCIONALIDAD:

Captura de pantalla de la consola adjuntada en la ruta:
img/antes y despues rueda libre 2.0/pruebas-js/prueba-rueda-libre-js.png

Vista previa de la evidencia:


Salida verificada en DevTools > Console:

Mensaje inicial: "Rueda Libre JS v0.1 cargado"

Tabla interactiva con las 3 categorías y 3 planes de tiempo.

Cotización calculada: "2 bicicletas eléctricas por medio día = $140.000"

CÓMO SE PROBÓ:

Se ejecutó el proyecto con Live Server en Visual Studio Code.

Se inspeccionaron las tres vistas (Inicio, Tarifas y Reservas) en DevTools.

En la pestaña Console se validó que no existieran errores de referencia ni
sintaxis.

En la pestaña Network (con "Disable cache" activo) se confirmó que main.js
responde con estado HTTP 200 OK en las tres páginas sin errores 404.

================================================================================
BITÁCORA - RUEDA LIBRE | COTIZADOR INTERACTIVO v0.2
Repositorio: ruedalibre-retos-del-curso-html (equivalente a rueda-libre)
Rama: feature/rl-cotizador-condicionales
Archivo principal: js/main.js (ejecutado desde paginas/tarifas.html)
Suite automatizada: js/pruebas.js/pruebas-cotizador.js
Fecha de pruebas y capturas: 28/12/2026
Fecha de registro en bitácora: 29/12/2026
================================================================================

1. QUÉ SE AGREGÓ HOY (PASOS 1 A 5 Y REQUISITOS TÉCNICOS)
Se convirtió el cotizador de consola v0.1 en un cotizador interactivo v0.2 en
js/main.js, encapsulado en IIFE con 'use strict', sin uso de var y protegido con
guardia de ruta esRutaDeTarifas() para abrir los cuadros prompt() y alert()
únicamente en paginas/tarifas.html (en index.html y reservas.html solo carga
la tabla de consulta en consola).

- Paso 1 | Entradas y normalización:
  Lee con prompt() los 4 datos obligatorios (tipo de bicicleta, plan, cantidad y
  día de la semana) más el dato opcional de promoción 3 (¿hoy cumples años?).
  Todo texto pasa por normalizarTexto(), que aplica trim(), toLowerCase(),
  descomposición Unicode NFD (elimina tildes) y colapso de espacios repetidos.
  También admite alias frecuentes ("hora" para "1 hora" y "media dia" para
  "medio día").

- Paso 2 | Validación de cantidades:
  parsearCantidad() aplica validación en dos capas:
  1) Filtro PATRON_ENTERO_POSITIVO (/^\d+$/) que descarta entradas no numéricas,
     vacías, signos, decimales, espacios internos o notación científica.
  2) Conversión con Number() seguida de comprobaciones con Number.isNaN(),
     Number.isInteger(), Number.isSafeInteger() y rango de negocio de 1 a 6
     bicicletas (MAX_CANTIDAD_BICICLETAS = 6, alineado con reservas.html).
  Las entradas no numéricas, menores que 1 (0, negativos) o mayores que 6
  emiten un mensaje con console.warn() y alert(), sin romper ni detener el menú
  (el flujo usa continue para volver al inicio del ciclo).
  Nota técnica: para textos como "abc" o "NaN", el filtro regex rechaza antes de
  Number(), mientras Number.isNaN() actúa como defensa en profundidad.

- Paso 3 | Selección de tarifa con switch:
  obtenerTarifaUnitaria() utiliza switch anidado (switch sobre tipoNormalizado
  con un switch interno sobre planNormalizado) para cubrir las 9 combinaciones
  (3 tipos x 3 planes):
  * Urbana:    1 hora $10.000 | medio día $30.000 | día completo $50.000
  * Montaña:   1 hora $15.000 | medio día $45.000 | día completo $70.000
  * Eléctrica: 1 hora $25.000 | medio día $70.000 | día completo $110.000
  Se conserva console.table(tablaTarifas) (main.js:47) para consulta rápida.

- Paso 4 | Promociones con condicionales y operador ternario:
  calcularPromocion() evalúa las promociones monetarias excluyentes con
  if / else if / else:
  * Martes 2x1 en urbanas: calcula unidadesAPagar = Math.ceil(cantidad / 2) y
    descuento = subtotal - (unidadesAPagar * tarifaUnitaria). Con 1 unidad el
    descuento es $0 e informa que puede llevar una segunda urbana sin costo.
  * 20 % de descuento en eléctricas de lunes a jueves: aplica
    Math.round(subtotal * DESCUENTO_ELECTRICA) con DESCUENTO_ELECTRICA = 0.2.
    El martes no se mezcla con el 2x1 y de viernes a domingo el descuento es $0.
  * Beneficio de cumpleaños (acumulable): operador ternario sobre esCumpleanos
    para incluir o no el recorrido guiado gratis sin alterar el total monetario.

- Paso 5 | Menú repetible con do...while:
  Todo el flujo vive dentro de un ciclo do...while (accionUsuario !== 'salir').
  Al finalizar cada cotización, el usuario puede presionar Aceptar (u otra
  respuesta) para cotizar nuevamente, escribir "salir" (en el menú inicial o
  final) o pulsar Cancelar (null) para cerrar limpiamente. Las cancelaciones en
  pasos intermedios muestran aviso y regresan al inicio del menú.

- Conceptos técnicos practicados (REQ):
  prompt, Number, if/else, switch anidado, operador ternario, do...while y
  validación (toLowerCase, regex, Number.isNaN, console.warn, guardia de ruta).
  Al abrir paginas/tarifas.html cada cotización muestra exactamente el mismo
  resumen (tarifa unitaria, subtotal, promoción, descuento aplicado, total a
  pagar y cumpleaños) tanto en alert() como en consola (main.js:473).

2. CUMPLIMIENTO DE CRITERIOS (CHECK)
- [OK] Las 3 tarifas x 3 planes (9 combinaciones) se calculan correctamente
       (confirmado en console.table y en la suite de Node.js).
- [OK] Martes + 3 urbanas por 1 hora = $20.000
       (subtotal $30.000, pagas Math.ceil(3 / 2) = 2 unidades, descuento $10.000).
- [OK] Miércoles + 1 eléctrica día completo = $88.000
       (subtotal $110.000, 20 % de descuento = $22.000).
- [OK] Una entrada inválida no detiene el menú
       (probado para tipo, plan, cantidad no numérica / < 1 / > 6, día,
       cumpleaños y botón Cancelar en los 6 puntos de prompt()).

3. EVIDENCIAS GRÁFICAS (3 CAPTURAS EN js/capturas/)
- js/capturas/primer-debugger-cotizador.png
  VS Code Run and Debug (configuración "Depurar Rueda Libre (tarifas.html)",
  Live Server puerto 5500, rama feature/rl-cotizador-condicionales) pausado en
  js/main.js línea 454 (beneficioCumple).
  Entradas: urbana | 1 hora | 3 | martes | si.
  Variables > Block y Watch verifican: cantidad = 3, Number.isNaN(cantidad) =
  false, MAX_CANTIDAD_BICICLETAS = 6, DESCUENTO_ELECTRICA = 0.2,
  diaNormalizado = 'martes', subtotal = 30000, descuento = 10000,
  promocionAplicada = 'Martes 2x1 en urbanas (pagas 2 de 3)' y
  esCumpleanos = true.
  Nota: unidadesAPagar aparece con ReferenceError en Watch porque su alcance
  pertenece al bloque if de calcularPromocion(), no es un fallo de ejecución.

- js/capturas/resultado-primer-debugger.png
  Debug Console de VS Code tras reanudar la ejecución anterior (main.js:473).
  Muestra el resumen completo del Criterio 1 con cumpleaños:
  Tarifa unitaria $10.000 | Subtotal $30.000 | Descuento $10.000 |
  TOTAL A PAGAR: $20.000 | Recorrido guiado GRATIS incluido por tu cumpleaños.
  Watch muestra "not available" porque la ejecución ya salió del marco pausado.

- js/capturas/consola-web-cotizador.png
  Brave en http://127.0.0.1:5500/paginas/tarifas.html con DevTools Console
  abierta (No Issues, 0 errores en rojo). Muestra "Rueda Libre JS v0.2 cargado"
  (main.js:3), console.table con las 9 tarifas (main.js:47), inicio del
  cotizador (main.js:320) y dos cotizaciones consecutivas dentro del mismo ciclo
  do...while (main.js:473):
  1) eléctrica | día completo | 1 | miércoles | no
     Subtotal $110.000 | 20 % descuento ($22.000) | TOTAL A PAGAR: $88.000 |
     Cumpleaños: No aplica.
  2) urbana | 1 hora | 3 | martes | si
     Subtotal $30.000 | Martes 2x1 pagas 2 de 3 ($10.000) |
     TOTAL A PAGAR: $20.000 | Recorrido guiado GRATIS incluido por tu cumpleaños.

4. CÓMO SE PROBÓ
A. Depuración interactiva en VS Code + Live Server (puerto 5500) + Brave:
   - Se utilizó la configuración local .vscode/launch.json (no versionada en
     Git) sobre http://127.0.0.1:5500/paginas/tarifas.html.
   - Se configuraron breakpoints en js/main.js (líneas 172, 192, 260, 276, 316,
     386, 427, 454 y 488) para seguir lectura, validación, switch anidado,
     promociones, guardia de ruta, ternario y cierre do...while.
   - Además de las 3 capturas conservadas en js/capturas/, con ese mismo montaje
     de Variables, Watch y Debug Console se verificaron:
     * Línea 172 (parsearCantidad): entrada = '3', textoCantidad = '3',
       cantidad = 3, Number.isNaN(cantidad) = false, MAX_CANTIDAD_BICICLETAS = 6
       y carga en Closure de las 9 tarifas y los 4 patrones regex.
     * Línea 427 (validación de cumpleaños): normalizarCumpleanos('si') = true.
     * Línea 454 + consola/alert (caso de control en lunes): urbana | 1 hora |
       3 | lunes (sin promoción monetaria). Subtotal $30.000, promoción
       "Ninguna", descuento $0 y total $30.000 (verificado con cumpleaños = "no"
       en alert de Brave y con cumpleaños = "si" en Debug Console).
     * Línea 454 + consola (Criterio 2 en miércoles sin tildes): electrica |
       dia completo | 1 | miercoles | no -> normalizado a 'miércoles', subtotal
       110000, descuento 22000, total 88000 y esCumpleanos = false.

B. Suite automatizada de límites en Node.js:
   - Comando en PowerShell: node js\pruebas.js\pruebas-cotizador.js
   - Resultado: 43 aprobadas | 0 fallidas.
   - Cobertura verificada:
     * Matriz base 3 x 3 (incluidas eléctrica viernes $25.000, sábado $70.000 y
       domingo $110.000).
     * Promo 1 (martes 2x1 urbanas): cantidades pares e impares en medio día y
       día completo, y caso límite de 1 unidad (descuento $0 + aviso informativo).
     * Promo 2 (20 % eléctricas): los 7 días de la semana (lunes a jueves con
       20 % sin mezclarse con 2x1; viernes a domingo sin descuento).
     * Promo 3 (cumpleaños): acumulada con Promo 1, con Promo 2 y sin descuento.
     * Flota válida (1 a 6) y tope máximo (6 bicicletas) en eléctrica 20 %,
       montaña sin promo y urbana con cumpleaños.
     * Rechazo sin romper el menú para 7, 07, 007, valores mayores a 6 y trampas
       numéricas de JavaScript.
     * Normalización extrema: descomposición NFD, espacios internos, tabs,
       mayúsculas, ceros a la izquierda y alias ("hora", "dia completo").
     * Resiliencia: entradas inválidas en tipo, plan, día y cumpleaños con
       console.warn y recuperación del menú, más botón Cancelar (null) en los 6
       puntos de prompt().

5. ENTREGABLE Y NOTAS FINALES
- Nota de nomenclatura: la guía de la actividad menciona el repositorio como
  rueda-libre y el archivo bitacora.txt; en este proyecto corresponden a
  ruedalibre-retos-del-curso-html y bitacoras.txt.
- Consistencia visual detectada: en paginas/tarifas.html la tabla HTML rotula
  "Media día (4h)" mientras console.table en js/main.js imprime "Medio Día";
  normalizarPlan() acepta ambas variantes sin afectar los cálculos.
- Archivos versionados en feature/rl-cotizador-condicionales (sin .vscode/):
  js/main.js, js/pruebas.js/pruebas-cotizador.js, js/capturas/*.png,
  bitacoras.txt

================================================================================
BITÁCORA - RUEDA LIBRE | COTIZADOR EN FUNCIONES PURAS v0.3
Repositorio: ruedalibre-retos-del-curso-html (equivalente a rueda-libre)
Rama: feature/rl-cotizador-funciones
Archivo principal: js/main.js
Commit sugerido: refactor(cotizador): separa reglas en funciones puras
Fecha de pruebas y registro en bitácora: 30/12/2026
================================================================================

1. QUÉ SE AGREGÓ HOY (PASOS 1 A 5 Y REQUISITOS TÉCNICOS)
Se refactorizó el cotizador de Rueda Libre de v0.2 a v0.3 bajo el paradigma
"una función por regla, una regla por función", encapsulado en una IIFE con
'use strict'. Las únicas constantes fuera de funciones son las 9 tarifas base,
y se expuso una única API pública congelada en window.ruedaLibre (y
module.exports para Node.js): obtenerTarifa, aplicarPromocion, cotizar,
formatearPesos, obtenerTextoPromocion y ejecutarAserciones.

- Paso 1 | Funciones puras por regla (nombres en verbo):
  * obtenerTarifa(tipo, plan): normaliza entradas y retorna la tarifa unitaria
    (o 0 si no existe).
  * aplicarPromocion(subtotal, tipo, dia, cantidad): aplica las reglas de
    martes 2x1 en urbanas y 20 % de descuento en eléctricas (lunes a jueves),
    retornando el total redondeado al final (o null ante datos inválidos).
  * cotizar(tipo, plan, cantidad = 1, dia = 'lunes'): orquesta tarifa y
    promoción normalizando cada entrada una sola vez. Es pura: solo retorna el
    total numérico y no imprime.
  * formatearPesos(valor): formatea moneda con separador de miles usando un
    ciclo while y template literal (sin Intl), alineando el redondeo con
    Math.round() nativo de JavaScript.

- Paso 2 | Parámetros por defecto (Defaults):
  cotizar() define cantidad = 1 y dia = 'lunes' por defecto.

- Paso 3 | Aislamiento de scope:
  Todas las variables temporales y funciones auxiliares viven encapsuladas en
  la IIFE. Se implementó verificarSinFugas() con snapshot de Reflect.ownKeys()
  antes y después de asignar window.ruedaLibre para comprobar que no se filtren
  propiedades al scope global.

- Paso 4 | Pruebas con console.assert:
  Se agregaron 10 aserciones internas en ejecutarAserciones(): los 6 casos del
  día 2, 3 casos de borde corregidos y 1 verificación real de scope sin fugas.

- Paso 5 | Limpieza y correcciones de bordes:
  * ejecutarMenu() ahora delega el cálculo del total a cotizar(), reutiliza
    helpers normalizados para armar el resumen visual y centraliza la lectura
    y validación de prompt() en solicitarEntrada().
  * obtenerTextoPromocion(tipo, dia, cantidad): decide el texto del 2x1 por
    cantidad >= 2 para evitar resultados incorrectos si un caller externo pasa 0.
  * multiplicarYRedondearFraccion(): calcula 2x1 y 20 % por cociente y resto
    para evitar pérdida de precisión float64 cerca de Number.MAX_SAFE_INTEGER.
  * Se agregó setTimeout(..., 100) al lanzar ejecutarMenu() en el navegador para
    que paginas/tarifas.html se renderice completa antes de mostrar prompt().

2. COMPATIBILIDAD CON HTML
- paginas/reservas.html:
  * Se actualizaron los atributos value de <select id="duracion"> a "1 hora",
    "medio día" y "día completo" para coincidir con normalizarPlan().
  * Se envolvió el script inline de validación Bootstrap en DOMContentLoaded
    para asegurar que window.ruedaLibre ya esté cargado cuando se conecte.
- index.html y paginas/tarifas.html: sin cambios en su lógica ni contenido.
- Favicon: se indicó agregar <link rel="icon" type="image/png" ...> apuntando a
  LogotipocircularRuedaLibre.png en el <head> de las tres páginas para eliminar
  el error 404 de /favicon.ico sin convertir a formato .ico.

3. CUMPLIMIENTO DE CRITERIOS (CHECK)
- [OK] cotizar retorna el total y no imprime (es pura).
- [OK] Las 6 aserciones (10 en total) pasan sin mensajes de error en consola.
- [OK] No hay código duplicado del cálculo en el menú.
- [OK] El menú sigue funcionando igual en paginas/tarifas.html.

4. EVIDENCIAS Y RESULTADOS DE PRUEBAS
A. Pruebas en Node.js:
   - Comando: node .\main-gemini.js
     Resultado: Aserciones internas: 10 aprobadas, 0 fallidas. Exit code: 0.
   - Comando: $env:ARCHIVO='main-gemini.js'; node --test .\pruebas-objetivas.test.js
     Resultado: 12 pruebas aprobadas, 0 fallidas (96.2436 ms).

B. Pruebas en navegador real (Brave + Live Server en paginas/tarifas.html):
   - Se confirmó "Rueda Libre JS v0.3 cargado" (main.js:747), renderización
     completa de la página (sin pantalla negra) y 0 fallos de console.assert.
   - Caso A (urbana | 1 hora | 3 | martes | si):
     Subtotal $30.000 | Descuento $10.000 (Martes 2x1, pagas 2 de 3) |
     TOTAL A PAGAR: $20.000 | Recorrido guiado GRATIS incluido por tu cumpleaños.
   - Caso B (eléctrica | medio día | 2 | miércoles | no):
     Subtotal $140.000 | Descuento $28.000 (20 %) |
     TOTAL A PAGAR: $112.000 | Cumpleaños: No aplica.
   - Caso C (montaña | día completo | 4 | sábado | no):
     Subtotal $280.000 | Promoción Ninguna | Descuento $0 |
     TOTAL A PAGAR: $280.000 | Cumpleaños: No aplica.
   - Caso borde máximo (eléctrica | día completo | 6 | domingo | no):
     Subtotal $660.000 | Promoción Ninguna | Descuento $0 |
     TOTAL A PAGAR: $660.000 | Cumpleaños: No aplica.
   - Validación temprana: entradas inválidas (plan "1" y tipo "") mostraron
     console.warn y alert() sin romper el flujo, permitiendo continuar hasta
     cancelar.

     
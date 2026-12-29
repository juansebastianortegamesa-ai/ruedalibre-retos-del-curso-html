'use strict';

// =============================================================================
// RUEDA LIBRE - Suite de pruebas automatizadas para js/main.js (v0.2)
// Ubicacion: js/pruebas-JS/pruebas-cotizador.js
// Ejecucion desde la raiz del repo (PowerShell):
//   node js/pruebas-JS/pruebas-cotizador.js
// =============================================================================

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Sube un nivel desde js/pruebas-JS/ hacia js/ y carga main.js
const rutaScript = path.join(__dirname, '..', 'main.js');

if (!fs.existsSync(rutaScript)) {
  throw new Error(
    `No se encontro main.js en: ${rutaScript}\nVerifica que este archivo este dentro de js/pruebas-JS/.`
  );
}

const codigoMain = fs.readFileSync(rutaScript, 'utf8');
const MAX_CANTIDAD_BICICLETAS = 6;
const TABLA_ESPERADA = {
  Urbana: {
    '1 Hora': 10_000,
    'Medio Día': 30_000,
    'Día Completo': 50_000,
  },
  Montaña: {
    '1 Hora': 15_000,
    'Medio Día': 45_000,
    'Día Completo': 70_000,
  },
  Eléctrica: {
    '1 Hora': 25_000,
    'Medio Día': 70_000,
    'Día Completo': 110_000,
  },
};

function formatearPesos(monto) {
  return `$${monto.toLocaleString('es-CO')}`;
}

/**
 * Ejecuta el archivo real js/main.js en un contexto V8 aislado que simula
 * window, prompt, alert y console del navegador.
 */
function ejecutarCotizador({
  pathname = '/paginas/tarifas.html',
  incluirWindow = true,
  respuestas = [],
} = {}) {
  const cola = [...respuestas];
  const logs = [];
  const warns = [];
  const alerts = [];
  let tablaMostrada = null;
  let promptsLanzados = 0;

  const sandbox = {
    prompt: () => {
      promptsLanzados += 1;
      if (cola.length === 0) {
        throw new Error(
          'Se agotaron las respuestas simuladas de prompt() (posible bucle infinito).'
        );
      }
      return cola.shift();
    },
    alert: (mensaje) => {
      alerts.push(String(mensaje));
    },
    console: {
      log: (...args) => logs.push(args.join(' ')),
      warn: (...args) => warns.push(args.join(' ')),
      table: (dato) => {
        tablaMostrada = dato;
      },
    },
  };

  if (incluirWindow) {
    sandbox.window = { location: { pathname } };
  }

  const clavesAntes = Object.keys(sandbox).sort();

  vm.runInNewContext(codigoMain, sandbox, {
    filename: 'js/main.js',
    timeout: 2000,
  });

  const clavesDespues = Object.keys(sandbox).sort();

  return {
    logs,
    warns,
    alerts,
    tablaMostrada,
    promptsLanzados,
    respuestasRestantes: cola.length,
    clavesAntes,
    clavesDespues,
  };
}

/**
 * Verifica linea por linea todos los campos del resumen y confirma que
 * alert y console.log emitieron exactamente el mismo texto sin valores rotos.
 */
function verificarResumenExacto(resultado, indiceAlert, esperado) {
  assert.ok(
    indiceAlert < resultado.alerts.length,
    `Falta alert en indice ${indiceAlert}; total recibidos: ${resultado.alerts.length}`
  );

  const texto = resultado.alerts[indiceAlert];
  assert.ok(!texto.includes('NaN'), `Resumen contiene NaN:\n${texto}`);
  assert.ok(!texto.includes('undefined'), `Resumen contiene undefined:\n${texto}`);
  assert.ok(!texto.includes('Infinity'), `Resumen contiene Infinity:\n${texto}`);
  assert.ok(!texto.includes('null'), `Resumen contiene null:\n${texto}`);

  const lineas = texto.split('\n');
  const paresEsperados = [
    ['Bicicleta', esperado.bicicleta],
    ['Plan', esperado.plan],
    ['Cantidad', String(esperado.cantidad)],
    ['Día', esperado.dia],
    ['Tarifa unitaria', formatearPesos(esperado.tarifaUnitaria)],
    ['Subtotal', formatearPesos(esperado.subtotal)],
    ['Promoción', esperado.promocion],
    ['Descuento aplicado', formatearPesos(esperado.descuento)],
    ['TOTAL A PAGAR', formatearPesos(esperado.total)],
    ['Cumpleaños', esperado.cumpleanos],
  ];

  for (const [etiqueta, valor] of paresEsperados) {
    const lineaEsperada = `${etiqueta}: ${valor}`;
    assert.ok(
      lineas.includes(lineaEsperada),
      `No se encontro la linea exacta "${lineaEsperada}" en:\n${texto}`
    );
  }

  assert.ok(
    resultado.logs.includes(texto),
    'El resumen exacto mostrado en alert tambien debe imprimirse en console.log'
  );
}

let aprobadas = 0;
let fallidas = 0;

function probar(nombre, fn) {
  try {
    fn();
    aprobadas += 1;
    console.log(`[PASS] ${nombre}`);
  } catch (error) {
    fallidas += 1;
    console.error(`[FAIL] ${nombre}\n       Causa: ${error.message}`);
  }
}

console.log(`\nEjecutando pruebas contra: ${rutaScript}\n`);

// =============================================================================
// 1. CONTRATO GENERAL, ENCAPSULACION Y GUARDIA DE RUTA
// =============================================================================
probar('Tabla v0.1 y cero fugas al objeto global en entorno aislado', () => {
  const r = ejecutarCotizador({ pathname: '/index.html', respuestas: [] });
  assert.deepEqual(
    JSON.parse(JSON.stringify(r.tablaMostrada)),
    TABLA_ESPERADA,
    'console.table(tablaTarifas) no coincide con los 9 valores oficiales de v0.1'
  );
  assert.ok(
    r.logs.includes('Rueda Libre JS v0.2 cargado'),
    'Debe registrar el mensaje inicial de carga v0.2'
  );
  assert.deepEqual(
    r.clavesDespues,
    r.clavesAntes,
    'js/main.js no debe filtrar variables al objeto global'
  );
});

const rutasInactivas = [
  { etiqueta: 'index.html', pathname: '/index.html', incluirWindow: true },
  { etiqueta: 'raiz /', pathname: '/', incluirWindow: true },
  { etiqueta: 'paginas/reservas.html', pathname: '/paginas/reservas.html', incluirWindow: true },
  { etiqueta: 'falso positivo mis-tarifas-viejas.html', pathname: '/paginas/mis-tarifas-viejas.html', incluirWindow: true },
  { etiqueta: 'falso positivo /tarifas/reservas.html', pathname: '/tarifas/reservas.html', incluirWindow: true },
  { etiqueta: 'sin objeto window', pathname: '', incluirWindow: false },
];

for (const caso of rutasInactivas) {
  probar(`Guardia de ruta inactiva: ${caso.etiqueta}`, () => {
    const r = ejecutarCotizador({
      pathname: caso.pathname,
      incluirWindow: caso.incluirWindow,
      respuestas: [],
    });
    assert.strictEqual(r.promptsLanzados, 0, 'No debe lanzar prompt fuera de tarifas');
    assert.strictEqual(r.alerts.length, 0, 'No debe lanzar alert fuera de tarifas');
    assert.strictEqual(r.warns.length, 0, 'No debe emitir warnings fuera de tarifas');
    assert.notStrictEqual(r.tablaMostrada, null, 'Debe seguir mostrando tablaTarifas');
  });
}

const rutasActivas = [
  { etiqueta: '/paginas/tarifas.html', pathname: '/paginas/tarifas.html' },
  { etiqueta: 'subruta GitHub Pages', pathname: '/ruedalibre-retos-del-curso-html/paginas/tarifas.html' },
  { etiqueta: 'mayusculas /PAGINAS/TARIFAS.HTML', pathname: '/PAGINAS/TARIFAS.HTML' },
  { etiqueta: 'query y hash', pathname: '/paginas/tarifas.html?promo=1#tabla-bicis' },
  { etiqueta: 'ruta limpia /paginas/tarifas', pathname: '/paginas/tarifas' },
  { etiqueta: 'ruta limpia con barra /paginas/tarifas/', pathname: '/paginas/tarifas/' },
  { etiqueta: 'ruta local Windows con backslashes', pathname: 'C:\\repo\\paginas\\tarifas.html' },
];

for (const caso of rutasActivas) {
  probar(`Guardia de ruta activa: ${caso.etiqueta}`, () => {
    const r = ejecutarCotizador({ pathname: caso.pathname, respuestas: ['salir'] });
    assert.strictEqual(r.promptsLanzados, 1, 'Debe abrir el menu en tarifas');
    assert.strictEqual(r.warns.length, 0, 'Salir al inicio no debe emitir warnings');
    assert.strictEqual(r.alerts.length, 0, 'Salir al inicio no debe mostrar alert');
  });
}

// =============================================================================
// 2. CASOS NORMALES (criterios obligatorios, matriz 3x3 y promociones)
// =============================================================================
probar('Criterio obligatorio 1: Martes + 3 urbanas 1 hora = $20.000 (descuento $10.000)', () => {
  const r = ejecutarCotizador({
    respuestas: ['urbana', '1 hora', '3', 'martes', 'no', 'salir'],
  });
  assert.strictEqual(r.warns.length, 0);
  assert.strictEqual(r.alerts.length, 1);
  verificarResumenExacto(r, 0, {
    bicicleta: 'urbana',
    plan: '1 hora',
    cantidad: 3,
    dia: 'martes',
    tarifaUnitaria: 10_000,
    subtotal: 30_000,
    promocion: 'Martes 2x1 en urbanas (pagas 2 de 3)',
    descuento: 10_000,
    total: 20_000,
    cumpleanos: 'No aplica',
  });
});

probar('Criterio obligatorio 2: Miercoles + 1 electrica dia completo = $88.000 (descuento $22.000)', () => {
  const r = ejecutarCotizador({
    respuestas: ['eléctrica', 'día completo', '1', 'miércoles', 'no', 'salir'],
  });
  assert.strictEqual(r.warns.length, 0);
  assert.strictEqual(r.alerts.length, 1);
  verificarResumenExacto(r, 0, {
    bicicleta: 'eléctrica',
    plan: 'día completo',
    cantidad: 1,
    dia: 'miércoles',
    tarifaUnitaria: 110_000,
    subtotal: 110_000,
    promocion: '20 % de descuento en eléctricas (lunes a jueves)',
    descuento: 22_000,
    total: 88_000,
    cumpleanos: 'No aplica',
  });
});

const matrizTarifas = [
  { tipo: 'urbana', plan: '1 hora', dia: 'lunes', tarifa: 10_000 },
  { tipo: 'urbana', plan: 'medio día', dia: 'lunes', tarifa: 30_000 },
  { tipo: 'urbana', plan: 'día completo', dia: 'lunes', tarifa: 50_000 },
  { tipo: 'montaña', plan: '1 hora', dia: 'martes', tarifa: 15_000 },
  { tipo: 'montaña', plan: 'medio día', dia: 'miércoles', tarifa: 45_000 },
  { tipo: 'montaña', plan: 'día completo', dia: 'jueves', tarifa: 70_000 },
  { tipo: 'eléctrica', plan: '1 hora', dia: 'viernes', tarifa: 25_000 },
  { tipo: 'eléctrica', plan: 'medio día', dia: 'sábado', tarifa: 70_000 },
  { tipo: 'eléctrica', plan: 'día completo', dia: 'domingo', tarifa: 110_000 },
];

for (const caso of matrizTarifas) {
  probar(`Matriz base: ${caso.tipo} / ${caso.plan} (${caso.dia}) = ${formatearPesos(caso.tarifa)}`, () => {
    const r = ejecutarCotizador({
      respuestas: [caso.tipo, caso.plan, '1', caso.dia, 'no', 'salir'],
    });
    assert.strictEqual(r.warns.length, 0);
    assert.strictEqual(r.alerts.length, 1);
    verificarResumenExacto(r, 0, {
      bicicleta: caso.tipo,
      plan: caso.plan,
      cantidad: 1,
      dia: caso.dia,
      tarifaUnitaria: caso.tarifa,
      subtotal: caso.tarifa,
      promocion: 'Ninguna',
      descuento: 0,
      total: caso.tarifa,
      cumpleanos: 'No aplica',
    });
  });
}

probar('Promo 1 (Martes 2x1 urbanas) en medio dia y dia completo con cantidades pares e impares', () => {
  const rMedio = ejecutarCotizador({
    respuestas: ['urbana', 'medio día', '2', 'martes', 'no', 'salir'],
  });
  verificarResumenExacto(rMedio, 0, {
    bicicleta: 'urbana',
    plan: 'medio día',
    cantidad: 2,
    dia: 'martes',
    tarifaUnitaria: 30_000,
    subtotal: 60_000,
    promocion: 'Martes 2x1 en urbanas (pagas 1 de 2)',
    descuento: 30_000,
    total: 30_000,
    cumpleanos: 'No aplica',
  });

  const rCompleto = ejecutarCotizador({
    respuestas: ['urbana', 'día completo', '5', 'martes', 'no', 'salir'],
  });
  verificarResumenExacto(rCompleto, 0, {
    bicicleta: 'urbana',
    plan: 'día completo',
    cantidad: 5,
    dia: 'martes',
    tarifaUnitaria: 50_000,
    subtotal: 250_000,
    promocion: 'Martes 2x1 en urbanas (pagas 3 de 5)',
    descuento: 100_000,
    total: 150_000,
    cumpleanos: 'No aplica',
  });
});

probar('Promo 3 (Cumpleanos) se acumula con Promo 1, con Promo 2 y sin descuento monetario', () => {
  const r1 = ejecutarCotizador({
    respuestas: ['urbana', '1 hora', '4', 'martes', 'si', 'salir'],
  });
  verificarResumenExacto(r1, 0, {
    bicicleta: 'urbana',
    plan: '1 hora',
    cantidad: 4,
    dia: 'martes',
    tarifaUnitaria: 10_000,
    subtotal: 40_000,
    promocion: 'Martes 2x1 en urbanas (pagas 2 de 4)',
    descuento: 20_000,
    total: 20_000,
    cumpleanos: 'Recorrido guiado GRATIS incluido por tu cumpleaños',
  });

  const r2 = ejecutarCotizador({
    respuestas: ['eléctrica', 'medio día', '2', 'jueves', 'sí', 'salir'],
  });
  verificarResumenExacto(r2, 0, {
    bicicleta: 'eléctrica',
    plan: 'medio día',
    cantidad: 2,
    dia: 'jueves',
    tarifaUnitaria: 70_000,
    subtotal: 140_000,
    promocion: '20 % de descuento en eléctricas (lunes a jueves)',
    descuento: 28_000,
    total: 112_000,
    cumpleanos: 'Recorrido guiado GRATIS incluido por tu cumpleaños',
  });

  const r3 = ejecutarCotizador({
    respuestas: ['montaña', '1 hora', '1', 'domingo', 'si', 'salir'],
  });
  verificarResumenExacto(r3, 0, {
    bicicleta: 'montaña',
    plan: '1 hora',
    cantidad: 1,
    dia: 'domingo',
    tarifaUnitaria: 15_000,
    subtotal: 15_000,
    promocion: 'Ninguna',
    descuento: 0,
    total: 15_000,
    cumpleanos: 'Recorrido guiado GRATIS incluido por tu cumpleaños',
  });
});

// =============================================================================
// 3. CASOS LIMITE (fronteras de dias, rango 1..6 y rechazo > 6 bicicletas)
// =============================================================================
probar('Limite Promo 1: Martes con 1 urbana aplica descuento $0 e informa promo disponible', () => {
  const r = ejecutarCotizador({
    respuestas: ['urbana', '1 hora', '1', 'martes', 'no', 'salir'],
  });
  verificarResumenExacto(r, 0, {
    bicicleta: 'urbana',
    plan: '1 hora',
    cantidad: 1,
    dia: 'martes',
    tarifaUnitaria: 10_000,
    subtotal: 10_000,
    promocion: 'Martes 2x1 disponible (lleva una segunda urbana sin costo extra)',
    descuento: 0,
    total: 10_000,
    cumpleanos: 'No aplica',
  });
});

const fronteraDiasElectrica = [
  { dia: 'lunes', aplica: true },
  { dia: 'martes', aplica: true },
  { dia: 'miércoles', aplica: true },
  { dia: 'jueves', aplica: true },
  { dia: 'viernes', aplica: false },
  { dia: 'sábado', aplica: false },
  { dia: 'domingo', aplica: false },
];

for (const caso of fronteraDiasElectrica) {
  probar(`Limite dias electrica: ${caso.dia} (${caso.aplica ? '20 %' : 'sin descuento'})`, () => {
    const r = ejecutarCotizador({
      respuestas: ['eléctrica', '1 hora', '1', caso.dia, 'no', 'salir'],
    });
    assert.strictEqual(r.warns.length, 0);
    verificarResumenExacto(r, 0, {
      bicicleta: 'eléctrica',
      plan: '1 hora',
      cantidad: 1,
      dia: caso.dia,
      tarifaUnitaria: 25_000,
      subtotal: 25_000,
      promocion: caso.aplica ? '20 % de descuento en eléctricas (lunes a jueves)' : 'Ninguna',
      descuento: caso.aplica ? 5_000 : 0,
      total: caso.aplica ? 20_000 : 25_000,
      cumpleanos: 'No aplica',
    });
  });
}

probar('Limite flota (1 a 6): todas las cantidades validas en urbanas martes 2x1', () => {
  for (let cantidad = 1; cantidad <= MAX_CANTIDAD_BICICLETAS; cantidad += 1) {
    const r = ejecutarCotizador({
      respuestas: ['urbana', '1 hora', String(cantidad), 'martes', 'no', 'salir'],
    });
    const unidadesAPagar = Math.ceil(cantidad / 2);
    const subtotal = cantidad * 10_000;
    const descuento = subtotal - unidadesAPagar * 10_000;
    const total = subtotal - descuento;
    const promocion =
      descuento > 0
        ? `Martes 2x1 en urbanas (pagas ${unidadesAPagar} de ${cantidad})`
        : 'Martes 2x1 disponible (lleva una segunda urbana sin costo extra)';

    assert.strictEqual(r.warns.length, 0, `Cantidad valida ${cantidad} no debe emitir warn`);
    assert.strictEqual(r.alerts.length, 1);
    verificarResumenExacto(r, 0, {
      bicicleta: 'urbana',
      plan: '1 hora',
      cantidad,
      dia: 'martes',
      tarifaUnitaria: 10_000,
      subtotal,
      promocion,
      descuento,
      total,
      cumpleanos: 'No aplica',
    });
  }
});

probar('Limite maximo (6 bicicletas): electrica 20 %, montana sin promo y urbana con cumpleanos', () => {
  const rElectrica = ejecutarCotizador({
    respuestas: ['eléctrica', 'día completo', '6', 'jueves', 'no', 'salir'],
  });
  assert.strictEqual(rElectrica.warns.length, 0);
  verificarResumenExacto(rElectrica, 0, {
    bicicleta: 'eléctrica',
    plan: 'día completo',
    cantidad: 6,
    dia: 'jueves',
    tarifaUnitaria: 110_000,
    subtotal: 660_000,
    promocion: '20 % de descuento en eléctricas (lunes a jueves)',
    descuento: 132_000,
    total: 528_000,
    cumpleanos: 'No aplica',
  });

  const rMontana = ejecutarCotizador({
    respuestas: ['montaña', 'día completo', '6', 'domingo', 'no', 'salir'],
  });
  assert.strictEqual(rMontana.warns.length, 0);
  verificarResumenExacto(rMontana, 0, {
    bicicleta: 'montaña',
    plan: 'día completo',
    cantidad: 6,
    dia: 'domingo',
    tarifaUnitaria: 70_000,
    subtotal: 420_000,
    promocion: 'Ninguna',
    descuento: 0,
    total: 420_000,
    cumpleanos: 'No aplica',
  });

  const rUrbanaCumple = ejecutarCotizador({
    respuestas: ['urbana', 'día completo', '6', 'martes', 'si', 'salir'],
  });
  assert.strictEqual(rUrbanaCumple.warns.length, 0);
  verificarResumenExacto(rUrbanaCumple, 0, {
    bicicleta: 'urbana',
    plan: 'día completo',
    cantidad: 6,
    dia: 'martes',
    tarifaUnitaria: 50_000,
    subtotal: 300_000,
    promocion: 'Martes 2x1 en urbanas (pagas 3 de 6)',
    descuento: 150_000,
    total: 150_000,
    cumpleanos: 'Recorrido guiado GRATIS incluido por tu cumpleaños',
  });
});

probar('Limite maximo excedido: rechaza 7, 07, 007 y mayores a 6 sin romper el menu', () => {
  const cantidadesExcedidas = [
    '7',
    '07',
    '007',
    '8',
    '10',
    '100',
    '101',
    '1000',
    '81883629588',
    '81883629589',
  ];
  const respuestas = [];
  for (const excedida of cantidadesExcedidas) {
    respuestas.push('eléctrica', 'día completo', excedida);
  }
  respuestas.push('eléctrica', '1 hora', '006', 'lunes', 'no', 'salir');

  const r = ejecutarCotizador({ respuestas });
  assert.strictEqual(
    r.warns.length,
    cantidadesExcedidas.length,
    `Esperaba ${cantidadesExcedidas.length} warnings y hubo ${r.warns.length}`
  );
  assert.strictEqual(
    r.alerts.length,
    cantidadesExcedidas.length + 1,
    'Debe emitir 1 alerta de error por cada cantidad > 6 y 1 resumen final valido'
  );
  for (let i = 0; i < cantidadesExcedidas.length; i += 1) {
    assert.ok(
      r.warns[i].includes('entre 1 y 6'),
      `El warning para "${cantidadesExcedidas[i]}" debe indicar el rango 1 y 6: ${r.warns[i]}`
    );
    assert.ok(
      r.alerts[i].includes('entre 1 y 6'),
      `El alert para "${cantidadesExcedidas[i]}" debe indicar el rango 1 y 6: ${r.alerts[i]}`
    );
  }

  verificarResumenExacto(r, cantidadesExcedidas.length, {
    bicicleta: 'eléctrica',
    plan: '1 hora',
    cantidad: 6,
    dia: 'lunes',
    tarifaUnitaria: 25_000,
    subtotal: 150_000,
    promocion: '20 % de descuento en eléctricas (lunes a jueves)',
    descuento: 30_000,
    total: 120_000,
    cumpleanos: 'No aplica',
  });
});

// =============================================================================
// 4. CASOS BORDE (normalizacion Unicode, trampas de Number(), cancelaciones)
// =============================================================================
probar('Normalizacion extrema: NFD descompuesto, espacios internos, tabs, mayusculas y alias', () => {
  const r = ejecutarCotizador({
    respuestas: [
      '  ELE\u0301CTRICA\t', '  MEDIA   DIA  ', '  03 ', '  MIE\u0301RCOLES ', '  SI\u0301 ',
      '',
      '  montan\u0303a ', ' 1\tHORA ', '1', '  sa\u0301bado ', '  No ',
      '  SALIR\t ',
    ],
  });
  assert.strictEqual(r.warns.length, 0, 'No debe rechazar entradas validas con NFD ni espacios extra');
  assert.strictEqual(r.alerts.length, 2);

  verificarResumenExacto(r, 0, {
    bicicleta: 'eléctrica',
    plan: 'medio día',
    cantidad: 3,
    dia: 'miércoles',
    tarifaUnitaria: 70_000,
    subtotal: 210_000,
    promocion: '20 % de descuento en eléctricas (lunes a jueves)',
    descuento: 42_000,
    total: 168_000,
    cumpleanos: 'Recorrido guiado GRATIS incluido por tu cumpleaños',
  });

  verificarResumenExacto(r, 1, {
    bicicleta: 'montaña',
    plan: '1 hora',
    cantidad: 1,
    dia: 'sábado',
    tarifaUnitaria: 15_000,
    subtotal: 15_000,
    promocion: 'Ninguna',
    descuento: 0,
    total: 15_000,
    cumpleanos: 'No aplica',
  });
});

probar('Alias "hora" y "dia completo" con espacios multiples y ceros a la izquierda', () => {
  const r = ejecutarCotizador({
    respuestas: ['urbana', '  hora ', '001', 'lunes', 'no', 'otra', 'urbana', 'dia   completo', '002', 'martes', 'no', 'salir'],
  });
  assert.strictEqual(r.warns.length, 0);
  assert.strictEqual(r.alerts.length, 2);
  verificarResumenExacto(r, 0, {
    bicicleta: 'urbana',
    plan: '1 hora',
    cantidad: 1,
    dia: 'lunes',
    tarifaUnitaria: 10_000,
    subtotal: 10_000,
    promocion: 'Ninguna',
    descuento: 0,
    total: 10_000,
    cumpleanos: 'No aplica',
  });
  verificarResumenExacto(r, 1, {
    bicicleta: 'urbana',
    plan: 'día completo',
    cantidad: 2,
    dia: 'martes',
    tarifaUnitaria: 50_000,
    subtotal: 100_000,
    promocion: 'Martes 2x1 en urbanas (pagas 1 de 2)',
    descuento: 50_000,
    total: 50_000,
    cumpleanos: 'No aplica',
  });
});

probar('Trampas de cantidad en JS rechazadas sin romper el ciclo do...while', () => {
  const cantidadesInvalidas = [
    '',
    '   \t\n ',
    '0',
    '000',
    '-0',
    '-1',
    '-100',
    '0.99',
    '1.0001',
    '1.5',
    '3.0',
    '3.',
    '+3',
    '1e2',
    '1e309',
    '0x10',
    '0b10',
    '0o10',
    '1,5',
    '1_000',
    '3 bicis',
    'abc',
    'Infinity',
    '-Infinity',
    'NaN',
    '99999999999999999999',
  ];

  const respuestas = [];
  for (const invalida of cantidadesInvalidas) {
    respuestas.push('urbana', '1 hora', invalida);
  }
  respuestas.push('urbana', '1 hora', '1', 'lunes', 'no', 'salir');

  const r = ejecutarCotizador({ respuestas });
  assert.strictEqual(
    r.warns.length,
    cantidadesInvalidas.length,
    `Esperaba ${cantidadesInvalidas.length} warnings y hubo ${r.warns.length}`
  );
  assert.strictEqual(
    r.alerts.length,
    cantidadesInvalidas.length + 1,
    'Debe emitir 1 alert por cada error y 1 resumen final valido'
  );
  verificarResumenExacto(r, cantidadesInvalidas.length, {
    bicicleta: 'urbana',
    plan: '1 hora',
    cantidad: 1,
    dia: 'lunes',
    tarifaUnitaria: 10_000,
    subtotal: 10_000,
    promocion: 'Ninguna',
    descuento: 0,
    total: 10_000,
    cumpleanos: 'No aplica',
  });
});

probar('Entradas invalidas en tipo, plan, dia y cumpleanos emiten warn y recuperan el menu', () => {
  const r = ejecutarCotizador({
    respuestas: [
      '',
      '   ',
      'patineta',
      'urbana', '',
      'urbana', '2 horas',
      'urbana', 'semanal',
      'urbana', '1 hora', '1', '',
      'urbana', '1 hora', '1', 'festivo',
      'urbana', '1 hora', '1', 'lunes', '',
      'urbana', '1 hora', '1', 'lunes', '   ',
      'urbana', '1 hora', '1', 'lunes', 'quizas',
      'urbana', '1 hora', '1', 'lunes', '1',
      'urbana', '1 hora', '1', 'lunes', 'true',
      'montaña', 'día completo', '1', 'viernes', 'no',
      'salir',
    ],
  });
  assert.strictEqual(r.warns.length, 13, `Esperaba 13 warnings y hubo ${r.warns.length}`);
  assert.strictEqual(r.alerts.length, 14, '13 alertas de error + 1 resumen valido');
  verificarResumenExacto(r, 13, {
    bicicleta: 'montaña',
    plan: 'día completo',
    cantidad: 1,
    dia: 'viernes',
    tarifaUnitaria: 70_000,
    subtotal: 70_000,
    promocion: 'Ninguna',
    descuento: 0,
    total: 70_000,
    cumpleanos: 'No aplica',
  });
});

probar('Boton Cancelar (null) en cada uno de los 6 puntos de prompt()', () => {
  const rPaso1 = ejecutarCotizador({ respuestas: [null] });
  assert.strictEqual(rPaso1.warns.length, 0);
  assert.strictEqual(rPaso1.alerts.length, 0);
  assert.strictEqual(rPaso1.promptsLanzados, 1);

  const rPasosMedios = ejecutarCotizador({
    respuestas: [
      'urbana', null,
      'urbana', '1 hora', null,
      'urbana', '1 hora', '1', null,
      'urbana', '1 hora', '1', 'lunes', null,
      'urbana', '1 hora', '1', 'lunes', 'no', null,
    ],
  });
  assert.strictEqual(rPasosMedios.warns.length, 4, 'Cancelar en pasos 2..5 debe emitir 4 warnings');
  assert.strictEqual(rPasosMedios.alerts.length, 5, '4 alertas de cancelacion + 1 resumen final');
  assert.strictEqual(rPasosMedios.respuestasRestantes, 0, 'Cancelar en menu final debe cerrar limpio');
  verificarResumenExacto(rPasosMedios, 4, {
    bicicleta: 'urbana',
    plan: '1 hora',
    cantidad: 1,
    dia: 'lunes',
    tarifaUnitaria: 10_000,
    subtotal: 10_000,
    promocion: 'Ninguna',
    descuento: 0,
    total: 10_000,
    cumpleanos: 'No aplica',
  });
});

console.log('\n========================================');
console.log(`Resultado: ${aprobadas} aprobadas | ${fallidas} fallidas`);
console.log('========================================\n');

if (fallidas > 0) {
  process.exitCode = 1;
}
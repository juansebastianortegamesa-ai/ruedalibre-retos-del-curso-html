(() => {
  'use strict';

  // Unicas constantes fuera de funciones: las 9 tarifas base
  const tarifaUrbanaHora = 10000;
  const tarifaUrbanaMedioDia = 30000;
  const tarifaUrbanaDiaCompleto = 50000;

  const tarifaMontanaHora = 15000;
  const tarifaMontanaMedioDia = 45000;
  const tarifaMontanaDiaCompleto = 70000;

  const tarifaElectricaHora = 25000;
  const tarifaElectricaMedioDia = 70000;
  const tarifaElectricaDiaCompleto = 110000;

  function obtenerMaxCantidad() {
    return 6;
  }

  function normalizarCero(valor) {
    return valor === 0 ? 0 : valor;
  }

  function mostrarTablaTarifas() {
    const tablaTarifas = {
      Urbana: {
        '1 Hora': tarifaUrbanaHora,
        'Medio Día': tarifaUrbanaMedioDia,
        'Día Completo': tarifaUrbanaDiaCompleto,
      },
      Montaña: {
        '1 Hora': tarifaMontanaHora,
        'Medio Día': tarifaMontanaMedioDia,
        'Día Completo': tarifaMontanaDiaCompleto,
      },
      Eléctrica: {
        '1 Hora': tarifaElectricaHora,
        'Medio Día': tarifaElectricaMedioDia,
        'Día Completo': tarifaElectricaDiaCompleto,
      },
    };

    console.table(tablaTarifas);
  }

  function normalizarTexto(texto) {
    const patronDiacriticos = /[\u0300-\u036f]/g;
    const patronEspacios = /\s+/g;

    return texto
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(patronDiacriticos, '')
      .replace(patronEspacios, ' ');
  }

  function esRutaDeTarifas() {
    if (
      typeof window === 'undefined' ||
      !window.location ||
      typeof window.location.pathname !== 'string'
    ) {
      return false;
    }

    const patronRutaTarifas = /(?:^|\/)tarifas(?:\.html)?\/?$/;
    const rutaLimpia = window.location.pathname
      .replace(/\\/g, '/')
      .split('?')[0]
      .split('#')[0]
      .toLowerCase();

    return patronRutaTarifas.test(rutaLimpia);
  }

  // Formatea pesos con separador de miles usando ciclo while y template literal
  // (en la semana 3 se cambiara por Intl).
  // Alinea el redondeo con Math.round() nativo de JS (-0.5 -> $0, -1.5 -> -$1).
  function formatearPesos(valor) {
    if (!Number.isFinite(valor) || Math.abs(valor) > Number.MAX_SAFE_INTEGER) {
      return 'Valor no disponible';
    }

    const redondeado = Math.round(valor);
    const entero = Math.abs(redondeado);
    const signo = redondeado < 0 ? '-' : '';
    let digitos = String(entero);
    let grupos = '';

    while (digitos.length > 3) {
      grupos = `.${digitos.slice(-3)}${grupos}`;
      digitos = digitos.slice(0, -3);
    }

    return `${signo}$${digitos}${grupos}`;
  }

  function normalizarTipoBicicleta(entrada) {
    if (typeof entrada !== 'string') {
      return null;
    }

    switch (normalizarTexto(entrada)) {
      case 'urbana':
        return 'urbana';
      case 'montana':
        return 'montaña';
      case 'electrica':
        return 'eléctrica';
      default:
        return null;
    }
  }

  // Conserva los alias de v0.2 ('hora' y 'media dia') por compatibilidad con el menu anterior
  function normalizarPlan(entrada) {
    if (typeof entrada !== 'string') {
      return null;
    }

    switch (normalizarTexto(entrada)) {
      case '1 hora':
      case 'hora':
        return '1 hora';
      case 'medio dia':
      case 'media dia':
        return 'medio día';
      case 'dia completo':
        return 'día completo';
      default:
        return null;
    }
  }

  function normalizarDia(entrada) {
    if (typeof entrada !== 'string') {
      return null;
    }

    switch (normalizarTexto(entrada)) {
      case 'lunes':
        return 'lunes';
      case 'martes':
        return 'martes';
      case 'miercoles':
        return 'miércoles';
      case 'jueves':
        return 'jueves';
      case 'viernes':
        return 'viernes';
      case 'sabado':
        return 'sábado';
      case 'domingo':
        return 'domingo';
      default:
        return null;
    }
  }

  function normalizarCumpleanos(entrada) {
    if (typeof entrada !== 'string') {
      return null;
    }

    const valor = normalizarTexto(entrada);
    if (valor === 'si') {
      return true;
    }
    if (valor === 'no') {
      return false;
    }
    return null;
  }

  function esCantidadValida(cantidad) {
    return (
      Number.isInteger(cantidad) &&
      cantidad >= 1 &&
      cantidad <= obtenerMaxCantidad()
    );
  }

  function parsearCantidad(entrada) {
    if (typeof entrada !== 'string') {
      return null;
    }

    const patronEnteroPositivo = /^\d+$/;
    const textoCantidad = entrada.trim();
    if (!patronEnteroPositivo.test(textoCantidad)) {
      return null;
    }

    const cantidad = Number(textoCantidad);
    return esCantidadValida(cantidad) ? cantidad : null;
  }

  function buscarTarifaNormalizada(tipoNormalizado, planNormalizado) {
    switch (tipoNormalizado) {
      case 'urbana':
        switch (planNormalizado) {
          case '1 hora':
            return tarifaUrbanaHora;
          case 'medio día':
            return tarifaUrbanaMedioDia;
          case 'día completo':
            return tarifaUrbanaDiaCompleto;
          default:
            return 0;
        }

      case 'montaña':
        switch (planNormalizado) {
          case '1 hora':
            return tarifaMontanaHora;
          case 'medio día':
            return tarifaMontanaMedioDia;
          case 'día completo':
            return tarifaMontanaDiaCompleto;
          default:
            return 0;
        }

      case 'eléctrica':
        switch (planNormalizado) {
          case '1 hora':
            return tarifaElectricaHora;
          case 'medio día':
            return tarifaElectricaMedioDia;
          case 'día completo':
            return tarifaElectricaDiaCompleto;
          default:
            return 0;
        }

      default:
        return 0;
    }
  }

  // Regla 1: tarifa unitaria por tipo y plan (retorna 0 si no existe)
  function obtenerTarifa(tipo, plan) {
    const tipoNormalizado = normalizarTipoBicicleta(tipo);
    if (tipoNormalizado === null) {
      return 0;
    }

    const planNormalizado = normalizarPlan(plan);
    if (planNormalizado === null) {
      return 0;
    }

    return buscarTarifaNormalizada(tipoNormalizado, planNormalizado);
  }

  function esPromoMartesUrbana(tipoNormalizado, diaNormalizado) {
    return tipoNormalizado === 'urbana' && diaNormalizado === 'martes';
  }

  function esPromoElectrica(tipoNormalizado, diaNormalizado) {
    return (
      tipoNormalizado === 'eléctrica' &&
      (diaNormalizado === 'lunes' ||
        diaNormalizado === 'martes' ||
        diaNormalizado === 'miércoles' ||
        diaNormalizado === 'jueves')
    );
  }

  function calcularUnidadesAPagar(cantidad) {
    return Math.ceil(cantidad / 2);
  }

  // Calcula Math.round((valor * numerador) / denominador) por cociente y resto
  // para evitar perdida de precision float64 cerca de Number.MAX_SAFE_INTEGER.
  function multiplicarYRedondearFraccion(valor, numerador, denominador) {
    const entero = Math.trunc(valor);
    const fraccion = valor - entero;
    const resto = entero % denominador;
    const cociente = (entero - resto) / denominador;
    const parteEntera = cociente * numerador;
    const ajuste = Math.round((resto * numerador + fraccion * numerador) / denominador);

    return normalizarCero(parteEntera + ajuste);
  }

  function calcularTotalPromo2x1(subtotal, cantidad) {
    if (cantidad === 1) {
      return normalizarCero(Math.round(subtotal));
    }
    if (cantidad % 2 === 0) {
      return multiplicarYRedondearFraccion(subtotal, 1, 2);
    }
    return multiplicarYRedondearFraccion(
      subtotal,
      calcularUnidadesAPagar(cantidad),
      cantidad
    );
  }

  function aplicarDescuentoElectrica(subtotal) {
    // 1 - 20 % = 4 / 5 exacto via cociente y resto
    return multiplicarYRedondearFraccion(subtotal, 4, 5);
  }

  function calcularTotalConPromocion(subtotal, tipoNormalizado, diaNormalizado, cantidad) {
    if (esPromoMartesUrbana(tipoNormalizado, diaNormalizado)) {
      return calcularTotalPromo2x1(subtotal, cantidad);
    }

    if (esPromoElectrica(tipoNormalizado, diaNormalizado)) {
      return aplicarDescuentoElectrica(subtotal);
    }

    return normalizarCero(Math.round(subtotal));
  }

  // Regla 2: aplica promocion sobre subtotal exacto y redondea al final
  // (retorna null si algun dato es invalido)
  function aplicarPromocion(subtotal, tipo, dia, cantidad) {
    if (
      !Number.isFinite(subtotal) ||
      subtotal < 0 ||
      subtotal > Number.MAX_SAFE_INTEGER ||
      !esCantidadValida(cantidad)
    ) {
      return null;
    }

    const tipoNormalizado = normalizarTipoBicicleta(tipo);
    const diaNormalizado = normalizarDia(dia);
    if (tipoNormalizado === null || diaNormalizado === null) {
      return null;
    }

    return calcularTotalConPromocion(subtotal, tipoNormalizado, diaNormalizado, cantidad);
  }

  function construirTextoPromocion(tipoNormalizado, diaNormalizado, cantidad) {
    if (esPromoMartesUrbana(tipoNormalizado, diaNormalizado)) {
      return cantidad >= 2
        ? `Martes 2x1 en urbanas (pagas ${calcularUnidadesAPagar(cantidad)} de ${cantidad})`
        : 'Martes 2x1 disponible (lleva una segunda urbana sin costo extra)';
    }

    if (esPromoElectrica(tipoNormalizado, diaNormalizado)) {
      return '20 % de descuento en eléctricas (lunes a jueves)';
    }

    return 'Ninguna';
  }

  function obtenerTextoPromocion(tipo, dia, cantidad) {
    if (!esCantidadValida(cantidad)) {
      return 'Ninguna';
    }

    const tipoNormalizado = normalizarTipoBicicleta(tipo);
    const diaNormalizado = normalizarDia(dia);
    if (tipoNormalizado === null || diaNormalizado === null) {
      return 'Ninguna';
    }

    return construirTextoPromocion(tipoNormalizado, diaNormalizado, cantidad);
  }

  // Orquesta tarifa -> promocion normalizando cada entrada una sola vez.
  // Funcion pura: retorna el total y no imprime.
  function cotizar(tipo, plan, cantidad = 1, dia = 'lunes') {
    if (!esCantidadValida(cantidad)) {
      return null;
    }

    const tipoNormalizado = normalizarTipoBicicleta(tipo);
    const planNormalizado = normalizarPlan(plan);
    const diaNormalizado = normalizarDia(dia);
    if (tipoNormalizado === null || planNormalizado === null || diaNormalizado === null) {
      return null;
    }

    const tarifaUnitaria = buscarTarifaNormalizada(tipoNormalizado, planNormalizado);
    if (tarifaUnitaria === 0) {
      return null;
    }

    return calcularTotalConPromocion(
      tarifaUnitaria * cantidad,
      tipoNormalizado,
      diaNormalizado,
      cantidad
    );
  }

  function construirResumen({
    tipoNormalizado,
    planNormalizado,
    cantidad,
    diaNormalizado,
    tarifaUnitaria,
    subtotal,
    promocionAplicada,
    descuento,
    total,
    beneficioCumple,
  }) {
    return `===== RESUMEN DE COTIZACIÓN - RUEDA LIBRE =====
Bicicleta: ${tipoNormalizado}
Plan: ${planNormalizado}
Cantidad: ${cantidad}
Día: ${diaNormalizado}
Tarifa unitaria: ${formatearPesos(tarifaUnitaria)}
Subtotal: ${formatearPesos(subtotal)}
Promoción: ${promocionAplicada}
Descuento aplicado: ${formatearPesos(descuento)}
TOTAL A PAGAR: ${formatearPesos(total)}
Cumpleaños: ${beneficioCumple}
===============================================`;
  }

  function capturarEstadoGlobal() {
    const tieneGlobalThis = typeof globalThis !== 'undefined';
    const tieneWindow = typeof window !== 'undefined';

    return {
      tieneGlobalThis,
      tieneWindow,
      mismoObjetoGlobal: tieneGlobalThis && tieneWindow && globalThis === window,
      clavesGlobal: tieneGlobalThis ? new Set(Reflect.ownKeys(globalThis)) : null,
      clavesWindow: tieneWindow ? new Set(Reflect.ownKeys(window)) : null,
    };
  }

  function obtenerPropiedadesNuevas(objeto, clavesIniciales, clavesPermitidas) {
    const filtradas = [];

    for (const clave of Reflect.ownKeys(objeto)) {
      if (!clavesIniciales.has(clave) && !clavesPermitidas.has(clave)) {
        filtradas.push(clave);
      }
    }

    return filtradas;
  }

  function verificarSinFugas(estadoGlobalInicial) {
    const permitidasSoloVacio = new Set();
    const permitidasApi = new Set(['ruedaLibre']);

    if (estadoGlobalInicial.tieneGlobalThis) {
      const permitidasGlobal = estadoGlobalInicial.mismoObjetoGlobal
        ? permitidasApi
        : permitidasSoloVacio;
      const fugasGlobal = obtenerPropiedadesNuevas(
        globalThis,
        estadoGlobalInicial.clavesGlobal,
        permitidasGlobal
      );
      if (fugasGlobal.length > 0) {
        return false;
      }
    }

    if (estadoGlobalInicial.tieneWindow) {
      const fugasWindow = obtenerPropiedadesNuevas(
        window,
        estadoGlobalInicial.clavesWindow,
        permitidasApi
      );
      if (fugasWindow.length > 0) {
        return false;
      }
    }

    return true;
  }

  // 6 casos del dia 2 + 3 casos limite corregidos + 1 verificacion real de scope (10 console.assert)
  function ejecutarAserciones(lanzarEnFallo = false, verificarScope = () => true) {
    let total = 0;
    const fallos = [];

    function registrar(condicion, mensaje) {
      total += 1;
      if (!condicion) {
        fallos.push(mensaje);
      }
      return condicion;
    }

    console.assert(
      registrar(cotizar('urbana', '1 hora', 2, 'martes') === 10000, 'martes 2x1 par'),
      'martes 2x1 par'
    );
    console.assert(
      registrar(cotizar('urbana', '1 hora', 3, 'martes') === 20000, 'martes 2x1 impar'),
      'martes 2x1 impar'
    );
    console.assert(
      registrar(cotizar('eléctrica', '1 hora') === 20000, 'defaults: lunes aplica 20 %'),
      'defaults: lunes aplica 20 %'
    );
    console.assert(
      registrar(cotizar('eléctrica', 'medio día', 2, 'miércoles') === 112000, '20 % miércoles'),
      '20 % miércoles'
    );
    console.assert(
      registrar(cotizar('eléctrica', '1 hora', 2, 'viernes') === 50000, 'viernes sin descuento'),
      'viernes sin descuento'
    );
    console.assert(
      registrar(cotizar('montaña', 'día completo', 2, 'martes') === 140000, 'montaña no tiene promo'),
      'montaña no tiene promo'
    );
    console.assert(
      registrar(
        obtenerTextoPromocion('urbana', 'martes', 2, 0) ===
          'Martes 2x1 en urbanas (pagas 1 de 2)',
        'texto 2x1 depende de cantidad >= 2 aunque pasen descuento 0'
      ),
      'texto 2x1 depende de cantidad >= 2 aunque pasen descuento 0'
    );
    console.assert(
      registrar(
        aplicarPromocion(9007199254740989, 'urbana', 'martes', 5) === 5404319552844593,
        '2x1 con cantidad 5 exacto cerca de MAX_SAFE_INTEGER'
      ),
      '2x1 con cantidad 5 exacto cerca de MAX_SAFE_INTEGER'
    );
    console.assert(
      registrar(formatearPesos(-0.5) === '$0', 'formatearPesos alinea -0.5 con Math.round nativo'),
      'formatearPesos alinea -0.5 con Math.round nativo'
    );
    console.assert(
      registrar(
        verificarScope(),
        'el modulo no agrega propiedades globales distintas de window.ruedaLibre'
      ),
      'el modulo no agrega propiedades globales distintas de window.ruedaLibre'
    );

    if (fallos.length > 0 && lanzarEnFallo) {
      throw new Error(
        `Fallaron ${fallos.length} de ${total} aserciones: ${fallos.join(' | ')}`
      );
    }

    return { total, fallos };
  }

  function solicitarEntrada({ mensaje, validar, construirMensajeError, etapa }) {
    const entrada = prompt(mensaje);

    if (entrada === null || entrada === undefined) {
      console.warn(`Cotización cancelada al ${etapa}.`);
      alert('Operación cancelada. Volviendo al menú principal.');
      return null;
    }

    const valorValidado = validar(entrada);
    if (valorValidado === null) {
      const mensajeError = construirMensajeError(entrada);
      console.warn(mensajeError, 'Valor recibido:', entrada);
      alert(mensajeError);
      return null;
    }

    return valorValidado;
  }

  function ejecutarMenu() {
    if (typeof prompt !== 'function' || typeof alert !== 'function') {
      return;
    }

    const maxCantidad = obtenerMaxCantidad();
    console.log('=== Cotizador Interactivo de Rueda Libre v0.3 iniciado ===');

    let accionUsuario = '';

    do {
      const entradaTipo = prompt(
        'Rueda Libre - Cotizador v0.3\n' +
          'Ingresa el tipo de bicicleta (urbana, montaña, eléctrica)\n' +
          "o escribe 'salir' para terminar:"
      );

      if (entradaTipo === null || entradaTipo === undefined) {
        accionUsuario = 'salir';
        console.log('Cotizador cancelado por el usuario.');
        break;
      }

      if (typeof entradaTipo === 'string' && normalizarTexto(entradaTipo) === 'salir') {
        accionUsuario = 'salir';
        console.log('Sesión del cotizador finalizada.');
        break;
      }

      const tipoNormalizado = normalizarTipoBicicleta(entradaTipo);
      if (tipoNormalizado === null) {
        const mensajeTipo = `Tipo de bicicleta inválido: "${entradaTipo}". Opciones: urbana, montaña, eléctrica.`;
        console.warn(mensajeTipo);
        alert(mensajeTipo);
        continue;
      }

      const planNormalizado = solicitarEntrada({
        mensaje: 'Ingresa el plan (1 hora, medio día, día completo):',
        validar: normalizarPlan,
        construirMensajeError: (entrada) =>
          `Plan inválido: "${entrada}". Opciones: 1 hora, medio día, día completo.`,
        etapa: 'solicitar el plan',
      });
      if (planNormalizado === null) {
        continue;
      }

      const cantidad = solicitarEntrada({
        mensaje: `Ingresa la cantidad de bicicletas (entero entre 1 y ${maxCantidad}):`,
        validar: parsearCantidad,
        construirMensajeError: () =>
          `Entrada inválida: la cantidad debe ser un número entero entre 1 y ${maxCantidad}.`,
        etapa: 'solicitar la cantidad',
      });
      if (cantidad === null) {
        continue;
      }

      const diaNormalizado = solicitarEntrada({
        mensaje:
          'Ingresa el día de la semana (lunes, martes, miércoles, jueves, viernes, sábado, domingo):',
        validar: normalizarDia,
        construirMensajeError: (entrada) =>
          `Día inválido: "${entrada}". Usa un día entre lunes y domingo.`,
        etapa: 'solicitar el día',
      });
      if (diaNormalizado === null) {
        continue;
      }

      const esCumpleanos = solicitarEntrada({
        mensaje: '¿Hoy cumples años? (si / no):',
        validar: normalizarCumpleanos,
        construirMensajeError: (entrada) =>
          `Respuesta inválida: "${entrada}". Escribe "si" o "no".`,
        etapa: 'consultar cumpleaños',
      });
      if (esCumpleanos === null) {
        continue;
      }

      // Total delegado en cotizar(); los helpers normalizados evitan re-normalizar para el desglose visual
      const total = cotizar(tipoNormalizado, planNormalizado, cantidad, diaNormalizado);
      if (total === null) {
        const mensajeCalculo = 'No se pudo calcular la cotización con los datos ingresados.';
        console.warn(mensajeCalculo);
        alert(mensajeCalculo);
        continue;
      }

      const tarifaUnitaria = buscarTarifaNormalizada(tipoNormalizado, planNormalizado);
      const subtotal = tarifaUnitaria * cantidad;
      const descuento = subtotal - total;
      const promocionAplicada = construirTextoPromocion(
        tipoNormalizado,
        diaNormalizado,
        cantidad
      );
      const beneficioCumple = esCumpleanos
        ? 'Recorrido guiado GRATIS incluido por tu cumpleaños'
        : 'No aplica';

      const resumen = construirResumen({
        tipoNormalizado,
        planNormalizado,
        cantidad,
        diaNormalizado,
        tarifaUnitaria,
        subtotal,
        promocionAplicada,
        descuento,
        total,
        beneficioCumple,
      });

      console.log(resumen);
      alert(resumen);

      const respuestaMenu = prompt(
        '¿Deseas realizar otra cotización?\n' +
          "Escribe 'salir' para terminar, o presiona Aceptar para hacer otra cotización:"
      );
      accionUsuario =
        respuestaMenu === null || respuestaMenu === undefined
          ? 'salir'
          : typeof respuestaMenu === 'string'
            ? normalizarTexto(respuestaMenu)
            : '';
    } while (accionUsuario !== 'salir');

    console.log('Gracias por usar el cotizador de Rueda Libre.');
  }

  function crearApi(verificarScope) {
    return Object.freeze({
      obtenerTarifa,
      aplicarPromocion,
      cotizar,
      formatearPesos,
      obtenerTextoPromocion,
      ejecutarAserciones: (lanzarEnFallo = false) =>
        ejecutarAserciones(lanzarEnFallo, verificarScope),
    });
  }

  function iniciar() {
    const estadoGlobalInicial = capturarEstadoGlobal();
    let sinFugasAlCargar = false;
    const api = crearApi(() => sinFugasAlCargar);
    const esNavegador = typeof window !== 'undefined';
    const tieneCommonJs = typeof module !== 'undefined' && Boolean(module.exports);
    const esEjecucionPrincipalNode =
      tieneCommonJs &&
      typeof require !== 'undefined' &&
      require.main === module;
    const esImportadoComoModulo =
      tieneCommonJs &&
      typeof require !== 'undefined' &&
      require.main !== module;

    if (esNavegador) {
      window.ruedaLibre = api;
    }

    if (tieneCommonJs) {
      module.exports = api;
    }

    sinFugasAlCargar = verificarSinFugas(estadoGlobalInicial);

    if (esImportadoComoModulo || (!esNavegador && !esEjecucionPrincipalNode)) {
      return;
    }

    console.log('Rueda Libre JS v0.3 cargado');
    mostrarTablaTarifas();
    sinFugasAlCargar = verificarSinFugas(estadoGlobalInicial);
    const resultadoPruebas = ejecutarAserciones(
      esEjecucionPrincipalNode,
      () => sinFugasAlCargar
    );

    if (esEjecucionPrincipalNode) {
      const aprobadas = resultadoPruebas.total - resultadoPruebas.fallos.length;
      console.log(
        `Aserciones internas: ${aprobadas} aprobadas, ${resultadoPruebas.fallos.length} fallidas.`
      );
      return;
    }

    if (!esRutaDeTarifas()) {
      return;
    }

    if (typeof document !== 'undefined' && typeof setTimeout === 'function') {
      setTimeout(() => {
        ejecutarMenu();
      }, 100);
      return;
    }

    ejecutarMenu();
  }

  iniciar();
})();
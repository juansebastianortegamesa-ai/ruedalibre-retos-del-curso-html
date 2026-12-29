(() => {
  'use strict';
  console.log('Rueda Libre JS v0.2 cargado');
  
  //constantes//
  const tarifaUrbanaHora = 10_000;
  const tarifaUrbanaMedioDia = 30_000;
  const tarifaUrbanaDiaCompleto = 50_000;

  // Bicicleta de Montaña//
  const tarifaMontanaHora = 15_000;
  const tarifaMontanaMedioDia = 45_000;
  const tarifaMontanaDiaCompleto = 70_000;

  // Bicicleta Eléctrica//
  const tarifaElectricaHora = 25_000;
  const tarifaElectricaMedioDia = 70_000;
  const tarifaElectricaDiaCompleto = 110_000;

  // Constantes de negocio y seguridad numerica (evitan numeros magicos)
  const DESCUENTO_ELECTRICA = 0.2;
  const MAX_CANTIDAD_BICICLETAS = 6;
  const PATRON_ENTERO_POSITIVO = /^\d+$/;
  const PATRON_DIACRITICOS = /[\u0300-\u036f]/g;
  const PATRON_ESPACIOS = /\s+/g;
  const PATRON_RUTA_TARIFAS = /(?:^|\/)tarifas(?:\.html)?\/?$/;

  // Tabla de tarifas conservada de v0.1 para consulta rapida en consola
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

  // esto pa normalizar el texto//
  function normalizarTexto(texto) {
    return texto
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(PATRON_DIACRITICOS, '')
      .replace(PATRON_ESPACIOS, ' ');
  }

  //esto sirve para comprobar la ruta de tarifas//
  function esRutaDeTarifas() {
    if (
      typeof window === 'undefined' ||
      !window.location ||
      typeof window.location.pathname !== 'string'
    ) {
      return false;
    }

    const rutaLimpia = window.location.pathname
      .replace(/\\/g, '/')
      .split('?')[0]
      .split('#')[0]
      .toLowerCase();

    return PATRON_RUTA_TARIFAS.test(rutaLimpia);
  }

  function formatearPesos(monto) {
    return `$${monto.toLocaleString('es-CO')}`;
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

// este sirve para validar las cantidades ingresadas como positivos y descarta todo lo que no sea un numero entero positivo//
  function parsearCantidad(entrada) {
    if (typeof entrada !== 'string') {
      return null;
    }

    const textoCantidad = entrada.trim();
    if (!PATRON_ENTERO_POSITIVO.test(textoCantidad)) {
      return null;
    }

    const cantidad = Number(textoCantidad);

    
    if (
      Number.isNaN(cantidad) ||
      !Number.isInteger(cantidad) ||
      !Number.isSafeInteger(cantidad) ||
      cantidad < 1 ||
      cantidad > MAX_CANTIDAD_BICICLETAS
    ) {
      return null;
    }

    return cantidad;
  }

  /**
   * Selecciona la tarifa unitaria con switch anidado (3 tipos x 3 planes).
   */
  function obtenerTarifaUnitaria(tipoNormalizado, planNormalizado) {
    let tarifaUnitaria = 0;

   
    switch (tipoNormalizado) {
      case 'urbana':
        switch (planNormalizado) {
          case '1 hora':
            tarifaUnitaria = tarifaUrbanaHora;
            break;
          case 'medio día':
            tarifaUnitaria = tarifaUrbanaMedioDia;
            break;
          case 'día completo':
            tarifaUnitaria = tarifaUrbanaDiaCompleto;
            break;
          default:
            tarifaUnitaria = 0;
            break;
        }
        break;

      case 'montaña':
        switch (planNormalizado) {
          case '1 hora':
            tarifaUnitaria = tarifaMontanaHora;
            break;
          case 'medio día':
            tarifaUnitaria = tarifaMontanaMedioDia;
            break;
          case 'día completo':
            tarifaUnitaria = tarifaMontanaDiaCompleto;
            break;
          default:
            tarifaUnitaria = 0;
            break;
        }
        break;

      case 'eléctrica':
        switch (planNormalizado) {
          case '1 hora':
            tarifaUnitaria = tarifaElectricaHora;
            break;
          case 'medio día':
            tarifaUnitaria = tarifaElectricaMedioDia;
            break;
          case 'día completo':
            tarifaUnitaria = tarifaElectricaDiaCompleto;
            break;
          default:
            tarifaUnitaria = 0;
            break;
        }
        break;

      default:
        tarifaUnitaria = 0;
        break;
    }

    return tarifaUnitaria;
  }

  //Evalua las promociones monetarias excluyentes mediante if / else if / else.*//
  function calcularPromocion(tipoNormalizado, diaNormalizado, cantidad, tarifaUnitaria, subtotal) {
    let descuento = 0;
    let promocionAplicada = 'Ninguna';

    // Promocion 1: Martes 2x1 en bicicletas urbanas
    if (tipoNormalizado === 'urbana' && diaNormalizado === 'martes') {
      
      const unidadesAPagar = Math.ceil(cantidad / 2);
      const totalConPromo = unidadesAPagar * tarifaUnitaria;
      descuento = subtotal - totalConPromo;
      promocionAplicada =
        descuento > 0
          ? `Martes 2x1 en urbanas (pagas ${unidadesAPagar} de ${cantidad})`
          : 'Martes 2x1 disponible (lleva una segunda urbana sin costo extra)';
    } else if (
      // Promocion 2: 20 % de descuento en electricas de lunes a jueves
      tipoNormalizado === 'eléctrica' &&
      (diaNormalizado === 'lunes' ||
        diaNormalizado === 'martes' ||
        diaNormalizado === 'miércoles' ||
        diaNormalizado === 'jueves')
    ) {
      
      descuento = Math.round(subtotal * DESCUENTO_ELECTRICA);
      promocionAplicada = '20 % de descuento en eléctricas (lunes a jueves)';
    } else {
      descuento = 0;
      promocionAplicada = 'Ninguna';
    }

    return { descuento, promocionAplicada };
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

  //  GUARDIA DE RUTA: el menu con prompt/alert solo se abre en paginas/tarifas.html
  const estaEnTarifas = esRutaDeTarifas();

  
  if (!estaEnTarifas) {
    return;
  }

  console.log('=== Cotizador Interactivo de Rueda Libre v0.2 iniciado ===');

  let accionUsuario = '';

  do {
    
    // PASO 1: TIPO DE BICICLETA (entrada, salida y validacion temprana)
    
    const entradaTipo = prompt(
      'Rueda Libre - Cotizador v0.2\n' +
        'Ingresa el tipo de bicicleta (urbana, montaña, eléctrica)\n' +
        "o escribe 'salir' para terminar:"
    );

    if (entradaTipo === null) {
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

    
    //PLAN (entrada y validacion temprana)
    const entradaPlan = prompt('Ingresa el plan (1 hora, medio día, día completo):');

    if (entradaPlan === null) {
      console.warn('Cotización cancelada al solicitar el plan.');
      alert('Operación cancelada. Volviendo al menú principal.');
      continue;
    }

    const planNormalizado = normalizarPlan(entradaPlan);
    if (planNormalizado === null) {
      const mensajePlan = `Plan inválido: "${entradaPlan}". Opciones: 1 hora, medio día, día completo.`;
      console.warn(mensajePlan);
      alert(mensajePlan);
      continue;
    }

    
    // PASO 3: CANTIDAD (conversion estricta y validacion segura)
    
    const entradaCantidad = prompt(
      `Ingresa la cantidad de bicicletas (entero entre 1 y ${MAX_CANTIDAD_BICICLETAS}):`
    );

    if (entradaCantidad === null) {
      console.warn('Cotización cancelada al solicitar la cantidad.');
      alert('Operación cancelada. Volviendo al menú principal.');
      continue;
    }

    const cantidad = parsearCantidad(entradaCantidad);
    if (cantidad === null) {
      const mensajeCantidad =
        `Entrada inválida: la cantidad debe ser un número entero entre 1 y ${MAX_CANTIDAD_BICICLETAS}.`;
      console.warn(mensajeCantidad, 'Valor recibido:', entradaCantidad);
      alert(mensajeCantidad);
      continue;
    }

  
    //DIA DE LA SEMANA (entrada y validacion temprana)//
    const entradaDia = prompt(
      'Ingresa el día de la semana (lunes, martes, miércoles, jueves, viernes, sábado, domingo):'
    );

    if (entradaDia === null) {
      console.warn('Cotización cancelada al solicitar el día.');
      alert('Operación cancelada. Volviendo al menú principal.');
      continue;
    }

    const diaNormalizado = normalizarDia(entradaDia);
    if (diaNormalizado === null) {
      const mensajeDia = `Día inválido: "${entradaDia}". Usa un día entre lunes y domingo.`;
      console.warn(mensajeDia);
      alert(mensajeDia);
      continue;
    }

    
    // PASO 5: CUMPLEAÑOS (promocion 3 del area de mercadeo)
    const entradaCumple = prompt('¿Hoy cumples años? (si / no):');

    if (entradaCumple === null) {
      console.warn('Cotización cancelada al consultar cumpleaños.');
      alert('Operación cancelada. Volviendo al menú principal.');
      continue;
    }

    const esCumpleanos = normalizarCumpleanos(entradaCumple);

    
    if (esCumpleanos === null) {
      const mensajeCumple = `Respuesta inválida: "${entradaCumple}". Escribe "si" o "no".`;
      console.warn(mensajeCumple);
      alert(mensajeCumple);
      continue;
    }

  
    //TARIFA, SUBTOTAL, PROMOCIONES Y TOTAL//
    const tarifaUnitaria = obtenerTarifaUnitaria(tipoNormalizado, planNormalizado);
    if (tarifaUnitaria === 0) {
      console.warn('No se pudo determinar la tarifa para los datos ingresados.');
      continue;
    }

    const subtotal = tarifaUnitaria * cantidad;
    const { descuento, promocionAplicada } = calcularPromocion(
      tipoNormalizado,
      diaNormalizado,
      cantidad,
      tarifaUnitaria,
      subtotal
    );
    const total = subtotal - descuento;

    // Promocion 3: Recorrido guiado gratis por cumpleanos (operador ternario)
   
    const beneficioCumple = esCumpleanos
      ? 'Recorrido guiado GRATIS incluido por tu cumpleaños'
      : 'No aplica';

    
    // PASO 7: SALIDA EN CONSOLA Y ALERT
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

    // Pregunta final para repetir o cerrar el menu do...while
    const respuestaMenu = prompt(
      '¿Deseas realizar otra cotización?\n' +
        "Escribe 'salir' para terminar, o presiona Aceptar para hacer otra cotización:"
    );
    accionUsuario =
      respuestaMenu === null
        ? 'salir'
        : typeof respuestaMenu === 'string'
          ? normalizarTexto(respuestaMenu)
          : '';
   
  } while (accionUsuario !== 'salir');

  console.log('Gracias por usar el cotizador de Rueda Libre.');
})();
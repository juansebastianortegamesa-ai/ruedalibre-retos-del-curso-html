console.log('Rueda Libre JS v0.1 cargado');

// tarifas//
// Bicicleta Urbana//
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

// 3 tablas//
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

// ejemplo //
const tipoBicicleta = 'eléctricas';
const planAlquiler = 'medio día';
let cantidad = 2;

const total = tarifaElectricaMedioDia * cantidad;

// 5. Impresión del resultado usando Template Literal y formato de miles
console.log(
  `${cantidad} bicicletas ${tipoBicicleta} por ${planAlquiler} = $${total.toLocaleString('es-CO')}`
);


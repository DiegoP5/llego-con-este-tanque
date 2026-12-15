/*
  CÓMO LEER ESTE ARCHIVO
  1. Convertimos lo que escribe la persona a números.
  2. Revisamos que los datos sirvan para calcular.
  3. Hacemos las cuentas.
  4. Mostramos la respuesta en el HTML.

  const guarda un valor que no vamos a reasignar; let permite reasignarlo.
  Una función es un conjunto de pasos con nombre que podemos volver a usar.
  Los parámetros son los datos que recibe; return entrega su respuesta.
  Un objeto agrupa datos con nombres: datos.litros lee la propiedad litros.
  Un arreglo es una lista: ["distancia", "litros", ...].
  if significa «si se cumple esto»; else significa «en caso contrario».
  === compara valores; = asigna un valor; !== significa «es distinto de».
  && significa «y»; || significa «o»; ! invierte una condición.
  condición ? valorSiSeCumple : valorSiNoSeCumple es un operador ternario.
  Los comentarios explican el código, pero no se ejecutan.
*/

// Activa reglas más estrictas para detectar errores comunes al programar.
"use strict";

// 1. CONVERTIR TEXTO EN NÚMEROS
// Los campos entregan texto: "3,5" todavía no es el número 3.5.
// Aceptamos punto o coma decimal, sin separadores de miles.
function convertirNumero(texto) {
  // trim quita espacios del principio y del final: " 3,5 " queda "3,5".
  const limpio = texto.trim();
  // Esta expresión regular revisa el formato de TODO el texto:
  // ^ inicio, \d+ uno o más dígitos, [.,] punto o coma, $ final.
  // El grupo final es opcional (?): acepta "3", "3,5" y "3.5".
  // Rechaza letras, signos y varios separadores. test devuelve true o false.
  // NaN significa que no se obtuvo un número válido.
  if (!/^\d+(?:[.,]\d+)?$/.test(limpio)) {
    return NaN;
  }
  // JavaScript usa punto decimal: replace cambia la coma y Number convierte.
  return Number(limpio.replace(",", "."));
}

// 2. VALIDAR LOS DATOS
// Devuelve un objeto con los errores. Si devuelve {}, no encontró errores.
function validarDatos(datos) {
  // Empezamos con una colección vacía de mensajes.
  const errores = {};

  // Number.isFinite descarta NaN e infinitos. La distancia debe ser positiva.
  if (
    !Number.isFinite(datos.distancia) ||
    datos.distancia <= 0 ||
    datos.distancia > 100000
  ) {
    errores.distancia = "Ingresá una distancia mayor que 0 y hasta 100.000 km.";
  }
  // Se permite cero litros: en ese caso la autonomía será cero.
  if (!Number.isFinite(datos.litros) || datos.litros < 0 || datos.litros > 1000) {
    errores.litros = "Ingresá entre 0 y 1.000 litros.";
  }
  // El consumo no puede ser cero porque después dividimos por él.
  if (!Number.isFinite(datos.consumo) || datos.consumo < 0.01 || datos.consumo > 100) {
    errores.consumo = "Ingresá un consumo entre 0,01 y 100 L/100 km.";
  }
  // null representa «no escribió precio». Solo revisamos el precio si lo indicó.
  if (
    datos.precio !== null &&
    (!Number.isFinite(datos.precio) || datos.precio < 0 || datos.precio > 1000000000)
  ) {
    errores.precio = "Ingresá un precio entre 0 y 1.000.000.000, o dejalo vacío.";
  }
  // Cada mensaje queda asociado a su campo, por ejemplo errores.distancia.
  return errores;
}

// 3. HACER LAS CUENTAS (esta función recibe datos ya validados)
function calcularViaje(datos) {
  // Si hay vuelta multiplicamos por 2; si no, por 1.
  const distanciaTotal = datos.distancia * (datos.idaVuelta ? 2 : 1);
  // Litros necesarios = kilómetros × consumo cada 100 km ÷ 100.
  // Ejemplo: 100 km × 3 L/100 km ÷ 100 = 3 litros.
  const necesarios = distanciaTotal * datos.consumo / 100;
  // Autonomía = kilómetros que podemos recorrer con el combustible disponible.
  // Ejemplo: 6 litros ÷ 3 L/100 km × 100 = 200 km.
  const autonomia = datos.litros / datos.consumo * 100;
  // Si da positivo, sobra combustible; si da negativo, falta.
  const diferencia = datos.litros - necesarios;
  // Las computadoras pueden dejar diferencias diminutas al operar con decimales.
  // EPSILON es una referencia de precisión; la ajustamos al tamaño de los valores.
  // Math.max elige el mayor. El factor 8 da margen para esos pequeños redondeos.
  const tolerancia = Number.EPSILON * Math.max(1, necesarios, datos.litros) * 8;
  // Math.abs quita el signo: comprobamos si la diferencia está muy cerca de cero.
  const exacto = Math.abs(diferencia) <= tolerancia;
  // Elegimos uno de los tres estados posibles para el texto y el color del resultado.
  const estado = exacto ? "exacto" : diferencia > 0 ? "suficiente" : "insuficiente";
  return {
    // Escribir distanciaTotal equivale a distanciaTotal: distanciaTotal.
    distanciaTotal,
    necesarios,
    autonomia,
    estado,
    // Math.max(0, ...) evita devolver litros negativos.
    faltantes: exacto ? 0 : Math.max(0, -diferencia),
    sobrantes: exacto ? 0 : Math.max(0, diferencia),
    // Kilómetros desde la salida hasta agotar el combustible o completar el viaje.
    kilometroFinal: estado === "insuficiente" ? autonomia : distanciaTotal,
    // Calculamos el costo del combustible del viaje completo, no solo de lo que falta.
    // Sin precio, devolvemos null para no mostrar un costo inventado.
    costo: datos.precio === null ? null : necesarios * datos.precio
  };
}

// 4. DAR FORMATO A LOS NÚMEROS PARA MOSTRARLOS
function formatear(numero) {
  // Evita mostrar como cero una cantidad positiva muy pequeña.
  if (numero > 0 && numero < 0.01) {
    return "menos de 0,01";
  }
  // es-AR usa el formato argentino. Redondea la presentación, no el cálculo original.
  return numero.toLocaleString("es-AR", { maximumFractionDigits: 2 });
}

// 5. CONECTAR JAVASCRIPT CON LA PÁGINA
// document representa el HTML del navegador (el DOM).
// Esta condición permite probar las cuentas en Node, donde no existe document.
if (typeof document !== "undefined") {
  // Buscamos elementos por su id y guardamos las referencias para usarlas después.
  const formulario = document.getElementById("formulario-viaje");
  const resultado = document.getElementById("resultado");
  const errorGeneral = document.getElementById("error-general");
  // Lista de los id de los campos. Permite recorrerlos sin repetir cuatro veces el código.
  const campos = ["distancia", "litros", "consumo", "precio"];

  // Borra avisos y resultados, pero NO borra los valores escritos en los campos.
  // El botón reset es el que restablece los campos del formulario.
  function limpiarMensajes() {
    // classList.add agrega una clase CSS. oculto tiene display: none y oculta el bloque.
    resultado.classList.add("oculto");
    // textContent cambia el texto; una cadena vacía lo borra.
    resultado.textContent = "";
    errorGeneral.classList.add("oculto");
    errorGeneral.textContent = "";
    // for...of repite estos pasos una vez por cada nombre de la lista.
    for (const nombre of campos) {
      // Quitamos la marca de error que usan el CSS y los lectores de pantalla.
      document.getElementById(nombre).removeAttribute("aria-invalid");
      // Las comillas invertidas permiten insertar valores con ${...}.
      // Si nombre es "litros", buscamos el id "litros-error".
      document.getElementById(`${nombre}-error`).textContent = "";
    }
  }

  // viaje contiene las cuentas; datos contiene lo que ingresó la persona.
  function mostrarResultado(viaje, datos) {
    // Usamos let porque cada condición asignará un texto diferente.
    let titulo;
    let mensaje;
    if (viaje.estado === "suficiente") {
      titulo = "Sí, llegás con este tanque.";
      mensaje = `Completás los <strong>${formatear(viaje.distanciaTotal)} km</strong> y te sobran <strong>${formatear(viaje.sobrantes)} L</strong>.`;
    } else if (viaje.estado === "exacto") {
      titulo = "Llegás justo, sin reserva.";
      mensaje = `El combustible alcanza exactamente para los <strong>${formatear(viaje.distanciaTotal)} km</strong>. Al llegar te quedan <strong>0 L</strong>. Conviene cargar un poco más antes de salir.`;
    } else {
      titulo = "No te alcanza para completar el viaje";
      mensaje = `Te faltan <strong>${formatear(viaje.faltantes)} L</strong> para completar los <strong>${formatear(viaje.distanciaTotal)} km</strong>. El punto indicado se mide desde la salida.`;
      // Si falta combustible y hay vuelta, aclaramos en qué tramo se agotaría.
      if (datos.idaVuelta) {
        mensaje += viaje.kilometroFinal < datos.distancia
          ? " El combustible se agota durante la ida."
          : ` Llegás al destino de ida; se agota a los ${formatear(viaje.kilometroFinal - datos.distancia)} km de la vuelta.`;
      }
    }
    // El costo es opcional: sin precio usamos texto vacío y no agregamos esa tarjeta.
    const costo = viaje.costo === null ? "" : `
      <span class="dato-resultado">
        <span class="etiqueta-resultado">Costo del viaje completo</span>
        <strong class="valor-resultado">$ ${formatear(viaje.costo)}</strong>
      </span>
    `;

    // Reemplazamos las clases: conservamos resultado y agregamos el estado.
    // Como no incluimos oculto, el bloque vuelve a ser visible.
    resultado.className = `resultado ${viaje.estado}`;
    // innerHTML inserta etiquetas HTML, no solo texto.
    // ${...} coloca los valores calculados dentro de este bloque de HTML.
    resultado.innerHTML = `
      <strong class="titulo-resultado">${titulo}</strong>
      <span class="mensaje-resultado">${mensaje}</span>
      <span class="detalles-resultado">
        <span class="dato-resultado">
          <span class="etiqueta-resultado">Autonomía disponible</span>
          <strong class="valor-resultado">${formatear(viaje.autonomia)} km</strong>
        </span>
        <span class="dato-resultado">
          <span class="etiqueta-resultado">Recorrido ${datos.idaVuelta ? "ida y vuelta" : "de ida"}</span>
          <strong class="valor-resultado">${formatear(viaje.distanciaTotal)} km</strong>
        </span>
        <span class="dato-resultado">
          <span class="etiqueta-resultado">Combustible necesario</span>
          <strong class="valor-resultado">${formatear(viaje.necesarios)} L</strong>
        </span>
        ${costo}
      </span>
    `;
  }

  // 6. RESPONDER AL BOTÓN «¿ME ALCANZA?» O A ENTER
  // addEventListener espera un evento y ejecuta esta función cuando ocurre.
  formulario.addEventListener("submit", function (evento) {
    // Evita que enviar el formulario recargue la página.
    evento.preventDefault();
    limpiarMensajes();
    // .value obtiene el texto de una caja. Reunimos todo en un objeto.
    const datos = {
      distancia: convertirNumero(document.getElementById("distancia").value),
      litros: convertirNumero(document.getElementById("litros").value),
      consumo: convertirNumero(document.getElementById("consumo").value),
      // Si el campo está vacío guardamos null; un precio de 0 sí es un dato válido.
      precio: document.getElementById("precio").value.trim() === ""
        ? null
        : convertirNumero(document.getElementById("precio").value),
      // :checked encuentra el radio elegido. La comparación devuelve true o false.
      idaVuelta: formulario.querySelector('input[name="recorrido"]:checked').value === "vuelta"
    };
    // Primero validamos. Solo calculamos cuando todos los datos son correctos.
    const errores = validarDatos(datos);
    // Object.keys devuelve los nombres de las propiedades; length cuenta cuántas hay.
    if (Object.keys(errores).length > 0) {
      // Mostramos cada error debajo del campo al que corresponde.
      for (const nombre of Object.keys(errores)) {
        document.getElementById(nombre).setAttribute("aria-invalid", "true");
        document.getElementById(`${nombre}-error`).textContent = errores[nombre];
      }
      errorGeneral.textContent = "Revisá los campos indicados. Usá números sin separadores de miles; podés usar coma o punto decimal.";
      // Quitamos oculto para que el aviso general aparezca.
      errorGeneral.classList.remove("oculto");
      // [0] obtiene el primer campo con error; focus coloca allí el cursor.
      document.getElementById(Object.keys(errores)[0]).focus();
      // Salimos de esta función: así no calculamos con datos inválidos.
      return;
    }
    // La función de adentro se ejecuta primero: calcula y entrega el viaje.
    // Después mostrarResultado usa ese viaje y los datos para armar la respuesta.
    mostrarResultado(calcularViaje(datos), datos);
  });

  // 7. LIMPIAR AVISOS AL CAMBIAR LOS DATOS
  // input responde a la escritura; change a cambios confirmados, como un radio.
  // reset ocurre al tocar Limpiar. El navegador restablece los campos.
  // Pasamos limpiarMensajes sin (): queremos ejecutarla cuando ocurra el evento.
  formulario.addEventListener("input", limpiarMensajes);
  formulario.addEventListener("change", limpiarMensajes);
  formulario.addEventListener("reset", limpiarMensajes);
}

// 8. PERMITIR PRUEBAS SIN NAVEGADOR
// Node usa module.exports para que otro archivo pueda utilizar estas funciones.
// En el navegador module normalmente no existe, por eso verificamos antes.
if (typeof module !== "undefined" && module.exports) {
  module.exports = { convertirNumero, validarDatos, calcularViaje, formatear };
}

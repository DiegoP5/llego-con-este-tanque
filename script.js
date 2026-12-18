"use strict";

function convertirNumero(texto) {
  const limpio = texto.trim();
  if (!/^\d+(?:[.,]\d+)?$/.test(limpio)) {
    return NaN;
  }
  return Number(limpio.replace(",", "."));
}

function validarDatos(datos) {
  const errores = {};

  if (
    !Number.isFinite(datos.distancia) ||
    datos.distancia <= 0 ||
    datos.distancia > 100000
  ) {
    errores.distancia = "Ingresá una distancia mayor que 0 y hasta 100.000 km.";
  }
  if (!Number.isFinite(datos.litros) || datos.litros < 0 || datos.litros > 1000) {
    errores.litros = "Ingresá entre 0 y 1.000 litros.";
  }
  if (!Number.isFinite(datos.consumo) || datos.consumo < 0.01 || datos.consumo > 100) {
    errores.consumo = "Ingresá un consumo entre 0,01 y 100 L/100 km.";
  }
  if (
    datos.precio !== null &&
    (!Number.isFinite(datos.precio) || datos.precio < 0 || datos.precio > 1000000000)
  ) {
    errores.precio = "Ingresá un precio entre 0 y 1.000.000.000, o dejalo vacío.";
  }
  return errores;
}

function calcularViaje(datos) {
  const distanciaTotal = datos.distancia * (datos.idaVuelta ? 2 : 1);
  const necesarios = distanciaTotal * datos.consumo / 100;
  const autonomia = datos.litros / datos.consumo * 100;
  const diferencia = datos.litros - necesarios;
  const tolerancia = Number.EPSILON * Math.max(1, necesarios, datos.litros) * 8;
  const exacto = Math.abs(diferencia) <= tolerancia;
  const estado = exacto ? "exacto" : diferencia > 0 ? "suficiente" : "insuficiente";
  return {
    distanciaTotal,
    necesarios,
    autonomia,
    estado,
    faltantes: exacto ? 0 : Math.max(0, -diferencia),
    sobrantes: exacto ? 0 : Math.max(0, diferencia),
    kilometroFinal: estado === "insuficiente" ? autonomia : distanciaTotal,
    costo: datos.precio === null ? null : necesarios * datos.precio
  };
}

function formatear(numero) {
  if (numero > 0 && numero < 0.01) {
    return "menos de 0,01";
  }
  return numero.toLocaleString("es-AR", { maximumFractionDigits: 2 });
}

if (typeof document !== "undefined") {
  const formulario = document.getElementById("formulario-viaje");
  const resultado = document.getElementById("resultado");
  const errorGeneral = document.getElementById("error-general");
  const campos = ["distancia", "litros", "consumo", "precio"];

  function limpiarMensajes() {
    resultado.classList.add("oculto");
    resultado.textContent = "";
    errorGeneral.classList.add("oculto");
    errorGeneral.textContent = "";
    for (const nombre of campos) {
      document.getElementById(nombre).removeAttribute("aria-invalid");
      document.getElementById(`${nombre}-error`).textContent = "";
    }
  }

  function mostrarResultado(viaje, datos) {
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
      if (datos.idaVuelta) {
        mensaje += viaje.kilometroFinal < datos.distancia
          ? " El combustible se agota durante la ida."
          : ` Llegás al destino de ida; se agota a los ${formatear(viaje.kilometroFinal - datos.distancia)} km de la vuelta.`;
      }
    }
    const costo = viaje.costo === null ? "" : `
      <span class="dato-resultado">
        <span class="etiqueta-resultado">Costo del viaje completo</span>
        <strong class="valor-resultado">$ ${formatear(viaje.costo)}</strong>
      </span>
    `;

    resultado.className = `resultado ${viaje.estado}`;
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

  formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();
    limpiarMensajes();
    const datos = {
      distancia: convertirNumero(document.getElementById("distancia").value),
      litros: convertirNumero(document.getElementById("litros").value),
      consumo: convertirNumero(document.getElementById("consumo").value),
      precio: document.getElementById("precio").value.trim() === ""
        ? null
        : convertirNumero(document.getElementById("precio").value),
      idaVuelta: formulario.querySelector('input[name="recorrido"]:checked').value === "vuelta"
    };
    const errores = validarDatos(datos);
    if (Object.keys(errores).length > 0) {
      for (const nombre of Object.keys(errores)) {
        document.getElementById(nombre).setAttribute("aria-invalid", "true");
        document.getElementById(`${nombre}-error`).textContent = errores[nombre];
      }
      errorGeneral.textContent = "Revisá los campos indicados. Usá números sin separadores de miles; podés usar coma o punto decimal.";
      errorGeneral.classList.remove("oculto");
      document.getElementById(Object.keys(errores)[0]).focus();
      return;
    }
    mostrarResultado(calcularViaje(datos), datos);
  });

  formulario.addEventListener("input", limpiarMensajes);
  formulario.addEventListener("change", limpiarMensajes);
  formulario.addEventListener("reset", limpiarMensajes);
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { convertirNumero, validarDatos, calcularViaje, formatear };
}

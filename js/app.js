const CLAVE_HISTORIAL = "sureda_invest_historial";

const estado = {
  perfiles: [],
  instrumentos: [],
  historial: storage.obtener(CLAVE_HISTORIAL)
};

const elementos = {
  menuBtn: document.querySelector("#btn-menu"),
  menu: document.querySelector("#menu-principal"),
  form: document.querySelector("#form-simulador"),
  resultado: document.querySelector("#resultado"),
  btnLimpiar: document.querySelector("#btn-limpiar"),
  listaInstrumentos: document.querySelector("#lista-instrumentos"),
  buscadorInstrumentos: document.querySelector("#buscador-instrumentos"),
  filtroRiesgo: document.querySelector("#filtro-riesgo"),
  historial: document.querySelector("#historial-simulaciones"),
  btnBorrarHistorial: document.querySelector("#btn-borrar-historial")
};

async function cargarDatos() {
  try {
    const [respuestaPerfiles, respuestaInstrumentos] = await Promise.all([
      fetch("data/perfiles.json"),
      fetch("data/instrumentos.json")
    ]);

    if (!respuestaPerfiles.ok || !respuestaInstrumentos.ok) {
      throw new Error("No se pudieron cargar los datos del simulador.");
    }

    estado.perfiles = await respuestaPerfiles.json();
    estado.instrumentos = await respuestaInstrumentos.json();
  } catch (error) {
    mostrarMensaje(
      "No se pudieron cargar los datos",
      "Abrí el proyecto con Live Server o desde un servidor local para que Fetch pueda leer los archivos JSON.",
      "error"
    );
  } finally {
    renderizarInstrumentos();
    renderizarHistorial();
  }
}

function inicializarEventos() {
  elementos.menuBtn.addEventListener("click", alternarMenu);
  elementos.form.addEventListener("submit", procesarFormulario);
  elementos.btnLimpiar.addEventListener("click", limpiarFormulario);
  elementos.buscadorInstrumentos.addEventListener("input", aplicarFiltrosInstrumentos);
  elementos.filtroRiesgo.addEventListener("change", aplicarFiltrosInstrumentos);
  elementos.btnBorrarHistorial.addEventListener("click", confirmarBorradoHistorial);
}

function alternarMenu() {
  const estaAbierto = elementos.menu.classList.toggle("nav__links--open");
  elementos.menuBtn.setAttribute("aria-expanded", String(estaAbierto));
}

function procesarFormulario(evento) {
  evento.preventDefault();

  const datos = obtenerDatosFormulario();
  const validacion = validarDatos(datos);

  if (!validacion.esValida) {
    mostrarMensaje("Revisá los datos", validacion.mensaje, "warning");
    return;
  }

  const analisis = calcularPerfil(datos);
  const proyeccion = calcularProyeccion(datos, analisis.perfil.rendimientoAnual);
  const simulacion = crearSimulacion(datos, analisis, proyeccion);

  estado.historial.unshift(simulacion);
  storage.guardar(CLAVE_HISTORIAL, estado.historial);

  renderizarResultado(simulacion);
  renderizarHistorial();

  Swal.fire({
    title: "Simulación calculada",
    text: `El perfil estimado es ${analisis.perfil.nombre}.`,
    icon: "success",
    confirmButtonText: "Ver resultado",
    confirmButtonColor: "#1d4ed8"
  });
}

function obtenerDatosFormulario() {
  const formData = new FormData(elementos.form);

  return {
    nombre: document.querySelector("#nombre").value.trim(),
    edad: Number(document.querySelector("#edad").value),
    capital: Number(document.querySelector("#capital").value),
    aporte: Number(document.querySelector("#aporte").value),
    horizonte: document.querySelector("#horizonte").value,
    objetivo: document.querySelector("#objetivo").value,
    tolerancia: document.querySelector("#tolerancia").value,
    experiencia: document.querySelector("#experiencia").value,
    liquidez: formData.get("liquidez") === "si"
  };
}

function validarDatos(datos) {
  if (datos.nombre.length < 2) {
    return { esValida: false, mensaje: "Ingresá un nombre de al menos 2 caracteres." };
  }

  if (datos.edad < 18 || datos.edad > 99 || Number.isNaN(datos.edad)) {
    return { esValida: false, mensaje: "La edad debe estar entre 18 y 99 años." };
  }

  if (datos.capital < 100 || Number.isNaN(datos.capital)) {
    return { esValida: false, mensaje: "El capital inicial debe ser de al menos USD 100." };
  }

  if (datos.aporte < 0 || Number.isNaN(datos.aporte)) {
    return { esValida: false, mensaje: "El aporte mensual no puede ser negativo." };
  }

  return { esValida: true, mensaje: "" };
}

function calcularPerfil(datos) {
  let puntaje = 0;
  puntaje += Number(datos.horizonte);
  puntaje += Number(datos.objetivo);
  puntaje += Number(datos.tolerancia);
  puntaje += Number(datos.experiencia);

  if (datos.edad <= 30) puntaje += 1;
  if (datos.edad >= 56) puntaje -= 1;
  if (datos.liquidez) puntaje -= 2;

  const perfil = estado.perfiles.find((item) => puntaje >= item.min && puntaje <= item.max) || estado.perfiles[0];

  return { puntaje, perfil };
}

function calcularProyeccion(datos, rendimientoAnual) {
  const anios = obtenerAniosPorHorizonte(datos.horizonte);
  const meses = anios * 12;
  const tasaMensual = Math.pow(1 + rendimientoAnual, 1 / 12) - 1;
  let saldo = datos.capital;

  for (let mes = 1; mes <= meses; mes++) {
    saldo = saldo * (1 + tasaMensual) + datos.aporte;
  }

  const aportado = datos.capital + datos.aporte * meses;
  const rendimientoEstimado = saldo - aportado;

  return {
    anios,
    saldoFinal: Math.round(saldo),
    aportado: Math.round(aportado),
    rendimientoEstimado: Math.round(rendimientoEstimado)
  };
}

function obtenerAniosPorHorizonte(horizonte) {
  const horizontes = {
    "1": 2,
    "2": 5,
    "3": 10
  };

  return horizontes[horizonte];
}

function crearSimulacion(datos, analisis, proyeccion) {
  return {
    id: crypto.randomUUID(),
    fecha: new Date().toISOString(),
    datos,
    puntaje: analisis.puntaje,
    perfil: analisis.perfil,
    proyeccion
  };
}

function renderizarResultado(simulacion) {
  const { datos, perfil, puntaje, proyeccion } = simulacion;

  elementos.resultado.innerHTML = `
    <div class="result__header">
      <div>
        <p class="eyebrow">Resultado</p>
        <h3>${datos.nombre}, tu perfil estimado es ${perfil.nombre}</h3>
      </div>
      <span class="score">${puntaje} pts</span>
    </div>

    <p class="result__description">${perfil.descripcion}</p>

    <div class="metrics">
      <div><span>Capital inicial</span><strong>${formatearUsd(datos.capital)}</strong></div>
      <div><span>Aporte mensual</span><strong>${formatearUsd(datos.aporte)}</strong></div>
      <div><span>Horizonte usado</span><strong>${proyeccion.anios} años</strong></div>
      <div><span>Saldo proyectado</span><strong>${formatearUsd(proyeccion.saldoFinal)}</strong></div>
    </div>

    <h4>Cartera modelo sugerida</h4>
    <div class="portfolio">
      ${perfil.cartera.map((item) => `
        <div class="portfolio__item">
          <div class="portfolio__bar" style="width:${item.porcentaje}%"></div>
          <span>${item.categoria}</span>
          <strong>${item.porcentaje}%</strong>
        </div>
      `).join("")}
    </div>

    <h4>Recomendaciones</h4>
    <ul class="checks">
      ${perfil.recomendaciones.map((recomendacion) => `<li>${recomendacion}</li>`).join("")}
    </ul>

    <div class="projection">
      <p><strong>Aportes totales:</strong> ${formatearUsd(proyeccion.aportado)}</p>
      <p><strong>Rendimiento estimado:</strong> ${formatearUsd(proyeccion.rendimientoEstimado)}</p>
    </div>
  `;
}

function renderizarInstrumentos(instrumentos = estado.instrumentos) {
  if (!instrumentos.length) {
    elementos.listaInstrumentos.innerHTML = `<p class="empty-message">No hay instrumentos para mostrar.</p>`;
    return;
  }

  elementos.listaInstrumentos.innerHTML = instrumentos.map((instrumento) => `
    <article class="instrument-card">
      <div class="instrument-card__top">
        <span>${instrumento.categoria}</span>
        <strong>${instrumento.riesgo}</strong>
      </div>
      <h3>${instrumento.nombre}</h3>
      <p>${instrumento.descripcion}</p>
      <div class="instrument-card__meta">
        <span>${instrumento.moneda}</span>
        <span>${instrumento.plazo}</span>
      </div>
    </article>
  `).join("");
}

function aplicarFiltrosInstrumentos() {
  const busqueda = elementos.buscadorInstrumentos.value.trim().toLowerCase();
  const riesgo = elementos.filtroRiesgo.value;

  const instrumentosFiltrados = estado.instrumentos.filter((instrumento) => {
    const coincideTexto = `${instrumento.nombre} ${instrumento.categoria} ${instrumento.moneda}`
      .toLowerCase()
      .includes(busqueda);
    const coincideRiesgo = riesgo === "todos" || instrumento.riesgo === riesgo;

    return coincideTexto && coincideRiesgo;
  });

  renderizarInstrumentos(instrumentosFiltrados);
}

function renderizarHistorial() {
  if (!estado.historial.length) {
    elementos.historial.innerHTML = `<p class="empty-message">Todavía no hay simulaciones guardadas.</p>`;
    return;
  }

  elementos.historial.innerHTML = estado.historial.map((simulacion) => `
    <article class="history-card">
      <div>
        <h3>${simulacion.datos.nombre} · Perfil ${simulacion.perfil.nombre}</h3>
        <p>${formatearFecha(simulacion.fecha)} · Capital ${formatearUsd(simulacion.datos.capital)} · Resultado ${formatearUsd(simulacion.proyeccion.saldoFinal)}</p>
      </div>
      <button class="btn btn--small" type="button" data-id="${simulacion.id}">Ver</button>
    </article>
  `).join("");

  document.querySelectorAll("[data-id]").forEach((boton) => {
    boton.addEventListener("click", () => {
      const simulacion = estado.historial.find((item) => item.id === boton.dataset.id);
      renderizarResultado(simulacion);
      location.hash = "simulador";
    });
  });
}

function limpiarFormulario() {
  elementos.form.reset();
  document.querySelector("#nombre").value = "Matías";
  document.querySelector("#edad").value = 37;
  document.querySelector("#capital").value = 10000;
  document.querySelector("#aporte").value = 250;
  elementos.resultado.innerHTML = `
    <div class="empty-state">
      <h3>Resultado pendiente</h3>
      <p>Completá la simulación para ver el perfil, la cartera sugerida y la proyección.</p>
    </div>
  `;
}

function confirmarBorradoHistorial() {
  if (!estado.historial.length) {
    mostrarMensaje("Historial vacío", "No hay simulaciones para borrar.");
    return;
  }

  Swal.fire({
    title: "¿Borrar historial?",
    text: "Esta acción elimina las simulaciones guardadas en este navegador.",
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "Sí, borrar",
    cancelButtonText: "Cancelar",
    confirmButtonColor: "#dc2626"
  }).then((resultado) => {
    if (resultado.isConfirmed) {
      estado.historial = [];
      storage.eliminar(CLAVE_HISTORIAL);
      renderizarHistorial();
      mostrarMensaje("Historial eliminado", "Las simulaciones fueron borradas correctamente.", "success");
    }
  });
}

cargarDatos();
inicializarEventos();

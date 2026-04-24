const storage = {
  obtener(clave, valorInicial = []) {
    const datos = localStorage.getItem(clave);
    return datos ? JSON.parse(datos) : valorInicial;
  },
  guardar(clave, valor) {
    localStorage.setItem(clave, JSON.stringify(valor));
  },
  eliminar(clave) {
    localStorage.removeItem(clave);
  }
};

function formatearUsd(valor) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(valor);
}

function formatearFecha(fecha) {
  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(fecha));
}

function mostrarMensaje(titulo, texto, icono = "info") {
  Swal.fire({
    title: titulo,
    text: texto,
    icon: icono,
    confirmButtonText: "Entendido",
    confirmButtonColor: "#1d4ed8"
  });
}

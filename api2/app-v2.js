const API_V2 = "http://weeeeb.atwebpages.com/api2/api.php";

const formCrud = document.getElementById("formCrud");
const idRegistro = document.getElementById("idRegistro");
const nombreInput = document.getElementById("nombre");
const precioInput = document.getElementById("precio");
const btnCancelar = document.getElementById("btnCancelar");
const cuerpoTabla = document.getElementById("cuerpoTabla");
const filtroPrecio = document.getElementById("filtroPrecio");
const buscarNombre = document.getElementById("buscarNombre");

let todosLosProductos = [];

function renderizarTabla(registros) {
  cuerpoTabla.innerHTML = "";

  registros.forEach((fila) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${fila.id}</td>
      <td>${fila.nombre}</td>
      <td>$${Number(fila.precio).toFixed(2)}</td>
      <td class="text-end">
        <button class="btn btn-sm btn-primary me-1" onclick="cargarParaEditar(${fila.id})">Editar</button>
        <button class="btn btn-sm btn-danger" onclick="borrarRegistro(${fila.id})">Eliminar</button>
      </td>
    `;
    cuerpoTabla.appendChild(tr);
  });
}

function aplicarFiltros() {
  const criterioPrecio = filtroPrecio ? filtroPrecio.value : "todos";
  const texto = buscarNombre ? buscarNombre.value.trim().toLowerCase() : "";

  const filtrados = todosLosProductos.filter((item) => {
    const precioNum = Number(item.precio);
    const coincideNombre = String(item.nombre || "").toLowerCase().includes(texto);

    if (criterioPrecio === "baratos") return coincideNombre && precioNum <= 20;
    if (criterioPrecio === "caros") return coincideNombre && precioNum > 20;
    return coincideNombre;
  });

  renderizarTabla(filtrados);
}

function listarRegistros() {
  fetch(`${API_V2}?accion=listar`)
    .then((respuesta) => {
      if (!respuesta.ok) throw new Error("No se pudo consultar la API v2.0");
      return respuesta.json();
    })
    .then((registros) => {
      todosLosProductos = registros;
      aplicarFiltros();
    })
    .catch((error) => {
      Swal.fire("Error", error.message, "error");
    });
}

formCrud.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const id = idRegistro.value;
  const datos = {
    nombre: nombreInput.value.trim(),
    precio: parseFloat(precioInput.value)
  };

  let accion = "agregar";
  if (id) {
    datos.id = parseInt(id, 10);
    accion = "actualizar";
  }

  fetch(`${API_V2}?accion=${accion}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos)
  })
    .then((respuesta) =>
      respuesta.json().then((resultado) => ({ ok: respuesta.ok, resultado }))
    )
    .then(({ ok, resultado }) => {
      if (!ok) throw new Error(resultado.error || "Error al guardar");
      Swal.fire("Listo", resultado.mensaje, "success");
      limpiarFormulario();
      listarRegistros();
    })
    .catch((error) => {
      Swal.fire("Error", error.message, "error");
    });
});

function cargarParaEditar(id) {
  fetch(`${API_V2}?accion=obtener&id=${id}`)
    .then((respuesta) =>
      respuesta.json().then((registro) => ({ ok: respuesta.ok, registro }))
    )
    .then(({ ok, registro }) => {
      if (!ok) throw new Error(registro.error || "No se encontró el registro");
      idRegistro.value = registro.id;
      nombreInput.value = registro.nombre;
      precioInput.value = registro.precio;
      btnCancelar.classList.remove("d-none");
    })
    .catch((error) => {
      Swal.fire("Error", error.message, "error");
    });
}

function borrarRegistro(id) {
  Swal.fire({
    title: "¿Eliminar este registro?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Sí, eliminar",
    cancelButtonText: "Cancelar"
  }).then((alerta) => {
    if (!alerta.isConfirmed) return;

    fetch(`${API_V2}?accion=eliminar&id=${id}`)
      .then((respuesta) =>
        respuesta.json().then((resultado) => ({ ok: respuesta.ok, resultado }))
      )
      .then(({ ok, resultado }) => {
        if (!ok) throw new Error(resultado.error || "No se pudo eliminar");
        Swal.fire("Eliminado", resultado.mensaje, "success");
        listarRegistros();
      })
      .catch((error) => {
        Swal.fire("Error", error.message, "error");
      });
  });
}

function limpiarFormulario() {
  formCrud.reset();
  idRegistro.value = "";
  btnCancelar.classList.add("d-none");
}

if (filtroPrecio) filtroPrecio.addEventListener("change", aplicarFiltros);
if (buscarNombre) buscarNombre.addEventListener("input", aplicarFiltros);
btnCancelar.addEventListener("click", limpiarFormulario);

listarRegistros();
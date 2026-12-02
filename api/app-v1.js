const API_V1 = "http://weeeeb.atwebpages.com/api";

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

async function listarRegistros() {
  try {
    const respuesta = await fetch(`${API_V1}/seleccionarTodos.php`);
    if (!respuesta.ok) throw new Error("No se pudo consultar la API v1.0");

    todosLosProductos = await respuesta.json();
    aplicarFiltros();
  } catch (error) {
    Swal.fire("Error", error.message, "error");
  }
}

formCrud.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  const id = idRegistro.value;
  const datos = {
    nombre: nombreInput.value.trim(),
    precio: parseFloat(precioInput.value)
  };

  let url = `${API_V1}/agregar.php`;
  if (id) {
    datos.id = parseInt(id, 10);
    url = `${API_V1}/actualizar.php`;
  }

  try {
    const respuesta = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos)
    });

    const resultado = await respuesta.json();
    if (!respuesta.ok) throw new Error(resultado.error || "Error al guardar");

    Swal.fire("Listo", resultado.mensaje, "success");
    limpiarFormulario();
    listarRegistros();
  } catch (error) {
    Swal.fire("Error", error.message, "error");
  }
});

async function cargarParaEditar(id) {
  try {
    const respuesta = await fetch(`${API_V1}/seleccionar.php?id=${id}`);
    const registro = await respuesta.json();
    if (!respuesta.ok) throw new Error(registro.error || "No se encontró el registro");

    idRegistro.value = registro.id;
    nombreInput.value = registro.nombre;
    precioInput.value = registro.precio;
    btnCancelar.classList.remove("d-none");
  } catch (error) {
    Swal.fire("Error", error.message, "error");
  }
}

async function borrarRegistro(id) {
  const alerta = await Swal.fire({
    title: "¿Eliminar este registro?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Sí, eliminar",
    cancelButtonText: "Cancelar"
  });

  if (!alerta.isConfirmed) return;

  try {
    const respuesta = await fetch(`${API_V1}/eliminar.php?id=${id}`);
    const resultado = await respuesta.json();
    if (!respuesta.ok) throw new Error(resultado.error || "No se pudo eliminar");

    Swal.fire("Eliminado", resultado.mensaje, "success");
    listarRegistros();
  } catch (error) {
    Swal.fire("Error", error.message, "error");
  }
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
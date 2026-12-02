const FIREBASE_DB_URL = "https://prue-af420-default-rtdb.firebaseio.com";
const COLECCION_URL = `${FIREBASE_DB_URL}/productos.json`;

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
    const idSeguro = String(fila.id).replace(/'/g, "\\'");
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${fila.id}</td>
      <td>${fila.nombre}</td>
      <td>$${Number(fila.precio).toFixed(2)}</td>
      <td class="text-end">
        <button class="btn btn-sm btn-primary me-1" onclick="cargarParaEditar('${idSeguro}')">Editar</button>
        <button class="btn btn-sm btn-danger" onclick="borrarRegistro('${idSeguro}')">Eliminar</button>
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
    const respuesta = await fetch(COLECCION_URL);
    if (!respuesta.ok) throw new Error("No se pudo consultar Firebase");

    const data = await respuesta.json();
    todosLosProductos = data
      ? Object.entries(data).map(([id, item]) => ({
          id,
          nombre: item.nombre,
          precio: item.precio
        }))
      : [];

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

  try {
    const url = id
      ? `${FIREBASE_DB_URL}/productos/${encodeURIComponent(id)}.json`
      : COLECCION_URL;
    const metodo = id ? "PATCH" : "POST";

    const respuesta = await fetch(url, {
      method: metodo,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos)
    });

    if (!respuesta.ok) throw new Error("Error al guardar en Firebase");

    Swal.fire(
      "Listo",
      id ? "Producto actualizado en Firebase" : "Producto agregado a Firebase",
      "success"
    );
    limpiarFormulario();
    listarRegistros();
  } catch (error) {
    Swal.fire("Error", error.message, "error");
  }
});

async function cargarParaEditar(id) {
  try {
    const respuesta = await fetch(`${FIREBASE_DB_URL}/productos/${encodeURIComponent(id)}.json`);
    const registro = await respuesta.json();
    if (!respuesta.ok || !registro) throw new Error("No se encontró el registro en Firebase");

    idRegistro.value = id;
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
    const respuesta = await fetch(`${FIREBASE_DB_URL}/productos/${encodeURIComponent(id)}.json`, {
      method: "DELETE"
    });
    if (!respuesta.ok) throw new Error("No se pudo eliminar en Firebase");

    Swal.fire("Eliminado", "Producto eliminado de Firebase", "success");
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
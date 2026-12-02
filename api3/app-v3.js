const API_V3 = "http://weeeeb.atwebpages.com/api3/api.php";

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
  axios
    .get(`${API_V3}?accion=listar`)
    .then((res) => {
      todosLosProductos = res.data;
      aplicarFiltros();
    })
    .catch((error) => {
      const msg = error.response?.data?.error || error.message || "Error al consultar con Axios";
      Swal.fire("Error", msg, "error");
    });
}

formCrud.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const id = idRegistro.value;
  const datos = {
    nombre: nombreInput.value.trim(),
    precio: parseFloat(precioInput.value)
  };

  const accion = id ? "actualizar" : "agregar";
  if (id) datos.id = parseInt(id, 10);

  axios
    .post(`${API_V3}?accion=${accion}`, datos)
    .then((res) => {
      Swal.fire("Listo", res.data.mensaje, "success");
      limpiarFormulario();
      listarRegistros();
    })
    .catch((error) => {
      const msg = error.response?.data?.error || error.message || "Error al guardar con Axios";
      Swal.fire("Error", msg, "error");
    });
});

function cargarParaEditar(id) {
  axios
    .get(`${API_V3}?accion=obtener&id=${id}`)
    .then((res) => {
      idRegistro.value = res.data.id;
      nombreInput.value = res.data.nombre;
      precioInput.value = res.data.precio;
      btnCancelar.classList.remove("d-none");
    })
    .catch((error) => {
      const msg = error.response?.data?.error || error.message || "No se encontró el registro";
      Swal.fire("Error", msg, "error");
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

    axios
      .get(`${API_V3}?accion=eliminar&id=${id}`)
      .then((res) => {
        Swal.fire("Eliminado", res.data.mensaje, "success");
        listarRegistros();
      })
      .catch((error) => {
        const msg = error.response?.data?.error || error.message || "No se pudo eliminar";
        Swal.fire("Error", msg, "error");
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
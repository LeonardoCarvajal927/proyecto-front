if (verificarSesion()) {

const cuerpoProductos = document.getElementById("cuerpo-productos");
const campoBusqueda = document.getElementById("buscar");
const formularioProducto = document.getElementById("formulario-producto");
const formularioStock = document.getElementById("formulario-stock");
const panelProducto = document.getElementById("seccion-formulario");
const panelStock = document.getElementById("seccion-stock");
const mensajeGeneral = document.getElementById("mensaje-general");
const ventanaEliminar = document.getElementById("ventana-eliminar");
let listaProductos = [];
let idEditando = null;
let idStock = null;
let idEliminar = null;

function mostrarMensaje(texto, correcto) {
    mensajeGeneral.textContent = texto;
    mensajeGeneral.style.color = correcto ? "#176939" : "#a6203b";
}

function mostrarErrorSolicitud(error) {
    if (error.estado === 401) {
        eliminarToken();
        window.location.href = "index.html";
        return;
    }
    if (error.estado === 403) {
        mostrarMensaje("No tienes permisos para realizar esta acción.", false);
        return;
    }
    mostrarMensaje(error.mensaje || error.error || "No se pudo completar la operación. Comprueba la conexión con la API.", false);
}

function crearBoton(texto, clase, accion) {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.textContent = texto;
    boton.className = "boton-accion " + clase;
    boton.addEventListener("click", accion);
    return boton;
}

function crearCelda(fila, texto) {
    const celda = document.createElement("td");
    celda.textContent = texto;
    fila.appendChild(celda);
    return celda;
}

function dibujarProductos() {
    cuerpoProductos.innerHTML = "";
    const busqueda = campoBusqueda.value.trim().toLowerCase();
    let encontrados = 0;
    for (let i = 0; i < listaProductos.length; i++) {
        const producto = listaProductos[i];
        const texto = String(producto.id) + " " + producto.nombre.toLowerCase();
        if (!texto.includes(busqueda)) {
            continue;
        }
        encontrados++;
        const fila = document.createElement("tr");
        crearCelda(fila, producto.id);
        crearCelda(fila, producto.nombre);
        crearCelda(fila, "$ " + Number(producto.precio).toLocaleString("es-CO"));
        crearCelda(fila, producto.stock);
        const acciones = crearCelda(fila, "");
        acciones.className = "celda-acciones";
        acciones.appendChild(crearBoton("Editar", "boton-actualizar", function () { abrirEdicion(producto.id); }));
        acciones.appendChild(crearBoton("Stock", "boton-actualizar", function () { abrirStock(producto.id); }));
        acciones.appendChild(crearBoton("Eliminar", "boton-eliminar", function () { abrirEliminar(producto.id, producto.nombre); }));
        cuerpoProductos.appendChild(fila);
    }
    if (encontrados === 0) {
        const fila = document.createElement("tr");
        const celda = crearCelda(fila, "No hay productos para mostrar.");
        celda.colSpan = 5;
        cuerpoProductos.appendChild(fila);
    }
}

async function cargarProductos() {
    try {
        const resultado = await obtenerProductosAPI();
        listaProductos = Array.isArray(resultado) ? resultado : (resultado.productos || []);
        dibujarProductos();
    } catch (error) {
        mostrarErrorSolicitud(error);
    }
}

function limpiarErrores() {
    for (const campo of ["nombre", "precio", "stock"]) {
        document.getElementById("error-" + campo).textContent = "";
    }
    document.getElementById("mensaje-formulario").textContent = "";
}

function abrirNuevo() {
    idEditando = null;
    panelStock.hidden = true;
    panelProducto.hidden = false;
    formularioProducto.reset();
    limpiarErrores();
    document.getElementById("titulo-producto").textContent = "Registrar producto";
    document.getElementById("guardar-producto").textContent = "Guardar producto";
}

async function abrirEdicion(id) {
    try {
        const resultado = await obtenerProductoAPI(id);
        const producto = resultado.producto || resultado;
        idEditando = id;
        panelStock.hidden = true;
        panelProducto.hidden = false;
        limpiarErrores();
        document.getElementById("titulo-producto").textContent = "Editar producto #" + id;
        document.getElementById("guardar-producto").textContent = "Actualizar producto";
        document.getElementById("nombre").value = producto.nombre;
        document.getElementById("precio").value = producto.precio;
        document.getElementById("stock").value = producto.stock;
        panelProducto.scrollIntoView({ behavior: "smooth" });
    } catch (error) {
        mostrarErrorSolicitud(error);
    }
}

function abrirStock(id) {
    const producto = listaProductos.find(function (item) { return item.id === id; });
    idStock = id;
    panelProducto.hidden = true;
    panelStock.hidden = false;
    document.getElementById("stock-parcial").value = producto.stock;
    document.getElementById("error-stock-parcial").textContent = "";
}

function abrirEliminar(id, nombre) {
    idEliminar = id;
    document.getElementById("texto-eliminar").textContent = "¿Estás seguro de eliminar " + nombre + "?";
    ventanaEliminar.style.display = "flex";
}

function cerrarEliminar() {
    ventanaEliminar.style.display = "none";
    idEliminar = null;
}

function validarFormulario() {
    limpiarErrores();
    const nombre = document.getElementById("nombre").value.trim();
    const precioTexto = document.getElementById("precio").value;
    const stockTexto = document.getElementById("stock").value;
    const precio = Number(precioTexto);
    const stock = Number(stockTexto);
    let valido = true;
    if (nombre === "") {
        document.getElementById("error-nombre").textContent = "El nombre es obligatorio.";
        valido = false;
    }
    if (precioTexto === "" || !Number.isFinite(precio) || precio < 0) {
        document.getElementById("error-precio").textContent = "El precio debe ser mayor o igual a cero.";
        valido = false;
    }
    if (stockTexto === "" || !Number.isInteger(stock) || stock < 0) {
        document.getElementById("error-stock").textContent = "El stock debe ser un entero mayor o igual a cero.";
        valido = false;
    }
    return valido ? { nombre: nombre, precio: precio, stock: stock } : null;
}

function mostrarErroresServidor(error) {
    const errores = error.errores || error.errors || {};
    for (const campo of ["nombre", "precio", "stock"]) {
        if (errores[campo]) {
            document.getElementById("error-" + campo).textContent = errores[campo];
        }
    }
    document.getElementById("mensaje-formulario").textContent = error.mensaje || error.error || "Revisa los datos ingresados.";
}

formularioProducto.addEventListener("submit", async function (evento) {
    evento.preventDefault();
    const datos = validarFormulario();
    if (!datos) {
        return;
    }
    try {
        if (idEditando === null) {
            await registrarProductoAPI(datos);
            mostrarMensaje("Producto registrado correctamente.", true);
        } else {
            await actualizarProductoAPI(idEditando, datos);
            mostrarMensaje("Producto actualizado correctamente.", true);
        }
        panelProducto.hidden = true;
        await cargarProductos();
    } catch (error) {
        mostrarErroresServidor(error);
        if (error.estado === 401 || error.estado === 403) {
            mostrarErrorSolicitud(error);
        }
    }
});

formularioStock.addEventListener("submit", async function (evento) {
    evento.preventDefault();
    const texto = document.getElementById("stock-parcial").value;
    const valor = Number(texto);
    const errorStock = document.getElementById("error-stock-parcial");
    errorStock.textContent = "";
    if (texto === "" || !Number.isInteger(valor) || valor < 0) {
        errorStock.textContent = "El stock debe ser un entero mayor o igual a cero.";
        return;
    }
    try {
        await actualizarStockAPI(idStock, valor);
        panelStock.hidden = true;
        mostrarMensaje("Stock actualizado correctamente.", true);
        await cargarProductos();
    } catch (error) {
        errorStock.textContent = error.errores?.stock || "No se pudo actualizar el stock.";
        mostrarErrorSolicitud(error);
    }
});

document.getElementById("confirmar-eliminar").addEventListener("click", async function () {
    if (idEliminar === null) {
        return;
    }
    try {
        await eliminarProductoAPI(idEliminar);
        mostrarMensaje("Producto eliminado correctamente.", true);
        cerrarEliminar();
        await cargarProductos();
    } catch (error) {
        cerrarEliminar();
        mostrarErrorSolicitud(error);
    }
});

document.getElementById("boton-nuevo").addEventListener("click", abrirNuevo);
document.getElementById("cancelar-producto").addEventListener("click", function () { panelProducto.hidden = true; });
document.getElementById("cancelar-stock").addEventListener("click", function () { panelStock.hidden = true; });
document.getElementById("cancelar-eliminar").addEventListener("click", cerrarEliminar);
document.getElementById("boton-recargar").addEventListener("click", cargarProductos);
campoBusqueda.addEventListener("input", dibujarProductos);
document.getElementById("cerrar-sesion").addEventListener("click", function (evento) {
    evento.preventDefault();
    eliminarToken();
    window.location.href = "index.html";
});

cargarProductos();
}

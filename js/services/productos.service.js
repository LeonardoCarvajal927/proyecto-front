async function solicitarProductos(ruta, metodo, datos) {
    const opciones = { method: metodo, headers: {} };

    if (metodo !== "GET") {
        opciones.headers["Authorization"] = "Bearer " + obtenerToken();
    }

    if (datos !== undefined) {
        opciones.headers["Content-Type"] = "application/json";
        opciones.body = JSON.stringify(datos);
    }

    const respuesta = await fetch(API_URL + ruta, opciones);

    if (respuesta.status === 204) {
        return null;
    }

    let resultado = {};
    try {
        resultado = await respuesta.json();
    } catch (error) {
        resultado = { mensaje: "No se pudo leer la respuesta del servidor." };
    }

    if (!respuesta.ok) {
        resultado.estado = respuesta.status;
        throw resultado;
    }

    return resultado;
}

function obtenerProductosAPI() {
    return solicitarProductos("/productos", "GET");
}

function obtenerProductoAPI(id) {
    return solicitarProductos("/productos/" + id, "GET");
}

function registrarProductoAPI(producto) {
    return solicitarProductos("/productos", "POST", producto);
}

function actualizarProductoAPI(id, producto) {
    return solicitarProductos("/productos/" + id, "PUT", producto);
}

function actualizarStockAPI(id, stock) {
    return solicitarProductos("/productos/" + id, "PATCH", { stock: stock });
}

function eliminarProductoAPI(id) {
    return solicitarProductos("/productos/" + id, "DELETE");
}

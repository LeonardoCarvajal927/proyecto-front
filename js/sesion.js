const CLAVE_TOKEN = "token_supermercado";

function guardarToken(token) {
    localStorage.setItem(CLAVE_TOKEN, token);
}

function obtenerToken() {
    return localStorage.getItem(CLAVE_TOKEN);
}

function eliminarToken() {
    localStorage.removeItem(CLAVE_TOKEN);
}

function verificarSesion() {
    if (!obtenerToken()) {
        window.location.href = "index.html";
        return false;
    }
    return true;
}

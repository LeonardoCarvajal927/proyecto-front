const formularioLogin = document.getElementById("formulario-login");
const campoCorreo = document.getElementById("correo");
const campoContrasena = document.getElementById("contrasena");
const botonCambiarModo = document.getElementById("cambiar-modo");
const mensajeError = document.getElementById("mensaje-error");
const mensajeExito = document.getElementById("mensaje-exito");
let modoRegistro = false;

if (obtenerToken()) {
    window.location.href = "app.html";
}

function limpiarMensajes() {
    mensajeError.textContent = "";
    mensajeExito.textContent = "";
    document.getElementById("error-correo").textContent = "";
    document.getElementById("error-contrasena").textContent = "";
}

function cambiarModo() {
    modoRegistro = !modoRegistro;
    limpiarMensajes();
    document.getElementById("titulo-formulario").textContent = modoRegistro ? "Crear cuenta" : "Iniciar sesión";
    document.getElementById("boton-enviar").textContent = modoRegistro ? "Registrarse" : "Ingresar al sistema";
    botonCambiarModo.textContent = modoRegistro ? "¿Ya tienes cuenta? Iniciar sesión" : "¿No tienes cuenta? Registrarse";
}

botonCambiarModo.addEventListener("click", cambiarModo);

formularioLogin.addEventListener("submit", async function (evento) {
    evento.preventDefault();
    limpiarMensajes();
    const correo = campoCorreo.value.trim();
    const contrasena = campoContrasena.value;
    let valido = true;

    if (correo === "" || !campoCorreo.validity.valid) {
        document.getElementById("error-correo").textContent = "Escribe un correo válido.";
        valido = false;
    }
    if (contrasena === "" || (modoRegistro && contrasena.length < 6)) {
        document.getElementById("error-contrasena").textContent = modoRegistro ? "La contraseña debe tener al menos 6 caracteres." : "Escribe tu contraseña.";
        valido = false;
    }
    if (!valido) {
        return;
    }

    const botonEnviar = document.getElementById("boton-enviar");
    botonEnviar.disabled = true;
    try {
        if (modoRegistro) {
            await registrarUsuario(correo, contrasena);
            cambiarModo();
            mensajeExito.textContent = "Cuenta creada. Ahora inicia sesión.";
            campoContrasena.value = "";
        } else {
            const resultado = await iniciarSesion(correo, contrasena);
            if (!resultado.token) {
                throw { mensaje: "El servidor no devolvió un token." };
            }
            guardarToken(resultado.token);
            window.location.href = "app.html";
        }
    } catch (error) {
        const errores = error.errores || error.errors || {};
        if (errores.email) {
            document.getElementById("error-correo").textContent = errores.email;
        }
        if (errores.password) {
            document.getElementById("error-contrasena").textContent = errores.password;
        }
        mensajeError.textContent = error.mensaje || error.error || "No se pudo completar la solicitud. Comprueba que la API esté encendida.";
    } finally {
        botonEnviar.disabled = false;
    }
});

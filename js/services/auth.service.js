async function iniciarSesion(email, password) {
    const respuesta = await fetch(API_URL + "/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, password: password })
    });
    const datos = await respuesta.json();
    if (!respuesta.ok) {
        throw datos;
    }
    return datos;
}

async function registrarUsuario(email, password) {
    const respuesta = await fetch(API_URL + "/auth/registro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, password: password })
    });
    const datos = await respuesta.json();
    if (!respuesta.ok) {
        throw datos;
    }
    return datos;
}

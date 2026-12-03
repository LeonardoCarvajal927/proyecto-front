# SuperMercado Plus - Front-end

Proyecto final de Programación 4. Interfaz **HTML, CSS y JavaScript puro**, reutilizada del segundo corte y adaptada para consumir la API REST de Node.js/Express/MySQL.

## Requisitos y ejecución

1. Instala e inicia la API del repositorio `SuperMercado-API-FINAL` (por defecto en `http://localhost:3000`).
2. Abre **esta carpeta** en Visual Studio Code.
3. Ejecuta `index.html` utilizando **Live Server** (por ejemplo, `http://127.0.0.1:5500/.../index.html`). No lo abras mediante `file:///`.
4. Registra un usuario o inicia sesión con uno existente en MySQL.
5. Utiliza `app.html` para listar, buscar, crear, modificar y eliminar productos.

Si la API usa otro puerto o servidor, modifica `API_URL` en `js/config.js`.

## Archivos

```text
proyecto-front/
  index.html                  Login y registro
  app.html                    Inventario
  css/                        Estilos
  js/
    config.js                 URL de la API
    sesion.js                 Manejo del JWT en localStorage
    pages/login.js            Formulario de autenticación
    pages/app.js              DOM y eventos de inventario
    services/auth.service.js  fetch de registro y login
    services/productos.service.js  fetch de CRUD
```

## Integración

Las operaciones GET, POST, PUT, PATCH y DELETE se realizan mediante `fetch` contra el back-end. No hay productos persistidos en `localStorage`: todos se consultan o guardan en MySQL a través de la API. `localStorage` se utiliza únicamente para conservar el JWT de la sesión.

El botón Eliminar se muestra en la interfaz, pero la API solo permite la operación a usuarios con rol `admin`. Un usuario normal recibe el mensaje de permiso insuficiente (`403`). La sesión se cierra eliminando el token local. Los errores de campos se muestran debajo de las entradas.

## Alcance

La API de productos incluye `id`, `nombre`, `precio` y `stock`. Los módulos antiguos de facturación, ventas y reportes no están integrados: no forman parte de este ejercicio centrado en el consumo de APIs y MySQL.

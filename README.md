# Tienda Online de Componentes de PC

Este proyecto es una interfaz de e-commerce para una tienda de componentes de PC, desarrollada con tecnologías web estándar: HTML, CSS y JavaScript. La aplicación permite a los usuarios ver productos, agregarlos a un carrito de compras y simular un proceso de pago, con persistencia de datos a través del `localStorage` del navegador.

## Requerimientos de la Actividad - Explicación de la Implementación

1. XMLHttpRequest (XHR): Se implementó para obtener información adicional de productos (como ratings y reviews) y mostrarla en las tarjetas de producto.

2. Fetch API: Se implementó para actualizar dinámicamente los precios y la disponibilidad de los productos.

3. Interfaz de usuario: Se agregaron botones para probar ambas funcionalidades y una sección comparativa entre ambas tecnologías.

4. Manejo de errores: Ambas implementaciones incluyen manejo de errores para fallos de conexión o respuestas no exitosas.

## ✨ Características Principales

- **Catálogo de Productos Dinámico:** Carga de productos desde un archivo `productos.json`, con persistencia en `localStorage` para optimizar cargas posteriores.
- **Gestión de Stock en Tiempo Real:** El stock se actualiza automáticamente tras cada compra. Los productos agotados se deshabilitan visualmente.
- **Carrito de Compras Interactivo:** Permite añadir, eliminar, modificar cantidades y vaciar el carrito, con cálculo automático del subtotal y total.
- **Proceso de Compra Simulado:** 
    - Verificación de stock antes de procesar el pago.
    - Confirmación de compra exitosa con un resumen detallado de los productos adquiridos.
    - Simulación de notificación por correo al administrador sobre nuevas ventas.
- **Persistencia de Datos:** El estado del carrito y el stock de productos se guardan en `localStorage`, manteniendo la información entre sesiones.
- **Notificaciones y Alertas:** Alertas visuales para productos con bajo stock o agotados, y notificaciones al usuario durante el proceso de compra.
- **Diseño Responsivo:** Interfaz moderna y adaptable a diferentes tamaños de pantalla, construida con Flexbox y Grid Layout.

## 🛠️ Tecnologías Utilizadas

- **HTML5:** Para la estructura semántica del sitio web.
- **CSS3:** Para el diseño y la apariencia visual, utilizando variables, Flexbox y Grid Layout.
- **JavaScript (Vanilla) ES6:** Para toda la lógica de la aplicación, incluyendo la manipulación del DOM, la gestión de eventos y la interacción con `localStorage`.
- **JSON:** Como formato para almacenar los datos iniciales de los productos.

## 🚀 Cómo Empezar

Para ejecutar este proyecto localmente, solo necesitas un navegador web. No se requiere un servidor local.

1. Abre el archivo `index.html` en tu navegador web.
2. Si necesitas resetear los productos a su stock original, puedes usar el archivo `util.txt` que se encuentra en la carpeta raíz del proyecto. Copia el contenido del archivo y pega en la consola del navegador.

¡Y eso es todo! Ya puedes interactuar con la tienda online.



## Autor

Roberto Escobar V.


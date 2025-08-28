// Clase Producto ES6
class Producto {
    constructor(id, nombre, precio, stock, imagen, categoria, descripcion = '', etiquetas = []) {
        this.id = id;
        this.nombre = nombre;
        this.precio = precio;
        this.stock = stock;
        this.imagen = imagen;
        this.categoria = categoria;
        this.descripcion = descripcion;
        this.etiquetas = etiquetas;
    }
}

// URL base de la API externa (usaremos una API de prueba)
const API_BASE_URL = 'https://fakestoreapi.com';

// Función para obtener datos usando XMLHttpRequest
const obtenerDatosConXHR = (endpoint, callback) => {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        const url = `${API_BASE_URL}${endpoint}`;
        
        xhr.open('GET', url, true);
        xhr.onload = function() {
            if (xhr.status >= 200 && xhr.status < 300) {
                try {
                    const data = JSON.parse(xhr.responseText);
                    callback(null, data);
                    resolve(data);
                } catch (error) {
                    callback(error, null);
                    reject(error);
                }
            } else {
                const error = new Error(`HTTP error! status: ${xhr.status}`);
                callback(error, null);
                reject(error);
            }
        };
        
        xhr.onerror = function() {
            const error = new Error('Error de red');
            callback(error, null);
            reject(error);
        };
        
        xhr.send();
    });
};

// Función para obtener datos usando Fetch API
const obtenerDatosConFetch = async (endpoint) => {
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error al obtener datos con fetch:', error);
        throw error;
    }
};

// Función para obtener información adicional de productos usando XHR
const obtenerInformacionAdicionalXHR = () => {
    console.log("Obteniendo información adicional con XHR...");
    
    obtenerDatosConXHR('/products', (error, data) => {
        if (error) {
            console.error('Error al obtener información adicional:', error);
            mostrarErrorAPI();
            return;
        }
        
        // Procesar y mostrar información adicional
        mostrarInformacionAdicional(data);
    });
};

// Función para actualizar precios y disponibilidad usando Fetch
const actualizarPreciosYDisponibilidad = async () => {
    console.log("Actualizando precios y disponibilidad con Fetch...");
    
    try {
        const data = await obtenerDatosConFetch('/products');
        
        // Actualizar productos con información de la API
        actualizarProductosDesdeAPI(data);
        
    } catch (error) {
        console.error('Error al actualizar precios y disponibilidad:', error);
        mostrarErrorAPI();
    }
};

// Función para mostrar información adicional en los productos
const mostrarInformacionAdicional = (productosAPI) => {
    const productCards = document.querySelectorAll('.product-card');
    
    productCards.forEach(card => {
        const productId = card.querySelector('.add-to-cart')?.dataset.id;
        if (!productId) return;
        
        const productoAPI = productosAPI.find(p => p.id.toString() === productId);
        if (!productoAPI) return;
        
        // Agregar información adicional (rating) al card del producto
        const ratingInfo = document.createElement('div');
        ratingInfo.className = 'product-rating';
        ratingInfo.innerHTML = `
            <div class="rating-stars">
                ${generarEstrellas(productoAPI.rating?.rate)}
            </div>
            <div class="rating-count">(${productoAPI.rating?.count} reviews)</div>
        `;
        
        const productInfo = card.querySelector('.product-info');
        if (productInfo) {
            // Insertar después del precio
            const priceElement = productInfo.querySelector('.product-price');
            if (priceElement) {
                priceElement.insertAdjacentElement('afterend', ratingInfo);
            }
        }
    });
};

// Función para generar estrellas de rating
const generarEstrellas = (rating) => {
    if (!rating) return '';
    
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    let starsHTML = '';
    
    for (let i = 1; i <= 5; i++) {
        if (i <= fullStars) {
            starsHTML += '<i class="fas fa-star"></i>';
        } else if (i === fullStars + 1 && hasHalfStar) {
            starsHTML += '<i class="fas fa-star-half-alt"></i>';
        } else {
            starsHTML += '<i class="far fa-star"></i>';
        }
    }
    
    return starsHTML;
};

// Función para actualizar productos con datos de la API
const actualizarProductosDesdeAPI = (productosAPI) => {
    productos.forEach((producto, index) => {
        const productoAPI = productosAPI.find(p => p.title === producto.nombre || p.id === producto.id);
        if (productoAPI) {
            // Actualizar precio y stock con datos de la API (simulado)
            // En una aplicación real, esto dependería de la estructura de la API
            productos[index].precio = productoAPI.price * 1000; // Convertir a CLP aproximado
            productos[index].stock = Math.floor(Math.random() * 20) + 1; // Stock aleatorio
            
            // Mostrar notificación de actualización
            mostrarNotificacionActualizacion(producto.nombre);
        }
    });
    
    // Guardar productos actualizados y volver a renderizar
    localStorage.setItem('productos', JSON.stringify(productos));
    renderizarProductos();
    renderizarCarrito();
};

// Función para mostrar notificación de actualización
const mostrarNotificacionActualizacion = (nombreProducto) => {
    const alertasContainer = document.getElementById("productAlerts");
    
    const alertaHTML = `
        <div class="alert alert-info">
            <i class="fas fa-info-circle"></i>
            <div>
                <strong>Actualizado:</strong> ${nombreProducto} - Precio y disponibilidad actualizados desde la API.
            </div>
        </div>
    `;
    
    alertasContainer.insertAdjacentHTML('beforeend', alertaHTML);
    
    // Eliminar la notificación después de 5 segundos
    setTimeout(() => {
        const alerta = alertasContainer.querySelector('.alert-info');
        if (alerta) {
            alerta.remove();
        }
    }, 5000);
};

// Función para mostrar error de API
const mostrarErrorAPI = () => {
    const alertasContainer = document.getElementById("productAlerts");
    
    const alertaHTML = `
        <div class="alert alert-warning">
            <i class="fas fa-exclamation-triangle"></i>
            <div>
                <strong>Error de conexión:</strong> No se pudieron obtener los datos actualizados de la API.
            </div>
        </div>
    `;
    
    alertasContainer.insertAdjacentHTML('beforeend', alertaHTML);
};

// Función para mostrar mensaje de método API utilizado
const mostrarMensajeAPI = (mensaje) => {
    const alertasContainer = document.getElementById("productAlerts");
    
    const alertaHTML = `
        <div class="alert alert-success api-method-message">
            <i class="fas fa-info-circle"></i>
            <div>
                <strong>Método API:</strong> ${mensaje}
            </div>
        </div>
    `;
    
    alertasContainer.insertAdjacentHTML('beforeend', alertaHTML);
    
    // Eliminar el mensaje después de 3 segundos
    setTimeout(() => {
        const mensaje = alertasContainer.querySelector('.api-method-message');
        if (mensaje) {
            mensaje.remove();
        }
    }, 3000);
};

// Agregar botones para probar ambas funcionalidades
const agregarBotonesAPI = () => {
    const filtrosContainer = document.querySelector('.filtros-container');
    
    if (!filtrosContainer) return;
    
    const botonesHTML = `
        <div class="filtro">
            <label>Obtener datos API:</label>
            <div class="api-buttons">
                <button id="btnXHR" class="api-btn">
                    <i class="fas fa-code"></i> Usar XHR
                </button>
                <button id="btnFetch" class="api-btn">
                    <i class="fas fa-sync-alt"></i> Usar Fetch
                </button>
            </div>
        </div>
    `;
    
    filtrosContainer.insertAdjacentHTML('beforeend', botonesHTML);
    
    // Agregar event listeners a los botones
    document.getElementById('btnXHR').addEventListener('click', () => {
        mostrarMensajeAPI('Obteniendo datos con XMLHttpRequest (XHR)');
        obtenerInformacionAdicionalXHR();
    });
    document.getElementById('btnFetch').addEventListener('click', () => {
        mostrarMensajeAPI('Obteniendo datos con Fetch API');
        actualizarPreciosYDisponibilidad();
    });
};

// Modificar el evento DOMContentLoaded para incluir la inicialización de los botones API
document.addEventListener("DOMContentLoaded", () => {
    // Asegurarse de que el código solo se ejecute en la página principal
    if (document.getElementById('productsGrid')) {
        cargarProductos(() => {
            renderizarProductos();
            renderizarCarrito();
            inicializarFiltros();
            inicializarEventListeners();
            agregarBotonesAPI(); // Agregar botones para probar las APIs
            
            // Obtener información adicional automáticamente al cargar la página
            obtenerInformacionAdicionalXHR();
        });
    }

    // Configurar el botón de admin
    const btnAdmin = document.getElementById('btnAdmin');
    if (btnAdmin) {
        btnAdmin.addEventListener('click', function() {
            alert('Función de administración no implementada en este ejemplo.');
        });
    }
});

// Variables globales
import { formatearMoneda } from './utils.js';

let productos = [];
let carrito = [];

// Función para cargar productos de forma asíncrona
const cargarProductos = async (callback) => {
    const mapearProductos = (datos) => {
        return datos.map(p => new Producto(
            p.id,
            p.nombre,
            p.precio,
            p.stock,
            p.imagen,
            p.categoria,
            p.descripcion || '',
            p.etiquetas || []
        ));
    };

    try {
        const productosGuardados = localStorage.getItem('productos');
        if (productosGuardados) {
            console.log("Cargando productos desde localStorage...");
            productos = mapearProductos(JSON.parse(productosGuardados));
        } else {
            console.log("Cargando productos desde productos.json...");
            const response = await fetch('./productos.json');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const rawData = await response.json();
            localStorage.setItem('productos', JSON.stringify(rawData.productos));
            productos = mapearProductos(rawData.productos);
        }
        callback?.();
    } catch (error) {
        console.error('Error al cargar productos:', error);
        // Opcional: mostrar un mensaje de error en la UI
    }
};

const obtenerMensajeStock = stock => {
    if (stock === 0) return { mensaje: "AGOTADO", clase: "stock-none" };
    if (stock === 1) return { mensaje: "¡ÚLTIMO PRODUCTO!", clase: "stock-last" };
    if (stock < 4) return { mensaje: `Solo quedan ${stock} unidades`, clase: "stock-low" };
    return { mensaje: "En stock", clase: "stock-high" };
};

const renderizarProductos = (productosParaRenderizar = productos) => {
    const productsGrid = document.getElementById("productsGrid");
    const alertasContainer = document.getElementById("productAlerts");

    productsGrid.innerHTML = "";
    alertasContainer.innerHTML = "";

    const productosAgotados = productosParaRenderizar.filter(producto => producto.stock === 0);
    if (productosAgotados.length > 0) {
        let alertaHTML = '<div class="alert alert-danger">';
        alertaHTML += '<i class="fas fa-exclamation-triangle"></i>';
        alertaHTML += '<div>';
        alertaHTML += '<strong>Atención:</strong> Algunos productos se encuentran agotados. ';
        alertaHTML += 'Estamos trabajando para reponer stock lo antes posible.';
        alertaHTML += '</div></div>';

        alertasContainer.innerHTML = alertaHTML;
    }

    let productosHTML = "";
    productosParaRenderizar.forEach(producto => {
        const stockInfo = obtenerMensajeStock(producto.stock);

        let productoHTML = '<div class="product-card">';
        productoHTML += '<div class="product-image">';
        productoHTML += `<img src="${producto.imagen}" alt="${producto.nombre}" class="product-image">`;
        productoHTML += '</div>';
        productoHTML += '<div class="product-info">';
        productoHTML += `<h3 class="product-name">${producto.nombre}</h3>`;
        productoHTML += `<div class="product-price">${formatearMoneda(producto.precio)}</div>`;
        productoHTML += `<div class="product-stock ${stockInfo.clase}">${stockInfo.mensaje}</div>`;

        if (producto.stock > 0) {
            productoHTML += `<button class="add-to-cart" data-id="${producto.id}">`;
            productoHTML += '<i class="fas fa-cart-plus"></i> Añadir al carrito';
            productoHTML += '</button>';
        } else {
            productoHTML += '<button class="add-to-cart" disabled>';
            productoHTML += '<i class="fas fa-ban"></i> Agotado';
            productoHTML += '</button>';
        }

        productoHTML += '</div></div>';
        productosHTML += productoHTML;
    });

    productsGrid.innerHTML = productosHTML;
};

function renderizarCarrito() {
    const cartContainer = document.getElementById("cartContainer");
    const cartCount = document.getElementById("cartCount");

    cartCount.textContent = carrito.reduce(function (total, item) {
        return total + item.cantidad;
    }, 0);
    if (carrito.length === 0) {
        cartContainer.innerHTML = `<div class="empty-cart">`;
        cartContainer.innerHTML += `<i class="fas fa-shopping-cart"></i>`;
        cartContainer.innerHTML += `<p>Tu carrito de compras está vacío</p>`;
        cartContainer.innerHTML += `<p>¡Agrega algunos productos para comenzar!</p>`;
        cartContainer.innerHTML += `</div>`;
        return;
    }

    let carritoHTML = `<div class="cart-header">`;
    carritoHTML += `<h3 class="cart-title">Productos seleccionados</h3>`;
    carritoHTML += `<button class="clear-cart">`;
    carritoHTML += `<i class="fas fa-trash"></i> Limpiar carrito`;
    carritoHTML += `</button>`;
    carritoHTML += `</div>`;

    carritoHTML += `<div class="cart-items">`;

    let totalCarrito = 0;

    carrito.forEach(function (item) {
        const producto = productos.find(function (p) {
            return p.id === item.id;
        });

        const totalItem = producto.precio * item.cantidad;
        totalCarrito += totalItem;

        carritoHTML += `<div class="cart-item">`;
        carritoHTML += `<div class="item-info">`;
        carritoHTML += `<div class="item-image">`;
        carritoHTML += `<img src="${producto.imagen}" alt="${producto.nombre}" class="item-image">`;
        carritoHTML += `</div>`;
        carritoHTML += `<div class="item-details">`;
        carritoHTML += `<h3>${producto.nombre}</h3>`;
        carritoHTML += `<div class="item-price">${formatearMoneda(producto.precio)}</div>`;
        carritoHTML += `</div>`;
        carritoHTML += `</div>`;

        carritoHTML += `<div class="item-actions">`;
        carritoHTML += `<div class="item-quantity">`;
        carritoHTML += `<button class="quantity-btn" data-id="${item.id}" data-change="-1" ${item.cantidad <= 1 ? 'disabled' : ''}>-</button>`;
        carritoHTML += `<input type="text" class="quantity-input" value="${item.cantidad}" readonly>`;
        carritoHTML += `<button class="quantity-btn" data-id="${item.id}" data-change="1" ${item.cantidad >= producto.stock ? 'disabled' : ''}>+</button>`;
        carritoHTML += `</div>`;
        carritoHTML += `<div class="item-total">${formatearMoneda(totalItem)}</div>`;
        carritoHTML += `<button class="remove-item" data-id="${item.id}"><i class="fas fa-times"></i></button>`;
        carritoHTML += `</div>`;
        carritoHTML += `</div>`;
    });

    carritoHTML += `</div>`;

    carritoHTML += `<div class="cart-summary">`;
    carritoHTML += `<div class="summary-row">`;
    carritoHTML += `<span>Subtotal:</span>`;
    carritoHTML += `<span>${formatearMoneda(totalCarrito)}</span>`;
    carritoHTML += `</div>`;
    carritoHTML += `<div class="summary-row">`;
    carritoHTML += `<span>Envío:</span>`;
    carritoHTML += `<span>Gratis</span>`;
    carritoHTML += `</div>`;
    carritoHTML += `<div class="summary-row summary-total">`;
    carritoHTML += `<span>Total:</span>`;
    carritoHTML += `<span>${formatearMoneda(totalCarrito)}</span>`;
    carritoHTML += `</div>`;
    carritoHTML += `<button id="checkout-btn" class="checkout-btn">`;
    carritoHTML += `<i class="fas fa-check"></i> Finalizar Compra`;
    carritoHTML += `</button>`;
    carritoHTML += `</div>`;

    cartContainer.innerHTML = carritoHTML;

   }

    // Simulación de actualización de stock en el servidor
    const actualizarStockServidor = (idProducto, cantidadComprada) => {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const producto = productos.find(p => p.id === idProducto);
                if (!producto) {
                    reject(`Error: Producto con ID ${idProducto} no encontrado.`);
                } else if (producto.stock < cantidadComprada) {
                    reject(`Error: No hay suficiente stock para ${producto.nombre}.`);
                } else {
                    // Simula la actualización en el servidor
                    console.log(`Stock de ${producto.nombre} actualizado a ${producto.stock - cantidadComprada}`);
                    resolve({ success: true, id: idProducto, nuevoStock: producto.stock - cantidadComprada });
                }
            }, 2000); // Simula un retraso de red de 2 segundos
        });
    };

    // Simulación de notificación por correo
    const notificarPorCorreo = (destinatario, asunto, cuerpo, detalle) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                alert(`Correo enviado a: ${destinatario} \nAsunto: ${asunto}\nCuerpo: ${cuerpo}\n\n${detalle}`);
                resolve({ success: true, message: 'Correo enviado exitosamente' });
            }, 1000); // Simula un retraso del servidor de correo de 1.5 segundos
        });
    };


      // Función para finalizar la compra
      async function finalizarCompra() {
        console.log('--- INICIO PROCESO DE CHECKOUT ---');
        if (carrito.length === 0) {
            alert('Tu carrito está vacío.');
            return;
        }

        const checkoutBtn = document.getElementById('checkout-btn');
        if (checkoutBtn) {
            checkoutBtn.disabled = true;
            checkoutBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Procesando...';
        }

        try {
            // 1. Verificar stock y actualizarlo en el "servidor"
            const promesasStock = carrito.map(item => {
                return actualizarStockServidor(item.id, item.cantidad);
            });

            await Promise.all(promesasStock);

            // Si todas las promesas se resuelven, actualizamos el stock localmente
            carrito.forEach(item => {
                const producto = productos.find(p => p.id === item.id);
                if(producto) {
                    producto.stock -= item.cantidad;
                }
            });
            
            // 2. Simular notificación por correo
            let detalleCompra = '';
            let totalCompra = 0;
            console.log('Construyendo detalle de la compra...');
            carrito.forEach(item => {
                console.log(`Procesando item del carrito:`, item);
                const producto = productos.find(p => p.id === item.id);
                if (producto) {
                    console.log(`Producto encontrado:`, producto);
                    const subtotal = item.cantidad * producto.precio;
                    detalleCompra += `${item.cantidad} x ${producto.nombre} - Subtotal: ${formatearMoneda(subtotal)}\n`;
                    totalCompra += subtotal;
                } else {
                    console.error(`Producto con ID ${item.id} no encontrado en la lista de productos.`);
                }
            });

            detalleCompra += `\nTotal: ${formatearMoneda(totalCompra)}`;

            console.log(`Detalle final: ${detalleCompra}`);
            await notificarPorCorreo('responsable@tecnochile.cl', 'Nueva Venta Realizada', `Se ha realizado una nueva venta con los siguientes productos:`, detalleCompra);

            // 3. Limpiar carrito y actualizar UI
            let resumenCompra = '¡Compra realizada con éxito!\n\nResumen de tu compra:\n';
            carrito.forEach(item => {
                const producto = productos.find(p => p.id === item.id);
                if (producto) {
                    resumenCompra += `- ${item.cantidad} x ${producto.nombre}\n`;
                }
            });
            resumenCompra += '\nGracias por tu preferencia.';

            alert(resumenCompra);
            console.log('Mostrando alert con el siguiente resumen:', resumenCompra);
            console.log('--- FIN PROCESO DE CHECKOUT ---');
            carrito = [];
            localStorage.setItem('productos', JSON.stringify(productos)); // Guardar el nuevo stock
            renderizarProductos();
            renderizarCarrito();

        } catch (error) {
            alert(`Error al procesar la compra: ${error}`);
            const checkoutBtn = document.querySelector('.checkout-btn');
            if (checkoutBtn) {
                 checkoutBtn.disabled = false;
                 checkoutBtn.innerHTML = '<i class="fas fa-check"></i> Finalizar Compra';
             }
        }
    }

    const inicializarFiltros = () => {
        const filtroCategoria = document.getElementById("filtroCategoria");
        const filtroPrecio = document.getElementById("filtroPrecio");
        const precioMaximoValor = document.getElementById("precioMaximoValor");
        const filtroTexto = document.getElementById("filtroTexto");

        // Llenar select de categorías, asegurando que 'Todas' esté presente
        filtroCategoria.innerHTML = '<option value="Todas">Todas las categorías</option>';
        const categoriasUnicas = [...new Set(productos.map(p => p.categoria))];
        categoriasUnicas.forEach(categoria => {
            const option = document.createElement('option');
            option.value = categoria;
            option.textContent = categoria;
            filtroCategoria.appendChild(option);
        });

        if (productos.length > 0) {
            const maxPrice = Math.max(...productos.map(p => p.precio));
            filtroPrecio.max = maxPrice;
            filtroPrecio.value = maxPrice;
            precioMaximoValor.textContent = formatearMoneda(maxPrice);
        }

        filtroPrecio.addEventListener("input", e => {
            precioMaximoValor.textContent = formatearMoneda(parseInt(e.target.value));
            aplicarFiltros();
        });

        filtroCategoria.addEventListener('change', aplicarFiltros);
        filtroPrecio.addEventListener('input', aplicarFiltros);
        filtroTexto.addEventListener('input', aplicarFiltros);
    };

    const aplicarFiltros = () => {
        const categoria = document.getElementById("filtroCategoria").value;
        const precioMax = parseFloat(document.getElementById("filtroPrecio").value);
        const texto = document.getElementById("filtroTexto").value.toLowerCase();

        const productosFiltrados = productos.filter(producto => {
            const categoriaMatch = categoria === "Todas" || producto.categoria === categoria;
            const precioMatch = producto.precio <= precioMax;
            const textoMatch = !texto || 
                            (producto.nombre && producto.nombre.toLowerCase().includes(texto)) || 
                            (producto.descripcion && producto.descripcion.toLowerCase().includes(texto)) || 
                            (producto.etiquetas && producto.etiquetas.join(' ').toLowerCase().includes(texto));

            return categoriaMatch && precioMatch && textoMatch;
        });

        renderizarProductos(productosFiltrados);
    };

    function agregarAlCarrito(id) {
        var producto = productos.find(function (p) {
            return p.id === id;
        });

        if (!producto || producto.stock <= 0) {
            alert("Este producto no está disponible");
            return;
        }

        var itemExistente = carrito.find(function (item) {
            return item.id === id;
        });

        if (itemExistente) {
            if (itemExistente.cantidad < producto.stock) {
                itemExistente.cantidad++;
            } else {
                alert("No hay suficiente stock para agregar más unidades de este producto");
            }
        } else {
            carrito.push({
                id: id,
                cantidad: 1
            });
        }

        renderizarCarrito();
    }

    function modificarCantidad(id, cambio) {
        var item = carrito.find(function (i) {
            return i.id === id;
        });

        if (!item) return;

        var producto = productos.find(function (p) {
            return p.id === id;
        });

        var nuevaCantidad = item.cantidad + cambio;

        if (nuevaCantidad < 1) {
            eliminarDelCarrito(id);
            return;
        }

        if (nuevaCantidad > producto.stock) {
            alert("No hay suficiente stock para agregar más unidades de este producto");
            return;
        }

        item.cantidad = nuevaCantidad;
        renderizarCarrito();
    }

    function eliminarDelCarrito(id) {
        carrito = carrito.filter(function (item) {
            return item.id !== id;
        });

        renderizarCarrito();
    }

    function limpiarCarrito() {
        if (confirm("¿Estás seguro de que deseas vaciar el carrito?")) {
            carrito = [];
            renderizarCarrito();
        }
    }

    function enviarCorreoProductosAgotados(productosAgotados) {
        console.log("Productos agotados: Enviando correo al responsable...");
        console.log("Productos agotados después de la venta:");

        productosAgotados.forEach(function (nombre) {
            console.log("- " + nombre);
        });

        // En un entorno real, aquí se haría una petición al servidor
        alert("Se han agotado algunos productos. Se ha notificado al responsable para reponer stock.");
    }

    const inicializarEventListeners = () => {
        const productsGrid = document.getElementById('productsGrid');
        const cartContainer = document.getElementById('cartContainer');

        if (productsGrid) {
            productsGrid.addEventListener('click', (e) => {
                const button = e.target.closest('.add-to-cart');
                if (button) {
                    const id = parseInt(button.dataset.id);
                    agregarAlCarrito(id);
                }
            });
        }

        if (cartContainer) {
            cartContainer.addEventListener('click', (e) => {
                const button = e.target.closest('button');
                if (!button) return;

                if (button.classList.contains('clear-cart')) {
                    limpiarCarrito();
                } else if (button.classList.contains('quantity-btn')) {
                    const id = parseInt(button.dataset.id);
                    const change = parseInt(button.dataset.change);
                    modificarCantidad(id, change);
                } else if (button.classList.contains('remove-item')) {
                    const id = parseInt(button.dataset.id);
                    eliminarDelCarrito(id);
                } else if (button.classList.contains('checkout-btn')) {
                    finalizarCompra();
                }
            });
        }
    };

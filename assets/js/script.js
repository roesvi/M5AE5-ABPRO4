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

    document.addEventListener("DOMContentLoaded", () => {
        // Asegurarse de que el código solo se ejecute en la página principal
        if (document.getElementById('productsGrid')) {
            cargarProductos(() => {
                renderizarProductos();
                renderizarCarrito();
                inicializarFiltros();
                inicializarEventListeners();
            });
        }

        // Configurar el botón de admin
        document.getElementById('btnAdmin').addEventListener('click', function() {
            alert('Función de administración no implementada en este ejemplo.');
        });
    });
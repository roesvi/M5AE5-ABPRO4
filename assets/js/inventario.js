import { formatearMoneda } from './utils.js';

// Definición de la clase Producto para este módulo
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

let productos = [];

document.addEventListener("DOMContentLoaded", () => {
    productos = JSON.parse(localStorage.getItem('productos')) || [];
    cargarInventario();
    cargarFiltroCategorias();
    inicializarEventListenersInventario();
});

const cargarInventario = (categoriaFiltro = 'todas') => {
    let productosFiltrados = productos;
    if (categoriaFiltro !== 'todas') {
        productosFiltrados = productos.filter(p => p.categoria === categoriaFiltro);
    }
    const tbody = document.getElementById("inventarioBody");
    tbody.innerHTML = "";

    productosFiltrados.forEach(producto => {

        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${producto.id}</td>
            <td>${producto.nombre}</td>
            <td>${producto.descripcion}</td>
            <td>${formatearMoneda(producto.precio)}</td>
            <td>${producto.categoria}</td>
            <td>${producto.stock}</td>
            <td>
                <button class="btn-editar" data-id="${producto.id}">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-eliminar" data-id="${producto.id}">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });


};

const mostrarFormulario = (id = null) => {
    const container = document.getElementById("formularioContainer");
    let producto = id ? productos.find(p => p.id == id) : null;
    
    container.innerHTML = `
        <h3>${id ? 'Editar' : 'Nuevo'} Producto</h3>
        <form id="formProducto">
            <input type="hidden" id="productoId" value="${id || ''}">
            
            <div class="form-group">
                <label for="nombre">Nombre</label>
                <input type="text" id="nombre" value="${producto?.nombre || ''}" required>
            </div>
            <div class="form-group">
                <label for="descripcion">Descripción</label>
                <textarea id="descripcion" required>${producto?.descripcion || ''}</textarea>
            </div>
            <div class="form-group">
                <label for="precio">Precio</label>
                <input type="number" id="precio" value="${producto?.precio || ''}" required>
            </div>
            <div class="form-group">
                <label for="stock">Stock</label>
                <input type="number" id="stock" value="${producto?.stock || ''}" required>
            </div>
            <div class="form-group">
                <label for="categoria">Categoría</label>
                <input type="text" id="categoria" value="${producto?.categoria || ''}" required>
            </div>
            <div class="form-group">
                <label for="imagen">Imagen</label>
                <input type="text" id="imagen" value="${producto?.imagen || ''}" required>
            </div>
            <div class="form-group">
                <label for="etiquetas">Etiquetas (separadas por comas)</label>
                <input type="text" id="etiquetas" 
                    value="${producto?.etiquetas?.join(', ') || ''}">
            </div>
            
            <button class="btn" type="submit">Guardar</button>
            <button class="btn" type="button" id="btnCancelar">Cancelar</button>
        </form>
    `;
    
    container.classList.remove("hidden");
    

};

const guardarProducto = e => {
    e.preventDefault();
    console.log("Attempting to save product...");

    const id = document.getElementById("productoId").value;
    const productoData = {
        nombre: document.getElementById("nombre").value,
        precio: parseFloat(document.getElementById("precio").value),
        stock: parseInt(document.getElementById("stock").value),
        categoria: document.getElementById("categoria").value,
        imagen: document.getElementById("imagen").value,
        descripcion: document.getElementById("descripcion").value,
        etiquetas: document.getElementById("etiquetas").value.split(',').map(e => e.trim()).filter(e => e)
    };

    console.log("Form data collected:", { id, ...productoData });

    if (id) {
        console.log(`Editing existing product with ID: ${id}`);
        const index = productos.findIndex(p => p.id == id);
        if (index !== -1) {
            productos[index] = { ...productos[index], ...productoData };
        }
    } else {
        console.log("Creating a new product.");
        const newId = productos.length > 0 ? Math.max(...productos.map(p => p.id)) + 1 : 1;
        const nuevoProducto = new Producto(newId, productoData.nombre, productoData.precio, productoData.stock, productoData.imagen, productoData.categoria, productoData.descripcion, productoData.etiquetas);
        console.log("New product object:", nuevoProducto);
        productos.push(nuevoProducto);
    }

    console.log("Products array before saving to localStorage:", productos);
    localStorage.setItem('productos', JSON.stringify(productos));
    cargarInventario();
    document.getElementById("formularioContainer").classList.add("hidden");
};

const cargarFiltroCategorias = () => {
    const filtroCategoria = document.getElementById('filtroCategoria');
    
    const categorias = [...new Set(productos.map(p => p.categoria))];
    
    categorias.forEach(categoria => {
        const option = document.createElement('option');
        option.value = categoria;
        option.textContent = categoria;
        filtroCategoria.appendChild(option);
    });

    filtroCategoria.addEventListener('change', (e) => {
        cargarInventario(e.target.value);
    });
};

const eliminarProducto = id => {
    if (!confirm("¿Eliminar este producto permanentemente?")) return;
    
    productos = productos.filter(p => p.id != id);
    localStorage.setItem('productos', JSON.stringify(productos));
    cargarInventario();
};

const inicializarEventListenersInventario = () => {
    const inventarioBody = document.getElementById('inventarioBody');
    const formularioContainer = document.getElementById('formularioContainer');

    // Listener para botones en la tabla de inventario
    if (inventarioBody) {
        inventarioBody.addEventListener('click', e => {
            const btnEditar = e.target.closest('.btn-editar');
            const btnEliminar = e.target.closest('.btn-eliminar');

            if (btnEditar) {
                mostrarFormulario(btnEditar.dataset.id);
            } else if (btnEliminar) {
                eliminarProducto(btnEliminar.dataset.id);
            }
        });
    }

    // Listener para botones de control del formulario
    document.body.addEventListener('click', e => {
        // Botón para mostrar el formulario de nuevo producto
        if (e.target.id === 'btnNuevoProducto') {
            mostrarFormulario();
        }
        // Botón para cancelar en el formulario
        if (e.target.id === 'btnCancelar') {
            formularioContainer.classList.add('hidden');
        }
    });

    // Listener para el envío del formulario
    if (formularioContainer) {
        formularioContainer.addEventListener('submit', e => {
            if (e.target.id === 'formProducto') {
                guardarProducto(e);
            }
        });
    }
};
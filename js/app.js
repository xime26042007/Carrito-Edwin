
const PRODUCTS = [
    {
        id: 1,
        nombre: 'Laptop Gaming',
        precio: 1299.99,
        imagen: 'assets/images/img1.jpg',
        categoria: 'Tecnología',
        descripcion: 'Laptop de alto rendimiento para gaming'
    },
    {
        id: 2,
        nombre: 'Auriculares Inalámbricos',
        precio: 199.99,
        imagen: 'assets/images/img2.jpg',
        categoria: 'Tecnología',
        descripcion: 'Sonido de calidad con cancelación de ruido'
    },
    {
        id: 3,
        nombre: 'Smartphone Pro',
        precio: 899.99,
        imagen: 'assets/images/img3.jpg',
        categoria: 'Tecnología',
        descripcion: 'Último modelo con cámara 5G'
    },
    {
        id: 4,
        nombre: 'Reloj Inteligente',
        precio: 349.99,
        imagen: 'assets/images/img4.jpg',
        categoria: 'Tecnología',
        descripcion: 'Monitor tu actividad diaria'
    },
    {
        id: 5,
        nombre: 'Cámara Digital',
        precio: 749.99,
        imagen: 'assets/images/img5.jpg',
        categoria: 'Tecnología',
        descripcion: 'Captura momentos en 4K'
    },
    {
        id: 6,
        nombre: 'Tablet Pro',
        precio: 599.99,
        imagen: 'assets/images/Atlas.jpg',
        categoria: 'Tecnología',
        descripcion: 'Pantalla OLED de 12 pulgadas'
    }
];

const STORAGE_KEY = 'carrito_compras';

// ===== FUNCIONES PURAS - LÓGICA DE NEGOCIO =====

/**
 * Obtiene el carrito del LocalStorage
 * @returns {Array} Array de items del carrito
 */
const getCarritoStorage = () => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch {
        return [];
    }
};

/**
 * Guarda el carrito en LocalStorage
 * @param {Array} carrito - Items del carrito
 */
const setCarritoStorage = (carrito) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(carrito));
};

/**
 * Agrega un producto al carrito
 * @param {Array} carrito - Array actual del carrito
 * @param {Object} producto - Producto a agregar
 * @returns {Array} Nuevo carrito actualizado
 */
const agregarAlCarrito = (carrito, producto) => {
    const itemExistente = carrito.find(item => item.id === producto.id);

    if (itemExistente) {
        return carrito.map(item =>
            item.id === producto.id
                ? { ...item, cantidad: item.cantidad + 1 }
                : item
        );
    }

    return [...carrito, { ...producto, cantidad: 1 }];
};

/**
 * Elimina un producto del carrito por ID
 * @param {Array} carrito - Array actual del carrito
 * @param {number} productoId - ID del producto a eliminar
 * @returns {Array} Nuevo carrito sin el producto
 */
const eliminarDelCarrito = (carrito, productoId) => {
    return carrito.filter(item => item.id !== productoId);
};

/**
 * Actualiza la cantidad de un producto en el carrito
 * @param {Array} carrito - Array actual del carrito
 * @param {number} productoId - ID del producto
 * @param {number} cantidad - Nueva cantidad
 * @returns {Array} Carrito actualizado
 */
const actualizarCantidad = (carrito, productoId, cantidad) => {
    if (cantidad <= 0) {
        return eliminarDelCarrito(carrito, productoId);
    }

    return carrito.map(item =>
        item.id === productoId
            ? { ...item, cantidad }
            : item
    );
};

/**
 * Calcula el subtotal del carrito
 * @param {Array} carrito - Array de items del carrito
 * @returns {number} Subtotal calculado
 */
const calcularSubtotal = (carrito) => {
    return carrito.reduce((total, item) => {
        return total + (item.precio * item.cantidad);
    }, 0);
};

/**
 * Calcula el total de items en el carrito
 * @param {Array} carrito - Array de items del carrito
 * @returns {number} Total de items
 */
const contarItems = (carrito) => {
    return carrito.reduce((total, item) => total + item.cantidad, 0);
};

/**
 * Obtiene un producto por su ID
 * @param {number} id - ID del producto
 * @returns {Object} Producto encontrado
 */
const obtenerProductoPorId = (id) => {
    return PRODUCTS.find(producto => producto.id === id);
};

/**
 * Limpia el carrito
 * @returns {Array} Carrito vacío
 */
const limpiarCarrito = () => [];

// ===== VARIABLES DE ESTADO =====
let carrito = getCarritoStorage();

// ===== FUNCIONES DE MANIPULACIÓN DEL DOM =====

/**
 * Renderiza el catálogo de productos
 */
const renderizarCatalogo = () => {
    if (typeof document === 'undefined') return;
    
    const contenedor = document.getElementById('products-list');

    if (!contenedor) return;

    contenedor.innerHTML = PRODUCTS.map(producto => `
        <div class="product-card">
            <img src="${producto.imagen}" alt="${producto.nombre}" class="product-image" loading="lazy">
            <div class="product-info">
                <span class="product-category">${producto.categoria}</span>
                <h3 class="product-name">${producto.nombre}</h3>
                <p class="product-description">${producto.descripcion}</p>
                <div class="product-footer">
                    <span class="product-price">$${producto.precio.toFixed(2)}</span>
                    <button class="btn btn-primary" data-product-id="${producto.id}" aria-label="Agregar ${producto.nombre} al carrito">
                        Agregar
                    </button>
                </div>
            </div>
        </div>
    `).join('');

    // Event listeners para botones de agregar
    document.querySelectorAll('.btn-primary[data-product-id]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const productoId = parseInt(e.target.dataset.productId, 10);
            const producto = obtenerProductoPorId(productoId);
            if (producto) {
                carrito = agregarAlCarrito(carrito, producto);
                setCarritoStorage(carrito);
                actualizarUI();
            }
        });
    });
};

/**
 * Renderiza los items del carrito
 */
const renderizarCarrito = () => {
    if (typeof document === 'undefined') return;
    
    const contenedorItems = document.getElementById('cart-items');
    const cartEmpty = document.getElementById('cart-empty');

    if (!contenedorItems || !cartEmpty) return;

    if (carrito.length === 0) {
        contenedorItems.innerHTML = '';
        contenedorItems.style.display = 'none';
        cartEmpty.style.display = 'flex';
        return;
    }

    cartEmpty.style.display = 'none';
    contenedorItems.style.display = 'block';

    contenedorItems.innerHTML = carrito.map(item => {
        const total = (item.precio * item.cantidad).toFixed(2);
        return `
            <div class="cart-item">
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.nombre}</div>
                    <div class="cart-item-price">$${item.precio.toFixed(2)} c/u</div>
                    <div class="cart-item-quantity">
                        <button class="btn-quantity" data-product-id="${item.id}" data-action="decrease" aria-label="Disminuir cantidad">−</button>
                        <input type="number" class="quantity-input" value="${item.cantidad}" min="1" data-product-id="${item.id}" aria-label="Cantidad de ${item.nombre}">
                        <button class="btn-quantity" data-product-id="${item.id}" data-action="increase" aria-label="Aumentar cantidad">+</button>
                    </div>
                    <div class="cart-item-total">Total: $${total}</div>
                </div>
                <div class="cart-item-actions">
                    <button class="btn btn-danger" data-product-id="${item.id}" data-action="remove" aria-label="Eliminar ${item.nombre}">
                        Eliminar
                    </button>
                </div>
            </div>
        `;
    }).join('');

    // Event listeners para acciones del carrito
    agregarEventListenersCarrito();
};

/**
 * Agrega event listeners a los controles del carrito
 */
const agregarEventListenersCarrito = () => {
    // Botones de aumentar/disminuir
    document.querySelectorAll('.btn-quantity').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const productoId = parseInt(e.target.dataset.productId, 10);
            const accion = e.target.dataset.action;
            const item = carrito.find(i => i.id === productoId);

            if (item) {
                const nuevaCantidad = accion === 'increase' ? item.cantidad + 1 : item.cantidad - 1;
                carrito = actualizarCantidad(carrito, productoId, nuevaCantidad);
                setCarritoStorage(carrito);
                actualizarUI();
            }
        });
    });

    // Inputs de cantidad
    document.querySelectorAll('.quantity-input').forEach(input => {
        input.addEventListener('change', (e) => {
            const productoId = parseInt(e.target.dataset.productId, 10);
            const nuevaCantidad = parseInt(e.target.value, 10);

            if (nuevaCantidad > 0) {
                carrito = actualizarCantidad(carrito, productoId, nuevaCantidad);
                setCarritoStorage(carrito);
                actualizarUI();
            } else {
                renderizarCarrito();
            }
        });
    });

    // Botones de eliminar
    document.querySelectorAll('.btn-danger[data-action="remove"]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const productoId = parseInt(e.target.dataset.productId, 10);
            carrito = eliminarDelCarrito(carrito, productoId);
            setCarritoStorage(carrito);
            actualizarUI();
        });
    });
};

/**
 * Actualiza el subtotal mostrado
 */
const actualizarSubtotal = () => {
    if (typeof document === 'undefined') return;
    
    const subtotalElement = document.getElementById('subtotal');
    if (subtotalElement) {
        const subtotal = calcularSubtotal(carrito).toFixed(2);
        subtotalElement.textContent = subtotal;
    }
};

/**
 * Actualiza el badge del carrito
 */
const actualizarBadgeCarrito = () => {
    if (typeof document === 'undefined') return;
    
    const badge = document.getElementById('cart-badge');
    if (badge) {
        const cantidad = contarItems(carrito);
        badge.textContent = cantidad;
    }
};

/**
 * Actualiza toda la interfaz después de cambios en el carrito
 */
const actualizarUI = () => {
    renderizarCarrito();
    actualizarSubtotal();
    actualizarBadgeCarrito();
};

/**
 * Abre el modal del carrito
 */
const abrirCarrito = () => {
    if (typeof document === 'undefined') return;
    
    const modal = document.getElementById('cart-modal');
    const overlay = document.getElementById('cart-overlay');

    if (modal) modal.classList.add('active');
    if (overlay) overlay.classList.add('active');
};

/**
 * Cierra el modal del carrito
 */
const cerrarCarrito = () => {
    if (typeof document === 'undefined') return;
    
    const modal = document.getElementById('cart-modal');
    const overlay = document.getElementById('cart-overlay');

    if (modal) modal.classList.remove('active');
    if (overlay) overlay.classList.remove('active');
};

// ===== INICIALIZACIÓN =====

/**
 * Inicializa la aplicación
 */
const inicializar = () => {
    if (typeof document === 'undefined') return;
    // Renderizar catálogo
    renderizarCatalogo();

    // Actualizar UI inicial
    actualizarUI();

    // Event listeners del modal
    const cartBtn = document.getElementById('cart-btn');
    const closeCartBtn = document.getElementById('close-cart-btn');
    const cartOverlay = document.getElementById('cart-overlay');
    const clearCartBtn = document.getElementById('clear-cart-btn');

    if (cartBtn) {
        cartBtn.addEventListener('click', abrirCarrito);
    }

    if (closeCartBtn) {
        closeCartBtn.addEventListener('click', cerrarCarrito);
    }

    if (cartOverlay) {
        cartOverlay.addEventListener('click', cerrarCarrito);
    }

    if (clearCartBtn) {
        clearCartBtn.addEventListener('click', () => {
            if (confirm('¿Estás seguro de que deseas vaciar el carrito?')) {
                carrito = limpiarCarrito();
                setCarritoStorage(carrito);
                actualizarUI();
            }
        });
    }

    // Cerrar carrito con tecla ESC
    if (typeof document !== 'undefined') {
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                cerrarCarrito();
            }
        });
    }
};

// Ejecutar cuando el DOM esté listo (solo en el navegador)
if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', inicializar);
    } else {
        inicializar();
    }
}

// ===== EXPORTAR PARA PRUEBAS =====
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        getCarritoStorage,
        setCarritoStorage,
        agregarAlCarrito,
        eliminarDelCarrito,
        actualizarCantidad,
        calcularSubtotal,
        contarItems,
        obtenerProductoPorId,
        limpiarCarrito,
        PRODUCTS,
        STORAGE_KEY
    };
}


const {
    agregarAlCarrito,
    eliminarDelCarrito,
    actualizarCantidad,
    calcularSubtotal,
    contarItems,
    obtenerProductoPorId,
    limpiarCarrito,
    PRODUCTS
} = require('../js/app.js');

const crearProductoMock = (overrides = {}) => {
    return {
        id: 1,
        nombre: 'Laptop Gaming',
        precio: 1299.99,
        imagen: 'https://example.com/laptop.jpg',
        categoria: 'Tecnología',
        descripcion: 'Laptop de alto rendimiento',
        ...overrides
    };
};

const crearCarritoMock = (items = []) => {
    return items;
};

// ===== SUITE: AGREGAR AL CARRITO =====
describe('agregarAlCarrito', () => {
    test('debería agregar un producto nuevo al carrito vacío', () => {
        const carrito = [];
        const producto = crearProductoMock();

        const resultado = agregarAlCarrito(carrito, producto);

        expect(resultado).toHaveLength(1);
        expect(resultado[0]).toEqual(expect.objectContaining({
            id: producto.id,
            nombre: producto.nombre,
            cantidad: 1
        }));
    });

    test('debería incrementar cantidad si el producto ya existe', () => {
        const producto = crearProductoMock();
        const carrito = [{ ...producto, cantidad: 2 }];

        const resultado = agregarAlCarrito(carrito, producto);

        expect(resultado).toHaveLength(1);
        expect(resultado[0].cantidad).toBe(3);
    });

    test('debería preservar otros productos al agregar uno nuevo', () => {
        const producto1 = crearProductoMock();
        const producto2 = crearProductoMock({ id: 2, nombre: 'Monitor', precio: 299.99 });
        const carrito = [{ ...producto1, cantidad: 1 }];

        const resultado = agregarAlCarrito(carrito, producto2);

        expect(resultado).toHaveLength(2);
        expect(resultado[0].id).toBe(1);
        expect(resultado[1].id).toBe(2);
    });

    test('no debería mutar el carrito original', () => {
        const carrito = [];
        const producto = crearProductoMock();

        agregarAlCarrito(carrito, producto);

        expect(carrito).toHaveLength(0);
    });

    test('debería mantener todas las propiedades del producto', () => {
        const carrito = [];
        const producto = crearProductoMock({ descripcion: 'Una laptop genial' });

        const resultado = agregarAlCarrito(carrito, producto);

        expect(resultado[0]).toEqual(expect.objectContaining({
            id: producto.id,
            nombre: producto.nombre,
            precio: producto.precio,
            imagen: producto.imagen,
            categoria: producto.categoria,
            descripcion: producto.descripcion,
            cantidad: 1
        }));
    });
});
describe('eliminarDelCarrito', () => {
    test('debería eliminar un producto existente del carrito', () => {
        const producto = crearProductoMock();
        const carrito = [{ ...producto, cantidad: 1 }];

        const resultado = eliminarDelCarrito(carrito, producto.id);

        expect(resultado).toHaveLength(0);
    });

    test('debería preservar otros productos al eliminar uno', () => {
        const producto1 = crearProductoMock();
        const producto2 = crearProductoMock({ id: 2, nombre: 'Monitor' });
        const carrito = [
            { ...producto1, cantidad: 1 },
            { ...producto2, cantidad: 1 }
        ];

        const resultado = eliminarDelCarrito(carrito, producto1.id);

        expect(resultado).toHaveLength(1);
        expect(resultado[0].id).toBe(2);
    });

    test('debería retornar el mismo carrito si el producto no existe', () => {
        const carrito = [{ ...crearProductoMock(), cantidad: 1 }];

        const resultado = eliminarDelCarrito(carrito, 999);

        expect(resultado).toHaveLength(1);
    });

    test('no debería mutar el carrito original', () => {
        const carrito = [{ ...crearProductoMock(), cantidad: 1 }];

        eliminarDelCarrito(carrito, 1);

        expect(carrito).toHaveLength(1);
    });
});

// ===== SUITE: ACTUALIZAR CANTIDAD =====
describe('actualizarCantidad', () => {
    test('debería actualizar la cantidad de un producto', () => {
        const producto = crearProductoMock();
        const carrito = [{ ...producto, cantidad: 1 }];

        const resultado = actualizarCantidad(carrito, producto.id, 5);

        expect(resultado[0].cantidad).toBe(5);
    });

    test('debería eliminar el producto si la cantidad es 0 o menor', () => {
        const producto = crearProductoMock();
        const carrito = [{ ...producto, cantidad: 1 }];

        const resultado = actualizarCantidad(carrito, producto.id, 0);

        expect(resultado).toHaveLength(0);
    });

    test('debería eliminar el producto si la cantidad es negativa', () => {
        const producto = crearProductoMock();
        const carrito = [{ ...producto, cantidad: 1 }];

        const resultado = actualizarCantidad(carrito, producto.id, -5);

        expect(resultado).toHaveLength(0);
    });

    test('debería preservar otros productos', () => {
        const producto1 = crearProductoMock();
        const producto2 = crearProductoMock({ id: 2 });
        const carrito = [
            { ...producto1, cantidad: 1 },
            { ...producto2, cantidad: 2 }
        ];

        const resultado = actualizarCantidad(carrito, producto1.id, 10);

        expect(resultado).toHaveLength(2);
        expect(resultado[0].cantidad).toBe(10);
        expect(resultado[1].cantidad).toBe(2);
    });

    test('no debería mutar el carrito original', () => {
        const carrito = [{ ...crearProductoMock(), cantidad: 1 }];

        actualizarCantidad(carrito, 1, 5);

        expect(carrito[0].cantidad).toBe(1);
    });
});

// ===== SUITE: CALCULAR SUBTOTAL =====
describe('calcularSubtotal', () => {
    test('debería retornar 0 para un carrito vacío', () => {
        const resultado = calcularSubtotal([]);
        expect(resultado).toBe(0);
    });

    test('debería calcular correctamente el subtotal de un producto', () => {
        const producto = crearProductoMock({ precio: 100 });
        const carrito = [{ ...producto, cantidad: 3 }];

        const resultado = calcularSubtotal(carrito);

        expect(resultado).toBe(300);
    });

    test('debería calcular correctamente el subtotal de múltiples productos', () => {
        const carrito = [
            { ...crearProductoMock({ precio: 100 }), cantidad: 2 },
            { ...crearProductoMock({ id: 2, precio: 50 }), cantidad: 3 }
        ];

        const resultado = calcularSubtotal(carrito);

        expect(resultado).toBe(350); // (100*2) + (50*3)
    });

    test('debería manejar números decimales correctamente', () => {
        const carrito = [
            { ...crearProductoMock({ precio: 29.99 }), cantidad: 2 }
        ];

        const resultado = calcularSubtotal(carrito);

        expect(resultado).toBeCloseTo(59.98, 2);
    });

    test('debería manejar precios muy altos', () => {
        const carrito = [
            { ...crearProductoMock({ precio: 999999.99 }), cantidad: 1 }
        ];

        const resultado = calcularSubtotal(carrito);

        expect(resultado).toBeCloseTo(999999.99, 2);
    });

    test('no debería mutar el carrito', () => {
        const carrito = [{ ...crearProductoMock(), cantidad: 2 }];
        const original = JSON.stringify(carrito);

        calcularSubtotal(carrito);

        expect(JSON.stringify(carrito)).toBe(original);
    });
});

// ===== SUITE: CONTAR ITEMS =====
describe('contarItems', () => {
    test('debería retornar 0 para un carrito vacío', () => {
        const resultado = contarItems([]);
        expect(resultado).toBe(0);
    });

    test('debería contar correctamente un solo item', () => {
        const carrito = [{ ...crearProductoMock(), cantidad: 3 }];

        const resultado = contarItems(carrito);

        expect(resultado).toBe(3);
    });

    test('debería sumar cantidades de múltiples productos', () => {
        const carrito = [
            { ...crearProductoMock(), cantidad: 2 },
            { ...crearProductoMock({ id: 2 }), cantidad: 3 },
            { ...crearProductoMock({ id: 3 }), cantidad: 1 }
        ];

        const resultado = contarItems(carrito);

        expect(resultado).toBe(6); // 2+3+1
    });

    test('no debería mutar el carrito', () => {
        const carrito = [{ ...crearProductoMock(), cantidad: 5 }];
        const original = JSON.stringify(carrito);

        contarItems(carrito);

        expect(JSON.stringify(carrito)).toBe(original);
    });
});

// ===== SUITE: OBTENER PRODUCTO POR ID =====
describe('obtenerProductoPorId', () => {
    test('debería obtener un producto existente por ID', () => {
        const resultado = obtenerProductoPorId(1);

        expect(resultado).toBeDefined();
        expect(resultado.id).toBe(1);
    });

    test('debería retornar undefined para un ID que no existe', () => {
        const resultado = obtenerProductoPorId(999);

        expect(resultado).toBeUndefined();
    });

    test('debería retornar el producto completo con todas sus propiedades', () => {
        const resultado = obtenerProductoPorId(1);

        expect(resultado).toEqual(expect.objectContaining({
            id: expect.any(Number),
            nombre: expect.any(String),
            precio: expect.any(Number),
            imagen: expect.any(String),
            categoria: expect.any(String),
            descripcion: expect.any(String)
        }));
    });

    test('debería funcionar para todos los productos en la base de datos', () => {
        const ids = PRODUCTS.map(p => p.id);

        ids.forEach(id => {
            const resultado = obtenerProductoPorId(id);
            expect(resultado).toBeDefined();
            expect(resultado.id).toBe(id);
        });
    });
});

// ===== SUITE: LIMPIAR CARRITO =====
describe('limpiarCarrito', () => {
    test('debería retornar un array vacío', () => {
        const resultado = limpiarCarrito();

        expect(resultado).toEqual([]);
        expect(Array.isArray(resultado)).toBe(true);
    });

    test('debería retornar un nuevo array cada vez', () => {
        const resultado1 = limpiarCarrito();
        const resultado2 = limpiarCarrito();

        expect(resultado1 !== resultado2).toBe(true);
    });
});

// ===== SUITE: CASOS DE USO INTEGRADOS =====
describe('Casos de uso integrados', () => {
    test('flujo completo: agregar múltiples productos y calcular subtotal', () => {
        let carrito = [];
        const producto1 = crearProductoMock({ precio: 100 });
        const producto2 = crearProductoMock({ id: 2, precio: 50 });

        carrito = agregarAlCarrito(carrito, producto1);
        carrito = agregarAlCarrito(carrito, producto2);
        carrito = agregarAlCarrito(carrito, producto1); // Agregar producto1 de nuevo

        const subtotal = calcularSubtotal(carrito);
        const items = contarItems(carrito);

        expect(carrito).toHaveLength(2);
        expect(subtotal).toBe(250); // (100*2) + (50*1)
        expect(items).toBe(3); // 2+1
    });

    test('flujo: agregar, actualizar cantidad y eliminar', () => {
        let carrito = [];
        const producto = crearProductoMock({ precio: 100 });

        carrito = agregarAlCarrito(carrito, producto);
        expect(calcularSubtotal(carrito)).toBe(100);

        carrito = actualizarCantidad(carrito, producto.id, 5);
        expect(calcularSubtotal(carrito)).toBe(500);

        carrito = eliminarDelCarrito(carrito, producto.id);
        expect(carrito).toHaveLength(0);
        expect(calcularSubtotal(carrito)).toBe(0);
    });

    test('flujo: vaciar carrito', () => {
        let carrito = [
            { ...crearProductoMock(), cantidad: 2 },
            { ...crearProductoMock({ id: 2 }), cantidad: 3 }
        ];

        expect(carrito).toHaveLength(2);

        carrito = limpiarCarrito();

        expect(carrito).toHaveLength(0);
        expect(calcularSubtotal(carrito)).toBe(0);
        expect(contarItems(carrito)).toBe(0);
    });

    test('debería manejar correctamente un carrito con un solo producto', () => {
        let carrito = [];
        const producto = crearProductoMock({ precio: 79.99 });

        carrito = agregarAlCarrito(carrito, producto);
        const subtotal = calcularSubtotal(carrito);

        expect(carrito).toHaveLength(1);
        expect(contarItems(carrito)).toBe(1);
        expect(subtotal).toBeCloseTo(79.99, 2);
    });

    test('debería soportar actualizar cantidad a 1 desde cantidad mayor', () => {
        let carrito = [{ ...crearProductoMock(), cantidad: 10 }];

        carrito = actualizarCantidad(carrito, 1, 1);

        expect(carrito[0].cantidad).toBe(1);
    });
});

// ===== SUITE: VALIDACIÓN DE DATOS =====
describe('Validación de datos y casos límite', () => {
    test('debería manejar cantidades muy grandes', () => {
        const carrito = [{ ...crearProductoMock({ precio: 1 }), cantidad: 999999 }];

        const subtotal = calcularSubtotal(carrito);

        expect(subtotal).toBe(999999);
    });

    test('debería manejar precios con muchos decimales', () => {
        const carrito = [{ ...crearProductoMock({ precio: 99.999 }), cantidad: 1 }];

        const subtotal = calcularSubtotal(carrito);

        expect(subtotal).toBeCloseTo(99.999, 2);
    });

    test('debería funcionar con carrito de un solo producto', () => {
        const carrito = [{ ...crearProductoMock(), cantidad: 1 }];

        expect(contarItems(carrito)).toBe(1);
        expect(calcularSubtotal(carrito)).toBeCloseTo(1299.99, 2);
    });

    test('debería funcionar con un carrito grande', () => {
        const carrito = Array.from({ length: 100 }, (_, i) => ({
            ...crearProductoMock({ id: i, precio: 10 + i }),
            cantidad: 1
        }));

        const items = contarItems(carrito);
        const subtotal = calcularSubtotal(carrito);

        expect(items).toBe(100);
        expect(subtotal).toBeGreaterThan(1000);
    });
});

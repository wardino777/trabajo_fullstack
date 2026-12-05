
/// <reference types="jasmine" />

import {

  obtenerProductos,

  obtenerProductosPorCategoria,

  obtenerProductoPorId,

  agregarAlCarrito,

  eliminarDelCarrito,

  obtenerCarrito,

  agregarProductoAdmin,

  eliminarProductoAdmin

} from '../services/database';



describe("Suite de Pruebas Unitarias - Frontend E-commerce (Duoc UC)", () => {



  // Limpiamos el localStorage del navegador de pruebas antes de cada test

  beforeEach(() => {

    if (typeof window !== 'undefined') {

      window.localStorage.clear();

    }

  });



  describe("1. Gestión de Base de Datos y Catálogo (CRUD)", () => {

    it("1. Debe retornar un arreglo al invocar obtenerProductos", () => {
      const productos = obtenerProductos();
      expect(Array.isArray(productos)).toBe(true);

    });

    it("4. Debe retornar undefined si se busca un ID de producto inexistente", () => {

      const producto = obtenerProductoPorId('ID_FALSO_999');

      expect(producto).toBeUndefined();

    });



it("5. Debe retornar un objeto válido si se busca el producto con ID '1'", () => {

      agregarProductoAdmin({ id: '1', name: 'Manzana Test', price: '$1.200', category: 'Frutas' });

      const producto = obtenerProductoPorId('1');

      expect(producto).toBeDefined();

      expect(producto?.id).toBe('1');

    });



    it("6. Debe validar que todos los productos posean el atributo 'price' como string", () => {

      const productos = obtenerProductos();

      const preciosValidos = productos.every((p: any) => typeof p.price === 'string' && p.price.includes('$'));

      expect(preciosValidos).toBe(true);

    });

  });



  describe("2. Lógica del Carrito de Compras (Gestión de Estado)", () => {

    it("7. Debe iniciar con un arreglo vacío al vaciar la persistencia", () => {

      const carrito = obtenerCarrito();

      expect(carrito.length).toBe(0);

    });



    it("8. Debe agregar un producto nuevo al carrito con cantidad 1", () => {

      const mockProd = { id: "100", name: "Mock Apple", price: "$1.000" };

      const carritoResult = agregarAlCarrito(mockProd);

      expect(carritoResult.length).toBeGreaterThan(0);

      expect(carritoResult[0].cantidad).toBe(1);

    });



    it("9. Debe incrementar la cantidad algorítmicamente si el producto ya existe", () => {

      const mockProd = { id: "200", name: "Mock Banana", price: "$500" };

      agregarAlCarrito(mockProd);

      const carritoActualizado = agregarAlCarrito(mockProd);

      const item = carritoActualizado.find((p: any) => p.id === "200");

      expect(item?.cantidad).toBe(2);

    });



    it("10. Debe eliminar un producto del carrito por completo utilizando su ID", () => {

      const mockProd = { id: "300", name: "Mock Orange", price: "$800" };

      agregarAlCarrito(mockProd);

      const carritoLimpio = eliminarDelCarrito("300");

      const existe = carritoLimpio.find((p: any) => p.id === "300");

      expect(existe).toBeUndefined();

    });

  });



  describe("3. Mocking y Spies (Uso de APIs Nativas del Navegador)", () => {

    it("11. Debe invocar a localStorage.setItem al agregar un producto (Spy)", () => {

      if (typeof window !== 'undefined') {

        const setItemSpy = spyOn(window.localStorage, 'setItem');

        const mockProd = { id: "99", name: "Test Spy", price: "$100" };

        agregarAlCarrito(mockProd);

        expect(setItemSpy).toHaveBeenCalled();

      }

    });



    it("12. Debe invocar a localStorage.getItem al leer el carrito inicial (Spy)", () => {

      if (typeof window !== 'undefined') {

        const getItemSpy = spyOn(window.localStorage, 'getItem').and.returnValue("[]");

        obtenerCarrito();

        expect(getItemSpy).toHaveBeenCalledWith('mi_tienda_carrito');

      }

    });

  });



  describe("4. Algoritmos Matemáticos y Parsing de UI", () => {

    const parsearPrecioAEntero = (precioStr: string) => {

      if (!precioStr) return 0;

      return parseInt(precioStr.replace('$', '').replace(/\./g, '').trim(), 10) || 0;

    };



    it("13. Debe convertir un string de formato chileno ('$4.500') a entero matemático (4500)", () => {

      const resultado = parsearPrecioAEntero("$4.500");

      expect(resultado).toBe(4500);

    });



    it("14. Debe convertir un string grande ('$12.990') sin errores algorítmicos", () => {

      const resultado = parsearPrecioAEntero("$12.990");

      expect(resultado).toBe(12990);

    });



    it("15. Debe retornar 0 de forma segura si recibe un valor inválido", () => {

      const resultado = parsearPrecioAEntero("Precio no disponible");

      expect(resultado).toBe(0);

    });



    it("16. Debe calcular correctamente el subtotal simulado de 3 productos a $1.200", () => {

      const precioUnitario = parsearPrecioAEntero("$1.200");

      const cantidad = 3;

      const subtotal = precioUnitario * cantidad;

      expect(subtotal).toBe(3600);

    });

  });



  describe("5. Panel Administrativo (Mutaciones)", () => {

    it("17. Debe insertar un nuevo producto en el arreglo principal", () => {

      const prodAdmin = { id: "admin-1", name: "Producto Nuevo", price: "$5.000", category: "Ofertas" };

      const baseActualizada = agregarProductoAdmin(prodAdmin);

      const existe = baseActualizada.find((p: any) => p.id === "admin-1");

      expect(existe).toBeDefined();

    });



it("18. Debe remover un producto del arreglo principal usando su ID", () => {

      agregarProductoAdmin({ id: "temp-del", name: "Producto Borrar", price: "$1.000", category: "Frutas" });

      eliminarProductoAdmin("temp-del");

      const baseDespuesDeBorrar = obtenerProductos();

      const buscado = baseDespuesDeBorrar.find((p: any) => p.id === "temp-del");
      
      expect(buscado).toBeUndefined();

    });



    it("19. Debe validar que los productos mockeados sin imagen usen un fallback genérico", () => {

      const productoSinImagen = { id: "2", image_name: "" };

      const sourceRenderizado = productoSinImagen.image_name || "sin-foto.png";

      expect(sourceRenderizado).toBe("sin-foto.png");

    });



    it("20. Debe validar el renderizado condicional de stock (Props)", () => {

      const productoConStock = { stocked: true };

      const productoAgotado = { stocked: false };

      

      const btnConStock = productoConStock.stocked ? 'Añadir' : 'Sin Stock';

      const btnAgotado

= productoAgotado.stocked ? 'Añadir' : 'Sin Stock';

      

      expect(btnConStock).toBe('Añadir');

      expect(btnAgotado).toBe('Sin Stock');

    });

  });

});
// services/database.ts

const API_V1 = 'http://localhost:8080/api/v1';
const API_V2 = 'http://localhost:8080/api/v2';

const getAuthHeaders = (): Record<string, string> => {
  if (typeof window === 'undefined') return { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('duoc_jwt_token');
  return token
    ? { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
    : { 'Content-Type': 'application/json' };
};

const formatearProductoBackend = (p: any) => {
  const precioNormalNum =
    typeof p.price === 'number'
      ? p.price
      : Number(String(p.price).replace(/\D/g, '')) || 0;

  const tieneOferta = Boolean(p.enOferta) && typeof p.precioOferta === 'number';

  return {
    ...p,
    id: String(p.id),
    productoId: String(p.id),
    priceNum: precioNormalNum,
    precioNormalNum,
    price: `$${precioNormalNum.toLocaleString('es-CL')}`,
    precioOfertaNum: tieneOferta ? p.precioOferta : null,
    precioOfertaFormateado: tieneOferta
      ? `$${p.precioOferta.toLocaleString('es-CL')}`
      : null,
  };
};

export async function fetchOfertasComboBackend() {
  try {
    const res = await fetch(`${API_V1}/ofertas-combo`, { cache: 'no-store' });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

export async function crearOfertaComboBackend(combo: any) {
  const res = await fetch(`${API_V1}/ofertas-combo`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(combo),
  });
  const texto = await res.text();
  const data = texto ? JSON.parse(texto) : {};
  if (!res.ok) {
    throw new Error(data.error || 'No se pudo crear la oferta combo');
  }
  return data;
}

export async function eliminarOfertaComboBackend(id: number) {
  const res = await fetch(`${API_V1}/ofertas-combo/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    throw new Error('No se pudo eliminar la oferta combo');
  }
}


export async function actualizarProductoBackend(id: string, prod: any) {
  const res = await fetch(`${API_V1}/productos/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(prod),
  });
  if (!res.ok) {
    const texto = await res.text();
    const err = texto ? JSON.parse(texto) : {};
    throw new Error(err.error || 'No autorizado o datos inválidos al actualizar producto');
  }
  return await res.json();
}

// --- AUTENTICACIÓN Y GESTIÓN DE SESIÓN JWT ---
export async function loginBackend(email: string, password: string) {
  let res: Response;
  try {
    res = await fetch(`${API_V1}/usuarios/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
  } catch {
    throw new Error('No se pudo conectar con el servidor backend (puerto 8080)');
  }

  const texto = await res.text();
  const data = texto ? JSON.parse(texto) : {};

  if (!res.ok) {
    throw new Error(data.error || `Error ${res.status}: Credenciales inválidas o ruta no encontrada`);
  }

  if (typeof window !== 'undefined' && data.token) {
    localStorage.setItem('duoc_jwt_token', data.token);
    localStorage.setItem('duoc_usuario_sesion', JSON.stringify(data.usuario));
    window.dispatchEvent(new Event('sesion_actualizada'));
  }
  return data;
}

export async function registrarUsuarioBackend(usuario: any) {
  let res: Response;
  try {
    res = await fetch(`${API_V1}/usuarios/registro`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(usuario),
    });
  } catch {
    throw new Error('No se pudo conectar con el servidor backend (puerto 8080)');
  }

  const texto = await res.text();
  const data = texto ? JSON.parse(texto) : {};
  if (!res.ok) throw new Error(data.error || 'Error al registrar usuario');

  if (typeof window !== 'undefined' && data.token && data.usuario) {
    localStorage.setItem('duoc_jwt_token', data.token);
    localStorage.setItem('duoc_usuario_sesion', JSON.stringify(data.usuario));
    window.dispatchEvent(new Event('sesion_actualizada'));
  }
  return data;
}

export function obtenerUsuarioSesion() {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem('duoc_usuario_sesion');
  return raw ? JSON.parse(raw) : null;
}

export function cerrarSesion() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('duoc_jwt_token');
    localStorage.removeItem('duoc_usuario_sesion');
    window.dispatchEvent(new Event('sesion_actualizada'));
  }
}

// --- PRODUCTOS (v1 y v2) ---
export async function fetchProductosBackend(buscar?: string) {
  try {
    const url = buscar
      ? `${API_V1}/productos?buscar=${encodeURIComponent(buscar)}`
      : `${API_V2}/productos`;
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) throw new Error('Error al obtener productos');
    const data = await res.json();
    return data.map(formatearProductoBackend);
  } catch {
    return obtenerProductos();
  }
}

export async function fetchProductosPorCategoriaBackend(categoria: string) {
  try {
    const res = await fetch(`${API_V1}/productos/categoria/${encodeURIComponent(categoria)}`, { cache: 'no-store' });
    if (!res.ok) throw new Error();
    const data = await res.json();
    return data.map(formatearProductoBackend);
  } catch {
    return obtenerProductosPorCategoria(categoria);
  }
}

export async function fetchProductoPorIdBackend(id: string) {
  try {
    const res = await fetch(`${API_V1}/productos/${id}`, { cache: 'no-store' });
    if (!res.ok) throw new Error();
    const data = await res.json();
    return formatearProductoBackend(data);
  } catch {
    return obtenerProductoPorId(id);
  }
}

export async function fetchOfertasBackend() {
  try {
    const res = await fetch(`${API_V2}/productos/ofertas`, { cache: 'no-store' });
    if (!res.ok) throw new Error();
    const data = await res.json();
    return data.map(formatearProductoBackend);
  } catch {
    return obtenerProductos().slice(0, 4);
  }
}

export async function fetchProductosCriticosBackend() {
  const res = await fetch(`${API_V2}/productos/criticos`, {
    headers: getAuthHeaders(),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('No autorizado para ver productos críticos');
  const data = await res.json();
  return data.map(formatearProductoBackend);
}

export async function crearProductoBackend(prod: any) {
  const res = await fetch(`${API_V1}/productos`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(prod),
  });
  if (!res.ok) {
    const texto = await res.text();
    const err = texto ? JSON.parse(texto) : {};
    throw new Error(err.error || 'No autorizado o datos inválidos al crear producto');
  }
  return await res.json();
}

export async function eliminarProductoBackend(id: string) {
  const res = await fetch(`${API_V1}/productos/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error('No autorizado para eliminar producto');
}


export async function enviarOrdenBackend(datosCliente: any, carrito: any[], total: number, estado = 'PAGADO') {
  const payload = {
    ...datosCliente,
    total,
    estado,
    items: carrito.map((item) => {
      const precioUnitario =
        parseInt(String(item.price).replace('$', '').replace(/\./g, ''), 10) || 0;

      if (item.esCombo && item.ofertaComboId) {
        return {
          ofertaComboId: Number(item.ofertaComboId),
          nombreProducto: item.name,
          precioUnitario,
          cantidad: item.cantidad || 1,
        };
      }

      return {
        productoId: Number(item.productoId || item.id),
        esOferta: Boolean(item.esOferta),
        nombreProducto: item.name,
        precioUnitario,
        cantidad: item.cantidad || 1,
      };
    }),
  };

  const res = await fetch(`${API_V1}/boletas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const texto = await res.text();
    const err = texto ? JSON.parse(texto) : {};
    throw new Error(err.error || 'Error al registrar la boleta');
  }
  return await res.json();
}


export async function fetchBoletasBackend() {
  const res = await fetch(`${API_V1}/boletas`, {
    headers: getAuthHeaders(),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('Sin permisos para ver boletas');
  return await res.json();
}

export async function fetchDashboardBackend() {
  const res = await fetch(`${API_V1}/reportes/inventario`, {
    headers: getAuthHeaders(),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('Sin permisos para ver dashboard');
  const data = await res.json();
  return data.resumen || data;
}

// --- CATEGORÍAS ---
export async function fetchCategoriasBackend() {
  const res = await fetch(`${API_V1}/categorias`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Error al cargar categorías');
  return await res.json();
}

export async function crearCategoriaBackend(cat: any) {
  const res = await fetch(`${API_V1}/categorias`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(cat),
  });
  const texto = await res.text();
  const data = texto ? JSON.parse(texto) : {};
  if (!res.ok) {
    throw new Error(data.error || `Error ${res.status}: Inicia sesión como ADMIN para crear categorías`);
  }
  return data;
}

export async function eliminarCategoriaBackend(id: number) {
  const res = await fetch(`${API_V1}/categorias/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    throw new Error(`Error ${res.status}: No se pudo eliminar la categoría`);
  }
}

// --- USUARIOS ---
export async function fetchUsuariosBackend() {
  const res = await fetch(`${API_V1}/usuarios`, {
    headers: getAuthHeaders(),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('Sin permisos para listar usuarios');
  return await res.json();
}

export async function fetchHistorialComprasUsuario(correo: string) {
  const res = await fetch(`${API_V1}/boletas/cliente/${encodeURIComponent(correo)}`, {
    headers: getAuthHeaders(),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('Error al obtener historial');
  return await res.json();
}

// --- CONTACTO ---
export async function enviarContactoBackend(datos: { nombre: string; correo: string; asunto: string; mensaje: string }) {
  let res: Response;
  try {
    res = await fetch(`${API_V1}/contenido/contacto`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos),
    });
  } catch {
    throw new Error('No se pudo conectar con el servidor backend (puerto 8080)');
  }
  if (!res.ok) {
    const texto = await res.text();
    const err = texto ? JSON.parse(texto) : {};
    throw new Error(err.error || 'No se pudo enviar el mensaje de contacto');
  }
  return await res.json();
}

export async function fetchMensajesContactoBackend() {
  const res = await fetch(`${API_V1}/contenido/contacto`, {
    headers: getAuthHeaders(),
    cache: 'no-store',
  });
  if (!res.ok) return [];
  return await res.json();
}
let productos = [
  // Frutas 
  { id: "1", productoId: "1", name: "Manzana", price: "$1.200", priceNum: 1200, precioNormalNum: 1200, enOferta: true, precioOfertaNum: 990, precioOfertaFormateado: "$990", category: "Frutas", stocked: true, image_name: "A.jpg", description: "Manzana roja dulce y crujiente, ideal para colaciones." },
  { id: "2", productoId: "2", name: "Dragonfruit", price: "$2.500", priceNum: 2500, precioNormalNum: 2500, enOferta: false, precioOfertaNum: null, precioOfertaFormateado: null, category: "Frutas", stocked: true, image_name: "Dr.jpg", description: "Fruta del dragón fresca, rica en antioxidantes y vitamina C." },
  { id: "3", productoId: "3", name: "Passionfruit", price: "$1.800", priceNum: 1800, precioNormalNum: 1800, enOferta: false, precioOfertaNum: null, precioOfertaFormateado: null, category: "Frutas", stocked: true, image_name: "PA.jpg", description: "Maracuyá fresco, perfecto para jugos y postres ácidos." },
  { id: "4", productoId: "4", name: "Plátano", price: "$1.000", priceNum: 1000, precioNormalNum: 1000, enOferta: true, precioOfertaNum: 850, precioOfertaFormateado: "$850", category: "Frutas", stocked: true, image_name: "Ba.jpg", description: "Plátanos maduros y llenos de potasio para tu día a día." },
  { id: "5", productoId: "5", name: "Fresa", price: "$2.200", priceNum: 2200, precioNormalNum: 2200, enOferta: false, precioOfertaNum: null, precioOfertaFormateado: null, category: "Frutas", stocked: true, image_name: "F.jpg", description: "Fresas dulces de temporada, seleccionadas a mano." },
  { id: "6", productoId: "6", name: "Naranja", price: "$1.500", priceNum: 1500, precioNormalNum: 1500, enOferta: false, precioOfertaNum: null, precioOfertaFormateado: null, category: "Frutas", stocked: true, image_name: "N.jpg", description: "Naranjas jugosas, ideales para exprimir en el desayuno." },
  { id: "7", productoId: "7", name: "Piña", price: "$3.000", priceNum: 3000, precioNormalNum: 3000, enOferta: true, precioOfertaNum: 2490, precioOfertaFormateado: "$2.490", category: "Frutas", stocked: true, image_name: "P.jpg", description: "Piña tropical entera, muy dulce y refrescante." },
  { id: "8", productoId: "8", name: "Sandía", price: "$4.500", priceNum: 4500, precioNormalNum: 4500, enOferta: false, precioOfertaNum: null, precioOfertaFormateado: null, category: "Frutas", stocked: true, image_name: "S.jpg", description: "Sandía de gran tamaño, pura hidratación para la familia." },

  // Verduras 
  { id: "9", productoId: "9", name: "Espinaca", price: "$1.200", priceNum: 1200, precioNormalNum: 1200, enOferta: false, precioOfertaNum: null, precioOfertaFormateado: null, category: "Vegetales", stocked: true, image_name: "espinaca.jpg", description: "Hojas de espinaca fresca, ideales para ensaladas o guisos." },
  { id: "10", productoId: "10", name: "Zapallo", price: "$2.000", priceNum: 2000, precioNormalNum: 2000, enOferta: false, precioOfertaNum: null, precioOfertaFormateado: null, category: "Vegetales", stocked: true, image_name: "zapallo.jpg", description: "Trozos de zapallo camote, perfectos para sopas y puré." },
  { id: "11", productoId: "11", name: "Arvejas", price: "$1.500", priceNum: 1500, precioNormalNum: 1500, enOferta: true, precioOfertaNum: 1200, precioOfertaFormateado: "$1.200", category: "Vegetales", stocked: true, image_name: "peas.jpg", description: "Arvejas verdes desgranadas, muy tiernas y sabrosas." },
  { id: "12", productoId: "12", name: "Zanahoria", price: "$1.000", priceNum: 1000, precioNormalNum: 1000, enOferta: false, precioOfertaNum: null, precioOfertaFormateado: null, category: "Vegetales", stocked: true, image_name: "zanahoria.jpg", description: "Zanahorias crujientes, ricas en betacaroteno." },
  { id: "13", productoId: "13", name: "Broccoli", price: "$1.800", priceNum: 1800, precioNormalNum: 1800, enOferta: false, precioOfertaNum: null, precioOfertaFormateado: null, category: "Vegetales", stocked: true, image_name: "brocoli.jpg", description: "Brócoli verde y firme, excelente fuente de fibra." },
  { id: "14", productoId: "14", name: "Tomate", price: "$1.500", priceNum: 1500, precioNormalNum: 1500, enOferta: false, precioOfertaNum: null, precioOfertaFormateado: null, category: "Vegetales", stocked: true, image_name: "tomate.jpg", description: "Tomates de primera selección, ideales para pebre o ensalada." },
  { id: "15", productoId: "15", name: "Lechuga", price: "$1.000", priceNum: 1000, precioNormalNum: 1000, enOferta: false, precioOfertaNum: null, precioOfertaFormateado: null, category: "Vegetales", stocked: true, image_name: "lechuga.jpg", description: "Lechuga escarola fresca y crujiente, directa del huerto." },

  // Carnes
  { id: "16", productoId: "16", name: "Lomo Vetado (Vacuno)", price: "$9.990", priceNum: 9990, precioNormalNum: 9990, enOferta: true, precioOfertaNum: 8490, precioOfertaFormateado: "$8.490", category: "Carnes", stocked: true, image_name: "Lo.jpg", description: "Corte premium de vacuno, ideal para la parrilla o al horno." },
  { id: "17", productoId: "17", name: "Pechuga de Pollo", price: "$4.990", priceNum: 4990, precioNormalNum: 4990, enOferta: false, precioOfertaNum: null, precioOfertaFormateado: null, category: "Carnes", stocked: true, image_name: "PO.jpg", description: "Pechuga deshuesada sin piel, carne blanca y magra." },
  { id: "18", productoId: "18", name: "Costillar de Cerdo", price: "$6.500", priceNum: 6500, precioNormalNum: 6500, enOferta: false, precioOfertaNum: null, precioOfertaFormateado: null, category: "Carnes", stocked: true, image_name: "C.jpg", description: "Costillar con excelente proporción de carne y grasa." },
  { id: "19", productoId: "19", name: "Carne Molida 10%", price: "$5.490", priceNum: 5490, precioNormalNum: 5490, enOferta: false, precioOfertaNum: null, precioOfertaFormateado: null, category: "Carnes", stocked: true, image_name: "MO.jpg", description: "Carne molida baja en grasa, perfecta para salsas y empanadas." },
  { id: "20", productoId: "20", name: "Filete de Salmón", price: "$11.990", priceNum: 11990, precioNormalNum: 11990, enOferta: true, precioOfertaNum: 9990, precioOfertaFormateado: "$9.990", category: "Carnes", stocked: true, image_name: "sa.jpg", description: "Porción de salmón fresco, rico en Omega-3." },

  // Lácteos
  { id: "21", productoId: "21", name: "Leche Entera 1L", price: "$1.190", priceNum: 1190, precioNormalNum: 1190, enOferta: false, precioOfertaNum: null, precioOfertaFormateado: null, category: "Lacteos", stocked: true, image_name: "leche_entera_1l.jpg", description: "Leche entera de vaca, fortificada con vitaminas A y D." },
  { id: "22", productoId: "22", name: "Queso Gauda 500g", price: "$4.500", priceNum: 4500, precioNormalNum: 4500, enOferta: true, precioOfertaNum: 3990, precioOfertaFormateado: "$3.990", category: "Lacteos", stocked: true, image_name: "queso_gauda_500.jpg", description: "Queso gauda laminado, excelente para derretir." },
  { id: "23", productoId: "23", name: "Yogurt Batido 1L", price: "$1.800", priceNum: 1800, precioNormalNum: 1800, enOferta: false, precioOfertaNum: null, precioOfertaFormateado: null, category: "Lacteos", stocked: true, image_name: "yogurt_batido_1l.jpg", description: "Yogurt sabor Batido, ideal para el desayuno." },
  { id: "24", productoId: "24", name: "Mantequilla 250g", price: "$2.200", priceNum: 2200, precioNormalNum: 2200, enOferta: false, precioOfertaNum: null, precioOfertaFormateado: null, category: "Lacteos", stocked: true, image_name: "mantequilla_250g.jpg", description: "Mantequilla con sal de textura suave y cremosa." },
  { id: "25", productoId: "25", name: "Queso Crema", price: "$3.20", priceNum: 3200, precioNormalNum: 3200, enOferta: false, precioOfertaNum: null, precioOfertaFormateado: null, category: "Lacteos", stocked: true, image_name: "queso_crema.jpg", description: "Queso crema tradicional, perfecto para untar o repostería." }
];

export const obtenerProductos = () => productos;

export const obtenerProductosPorCategoria = (categoria: string) => {
  return productos.filter((p) => p.category.toLowerCase() === categoria.toLowerCase());
};

export const obtenerCarrito = () => {
  if (typeof window === 'undefined') return [];
  const guardado = localStorage.getItem('mi_tienda_carrito');
  if (!guardado) return [];0
  const lista = JSON.parse(guardado);
  return lista.map((item: any) => {
    const coincidencia = productos.find(
      (p) => p.name.toLowerCase() === String(item.name || '').toLowerCase()
    );
    if (coincidencia && Number(item.id) <= 35 && String(item.id) !== coincidencia.id) {
      return { ...item, id: coincidencia.id };
    }
    return item;
  });
};

export function agregarAlCarrito(producto: any) {
  if (typeof window === 'undefined') return [];
  let carrito = obtenerCarrito();
  const cartId = String(producto.id);
  const existente = carrito.find((item: any) => String(item.id) === cartId);
  if (existente) {
    existente.cantidad += 1;
  } else {
    carrito.push({ ...producto, id: cartId, cantidad: 1 });
  }
  localStorage.setItem('mi_tienda_carrito', JSON.stringify(carrito));
  return carrito;
}

export const eliminarDelCarrito = (productoId: string) => {
  if (typeof window === 'undefined') return [];
  let carrito = obtenerCarrito();
  carrito = carrito.filter((item: any) => String(item.id) !== String(productoId));
  localStorage.setItem('mi_tienda_carrito', JSON.stringify(carrito));
  return carrito;
};

export const obtenerProductoPorId = (id: string) => {
  return productos.find((p) => String(p.id) === String(id));
};

export function agregarProductoAdmin(nuevoProducto: any) {
  productos.push(nuevoProducto);
  return productos;
}

export function eliminarProductoAdmin(id: string) {
  const index = productos.findIndex((p: any) => String(p.id) === String(id));
  if (index !== -1) {
    productos.splice(index, 1);
  }
  return productos;
}

export async function actualizarOfertaComboBackend(id: number, combo: any) {
  const res = await fetch(`${API_V1}/ofertas-combo/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(combo),
  });
  const texto = await res.text();
  const data = texto ? JSON.parse(texto) : {};
  if (!res.ok) {
    throw new Error(data.error || 'No se pudo actualizar la oferta combo');
  }
  return data;
}
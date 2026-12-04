'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  fetchProductosBackend,
  fetchProductosCriticosBackend,
  fetchCategoriasBackend,
  crearProductoBackend,
  actualizarProductoBackend,
  eliminarProductoBackend,
  obtenerUsuarioSesion,
} from '@/services/database';

export default function AdminProductosPage() {
  const [productos, setProductos] = useState<any[]>([]);
  const [categorias, setCategorias] = useState<any[]>([]);
  const [soloCriticos, setSoloCriticos] = useState(false);
  const [esAdmin, setEsAdmin] = useState(false);
  const [puedeEditar, setPuedeEditar] = useState(false);
  const [detalleProducto, setDetalleProducto] = useState<any>(null);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState<{ tipo: 'success' | 'danger'; texto: string } | null>(null);

  const formRef = useRef<HTMLFormElement | null>(null);

  const [formProducto, setFormProducto] = useState({
    name: '',
    price: 1500,
    precioOferta: 0,
    enOferta: false,
    category: '',
    stock: 20,
    stockCritico: 10,
    description: '',
    image_name: 'sin-foto.png',
  });

  const cargar = async (criticos = soloCriticos) => {
    try {
      const [lista, cats] = await Promise.all([
        criticos ? fetchProductosCriticosBackend() : fetchProductosBackend(),
        fetchCategoriasBackend().catch(() => []),
      ]);
      setProductos(lista);
      setCategorias(cats);

      if (cats.length > 0 && !editandoId) {
        setFormProducto((prev) => ({
          ...prev,
          category:
            prev.category && cats.some((c: any) => c.nombre === prev.category)
              ? prev.category
              : cats[0].nombre,
        }));
      }
    } catch (err: any) {
      setMensaje({ tipo: 'danger', texto: err.message || 'Error al cargar los productos.' });
    }
  };

  useEffect(() => {
    const sesion = obtenerUsuarioSesion();
    const rol = sesion?.rol;
    setEsAdmin(rol === 'ADMIN');
    setPuedeEditar(rol === 'ADMIN' || rol === 'VENDEDOR');
    cargar();
  }, [soloCriticos]);

  const limpiarFormulario = () => {
    setEditandoId(null);
    setFormProducto({
      name: '',
      price: 1500,
      precioOferta: 0,
      enOferta: false,
      category: categorias[0]?.nombre || 'Frutas',
      stock: 20,
      stockCritico: 10,
      description: '',
      image_name: 'sin-foto.png',
    });
  };

  const iniciarEdicion = (p: any) => {
    setMensaje(null);
    setEditandoId(String(p.id));
    setFormProducto({
      name: p.name || '',
      price: p.precioNormalNum ?? p.priceNum ?? 1500,
      precioOferta: typeof p.precioOferta === 'number' ? p.precioOferta : 0,
      enOferta: Boolean(p.enOferta),
      category: p.category || categorias[0]?.nombre || 'Frutas',
      stock: typeof p.stock === 'number' ? p.stock : 20,
      stockCritico: typeof p.stockCritico === 'number' ? p.stockCritico : 10,
      description: p.description ?? '',
      image_name: p.image_name ?? p.imageName ?? 'sin-foto.png',
    });
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const handleGuardar = async (e: React.FormEvent) => {
    e.preventDefault();
    setMensaje(null);

    if (!esAdmin && !editandoId) {
      setMensaje({ tipo: 'danger', texto: 'Solo el administrador puede crear productos nuevos.' });
      return;
    }

    const precioNormal = Number(formProducto.price);
    const precioOfertaNum = Number(formProducto.precioOferta);

    if (precioNormal <= 0) {
      setMensaje({ tipo: 'danger', texto: 'El precio debe ser mayor a $0.' });
      return;
    }

    if (formProducto.enOferta) {
      if (precioOfertaNum <= 0) {
        setMensaje({ tipo: 'danger', texto: 'Ingresa un precio de oferta válido mayor a $0.' });
        return;
      }
      if (precioOfertaNum >= precioNormal) {
        setMensaje({
          tipo: 'danger',
          texto: 'El precio de oferta debe ser menor que el precio normal.',
        });
        return;
      }
    }

    const payload = {
      name: formProducto.name.trim(),
      price: precioNormal,
      precioOferta: formProducto.enOferta ? precioOfertaNum : null,
      enOferta: formProducto.enOferta,
      category: formProducto.category || categorias[0]?.nombre || 'Frutas',
      stock: Number(formProducto.stock),
      stockCritico: Number(formProducto.stockCritico),
      description: formProducto.description.trim(),
      image_name: formProducto.image_name.trim() || 'sin-foto.png',
    };

    setGuardando(true);
    try {
      if (editandoId) {
        await actualizarProductoBackend(editandoId, payload);
        setMensaje({
          tipo: 'success',
          texto: `Producto #${editandoId} actualizado correctamente.`,
        });
      } else {
        await crearProductoBackend(payload);
        setMensaje({ tipo: 'success', texto: 'Producto creado correctamente.' });
      }

      limpiarFormulario();
      await cargar();
    } catch (err: any) {
      setMensaje({
        tipo: 'danger',
        texto: err.message || 'Error al guardar los cambios del producto.',
      });
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (id: string) => {
    setMensaje(null);
    try {
      await eliminarProductoBackend(id);
      if (detalleProducto && String(detalleProducto.id) === String(id)) {
        setDetalleProducto(null);
      }
      if (editandoId === String(id)) {
        limpiarFormulario();
      }
      setMensaje({ tipo: 'success', texto: 'Producto eliminado.' });
      await cargar();
    } catch (err: any) {
      setMensaje({ tipo: 'danger', texto: err.message || 'Error al eliminar producto.' });
    }
  };

  const mostrarFormulario = esAdmin || (puedeEditar && editandoId !== null);

  return (
    <div>
      <h2 className="fw-bold mb-4">Catálogo e Inventario de Productos</h2>

      {mensaje && (
        <div className={`alert alert-${mensaje.tipo} py-2`}>
          {mensaje.texto}
        </div>
      )}

      {/* Tarjeta de detalle visible para ADMIN y VENDEDOR */}
      {detalleProducto && (
        <div className="card shadow border-info p-4 mb-4 bg-white">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h5 className="fw-bold mb-0">
              {detalleProducto.name}{' '}
              {detalleProducto.enOferta && <span className="badge bg-danger ms-2">EN OFERTA</span>}
            </h5>
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              onClick={() => setDetalleProducto(null)}
            >
              Cerrar
            </button>
          </div>
          <p className="mb-1">
            <strong>Categoría:</strong> {detalleProducto.category} |{' '}
            <strong>Precio normal:</strong> {detalleProducto.price}
            {detalleProducto.enOferta && detalleProducto.precioOfertaFormateado && (
              <span className="text-danger fw-bold ms-2">
                | Precio en /ofertas: {detalleProducto.precioOfertaFormateado}
              </span>
            )}
          </p>
          <p className="mb-1">
            <strong>Stock actual:</strong> {detalleProducto.stock} unidades (Crítico:{' '}
            {detalleProducto.stockCritico ?? 10})
          </p>
          <p className="text-muted mb-0">
            {detalleProducto.description || 'Sin descripción registrada.'}
          </p>
        </div>
      )}

      {/* Formulario: ADMIN crea y edita; VENDEDOR edita al seleccionar "Editar" */}
      {mostrarFormulario && (
        <form
          ref={formRef}
          onSubmit={handleGuardar}
          className={`card shadow-sm p-4 mb-4 bg-white ${
            editandoId ? 'border border-2 border-warning' : 'border-0'
          }`}
        >
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="fw-bold mb-0">
              {editandoId
                ? `Editando Producto #${editandoId}: ${formProducto.name}`
                : 'Agregar Nuevo Producto'}
            </h5>
            {editandoId && (
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary fw-bold"
                onClick={limpiarFormulario}
              >
                Cancelar edición
              </button>
            )}
          </div>

          <div className="row g-3 mb-3">
            <div className="col-md-3">
              <label className="form-label small fw-bold text-muted">Nombre</label>
              <input
                type="text"
                className="form-control"
                placeholder="Ej: Palta Hass 1kg"
                value={formProducto.name}
                onChange={(e) => setFormProducto({ ...formProducto, name: e.target.value })}
                required
              />
            </div>

            <div className="col-md-2">
              <label className="form-label small fw-bold text-muted">Precio Normal (CLP)</label>
              <input
                type="number"
                className="form-control"
                min={1}
                value={formProducto.price}
                onChange={(e) =>
                  setFormProducto({ ...formProducto, price: Number(e.target.value) })
                }
                required
              />
            </div>

            <div className="col-md-3">
              <label className="form-label small fw-bold text-muted">Categoría</label>
              <select
                className="form-select"
                value={formProducto.category}
                onChange={(e) => setFormProducto({ ...formProducto, category: e.target.value })}
                required
              >
                {categorias.length === 0 ? (
                  <option value="Frutas">Frutas</option>
                ) : (
                  categorias.map((c) => (
                    <option key={c.id} value={c.nombre}>
                      {c.icono ? `${c.icono} ` : ''}
                      {c.nombre}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="col-md-2">
              <label className="form-label small fw-bold text-muted">Stock Actual</label>
              <input
                type="number"
                className="form-control"
                min={0}
                value={formProducto.stock}
                onChange={(e) =>
                  setFormProducto({ ...formProducto, stock: Number(e.target.value) })
                }
                required
              />
            </div>

            <div className="col-md-2">
              <label className="form-label small fw-bold text-muted">Stock Crítico</label>
              <input
                type="number"
                className="form-control"
                min={0}
                value={formProducto.stockCritico}
                onChange={(e) =>
                  setFormProducto({ ...formProducto, stockCritico: Number(e.target.value) })
                }
                required
              />
            </div>
          </div>

          <div className="row g-3 align-items-end">
            <div className="col-md-4">
              <label className="form-label small fw-bold text-muted">Descripción</label>
              <input
                type="text"
                className="form-control"
                placeholder="Breve descripción del producto"
                value={formProducto.description}
                onChange={(e) =>
                  setFormProducto({ ...formProducto, description: e.target.value })
                }
              />
            </div>

            <div className="col-md-2">
              <label className="form-label small fw-bold text-muted">Archivo Imagen</label>
              <input
                type="text"
                className="form-control"
                placeholder="sin-foto.png"
                value={formProducto.image_name}
                onChange={(e) =>
                  setFormProducto({ ...formProducto, image_name: e.target.value })
                }
              />
            </div>

            <div className="col-md-2">
              <div className="form-check mb-2">
                <input
                  id="checkOferta"
                  type="checkbox"
                  className="form-check-input"
                  checked={formProducto.enOferta}
                  onChange={(e) =>
                    setFormProducto({ ...formProducto, enOferta: e.target.checked })
                  }
                />
                <label htmlFor="checkOferta" className="form-check-label fw-bold">
                  En Oferta
                </label>
              </div>
            </div>

            <div className="col-md-2">
              {formProducto.enOferta && (
                <>
                  <label className="form-label small fw-bold text-danger">
                    Precio Oferta (CLP)
                  </label>
                  <input
                    type="number"
                    className="form-control border-danger"
                    min={1}
                    placeholder="Ej: 1290"
                    value={formProducto.precioOferta || ''}
                    onChange={(e) =>
                      setFormProducto({ ...formProducto, precioOferta: Number(e.target.value) })
                    }
                    required
                  />
                </>
              )}
            </div>

            <div className="col-md-2">
              <button
                type="submit"
                disabled={guardando}
                className={`btn w-100 fw-bold ${editandoId ? 'btn-warning text-dark' : 'btn-success'}`}
              >
                {guardando
                  ? 'Guardando...'
                  : editandoId
                  ? 'Guardar Cambios'
                  : '+ Guardar'}
              </button>
            </div>
          </div>
        </form>
      )}

      {puedeEditar && (
        <div className="mb-3 d-flex gap-2">
          <button
            type="button"
            className={`btn fw-bold ${!soloCriticos ? 'btn-dark' : 'btn-outline-dark'}`}
            onClick={() => setSoloCriticos(false)}
          >
            Todos los Productos
          </button>
          <button
            type="button"
            className={`btn fw-bold ${soloCriticos ? 'btn-danger' : 'btn-outline-danger'}`}
            onClick={() => setSoloCriticos(true)}
          >
            Listado Productos Críticos
          </button>
        </div>
      )}

      <div className="table-responsive card shadow-sm border-0">
        <table className="table table-hover align-middle mb-0">
          <thead className="table-dark">
            <tr>
              <th>ID</th>
              <th>Producto</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {productos.map((p) => (
              <tr key={p.id} className={editandoId === String(p.id) ? 'table-warning' : ''}>
                <td>{p.id}</td>
                <td className="fw-bold">
                  {p.name}{' '}
                  {p.enOferta && <span className="badge bg-danger ms-1">Oferta</span>}
                </td>
                <td>{p.category}</td>
                <td className="text-success fw-bold">
                  {p.price}
                  {p.enOferta && p.precioOfertaFormateado && (
                    <small className="text-danger d-block">
                      Oferta: {p.precioOfertaFormateado}
                    </small>
                  )}
                </td>
                <td>{p.stock ?? 20} uds</td>
                <td>
                  {p.critico ? (
                    <span className="badge bg-danger">Stock Crítico</span>
                  ) : (
                    <span className="badge bg-success">Normal</span>
                  )}
                </td>
                <td className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-primary fw-bold"
                    onClick={() => setDetalleProducto(p)}
                  >
                    Detalle
                  </button>
                  {puedeEditar && (
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-warning text-dark fw-bold"
                      onClick={() => iniciarEdicion(p)}
                    >
                      Editar
                    </button>
                  )}
                  {esAdmin && (
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger fw-bold"
                      onClick={() => handleEliminar(p.id)}
                    >
                      Eliminar
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
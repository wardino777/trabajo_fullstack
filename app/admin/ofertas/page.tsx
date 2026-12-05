'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  fetchProductosBackend,
  fetchOfertasComboBackend,
  crearOfertaComboBackend,
  actualizarOfertaComboBackend,
  eliminarOfertaComboBackend,
} from '@/services/database';

export default function AdminOfertasPage() {
  const [productos, setProductos] = useState<any[]>([]);
  const [combos, setCombos] = useState<any[]>([]);
  const [editandoId, setEditandoId] = useState<number | null>(null);

  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [precioCombo, setPrecioCombo] = useState<number>(2990);
  const [stockOferta, setStockOferta] = useState<number>(10);

  const [productoSelId, setProductoSelId] = useState<string>('');
  const [cantidadSel, setCantidadSel] = useState<number>(1);
  const [itemsCombo, setItemsCombo] = useState<
    { productoId: number; nombreProducto: string; precioUnitario: number; cantidad: number }[]
  >([]);

  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState<{ tipo: 'success' | 'danger'; texto: string } | null>(null);

  const formRef = useRef<HTMLFormElement | null>(null);

  const cargar = async () => {
    const [prods, listaCombos] = await Promise.all([
      fetchProductosBackend(),
      fetchOfertasComboBackend(),
    ]);
    setProductos(prods);
    setCombos(listaCombos);
    if (prods.length > 0 && !productoSelId) {
      setProductoSelId(String(prods[0].id));
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const limpiarFormulario = () => {
    setEditandoId(null);
    setTitulo('');
    setDescripcion('');
    setPrecioCombo(2990);
    setStockOferta(10);
    setItemsCombo([]);
    setCantidadSel(1);
  };

  const iniciarEdicion = (c: any) => {
    setMensaje(null);
    setEditandoId(Number(c.id));
    setTitulo(c.titulo || '');
    setDescripcion(c.descripcion || '');
    setPrecioCombo(Number(c.precioCombo || 2990));
    setStockOferta(Number(c.stockOferta ?? 10));

    const itemsCargados = (c.items || []).map((it: any) => {
      const prodMatch = productos.find((p) => Number(p.id) === Number(it.productoId));
      return {
        productoId: Number(it.productoId),
        nombreProducto: it.nombreProducto || prodMatch?.name || `Producto #${it.productoId}`,
        precioUnitario: prodMatch?.precioNormalNum ?? prodMatch?.priceNum ?? 0,
        cantidad: Number(it.cantidad || 1),
      };
    });

    setItemsCombo(itemsCargados);
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const agregarItemAlCombo = () => {
    const prod = productos.find((p) => String(p.id) === String(productoSelId));
    if (!prod || cantidadSel <= 0) return;

    setItemsCombo((prev) => {
      const idx = prev.findIndex((i) => i.productoId === Number(prod.id));
      if (idx !== -1) {
        const copia = [...prev];
        copia[idx].cantidad += Number(cantidadSel);
        return copia;
      }
      return [
        ...prev,
        {
          productoId: Number(prod.id),
          nombreProducto: prod.name,
          precioUnitario: prod.precioNormalNum ?? prod.priceNum ?? 0,
          cantidad: Number(cantidadSel),
        },
      ];
    });
    setCantidadSel(1);
  };

  const quitarItemDelCombo = (productoId: number) => {
    setItemsCombo((prev) => prev.filter((i) => i.productoId !== productoId));
  };

  const precioNormalSumado = itemsCombo.reduce(
    (acc, it) => acc + it.precioUnitario * it.cantidad,
    0
  );

  const handleGuardarCombo = async (e: React.FormEvent) => {
    e.preventDefault();
    setMensaje(null);

    if (itemsCombo.length === 0) {
      setMensaje({ tipo: 'danger', texto: 'Agrega al menos un producto al combo.' });
      return;
    }

    if (stockOferta <= 0) {
      setMensaje({ tipo: 'danger', texto: 'El límite de combos disponibles debe ser mayor a 0.' });
      return;
    }

    const payload = {
      titulo: titulo.trim(),
      descripcion: descripcion.trim(),
      precioCombo: Number(precioCombo),
      stockOferta: Number(stockOferta),
      items: itemsCombo.map((i) => ({
        productoId: i.productoId,
        cantidad: i.cantidad,
      })),
    };

    setGuardando(true);
    try {
      if (editandoId !== null) {
        await actualizarOfertaComboBackend(editandoId, payload);
        setMensaje({
          tipo: 'success',
          texto: `Oferta combo #${editandoId} actualizada correctamente.`,
        });
      } else {
        await crearOfertaComboBackend(payload);
        setMensaje({ tipo: 'success', texto: 'Oferta combo creada y publicada en /ofertas.' });
      }

      limpiarFormulario();
      await cargar();
    } catch (err: any) {
      setMensaje({
        tipo: 'danger',
        texto: err.message || 'Error al guardar la oferta combo.',
      });
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (id: number) => {
    setMensaje(null);
    try {
      await eliminarOfertaComboBackend(id);
      if (editandoId === Number(id)) {
        limpiarFormulario();
      }
      setMensaje({ tipo: 'success', texto: 'Oferta combo eliminada.' });
      await cargar();
    } catch (err: any) {
      setMensaje({ tipo: 'danger', texto: err.message || 'Error al eliminar.' });
    }
  };

  return (
    <div>
      <h2 className="fw-bold mb-4">Ofertas Especiales y Combos</h2>

      {mensaje && <div className={`alert alert-${mensaje.tipo} py-2`}>{mensaje.texto}</div>}

      <form
        ref={formRef}
        onSubmit={handleGuardarCombo}
        className={`card shadow-sm p-4 mb-4 bg-white ${
          editandoId !== null ? 'border border-2 border-warning' : 'border-0'
        }`}
      >
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="fw-bold mb-0">
            {editandoId !== null
              ? `Editando Combo #${editandoId}: ${titulo}`
              : 'Crear Nuevo Combo / Pack de Oferta'}
          </h5>
          {editandoId !== null && (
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
          <div className="col-md-4">
            <label className="form-label small fw-bold text-muted">Título de la Oferta</label>
            <input
              type="text"
              className="form-control"
              placeholder="Ej: 1kg de Manzana + 1 Piña"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              required
            />
          </div>

          <div className="col-md-4">
            <label className="form-label small fw-bold text-muted">Descripción (opcional)</label>
            <input
              type="text"
              className="form-control"
              placeholder="Ej: Pack ahorro fresco"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
            />
          </div>

          <div className="col-md-2">
            <label className="form-label small fw-bold text-success">
              Precio Combo (CLP)
            </label>
            <input
              type="number"
              className="form-control border-success"
              min={1}
              value={precioCombo}
              onChange={(e) => setPrecioCombo(Number(e.target.value))}
              required
            />
          </div>

          <div className="col-md-2">
            <label className="form-label small fw-bold text-primary">
              Límite (Cupos)
            </label>
            <input
              type="number"
              className="form-control border-primary"
              min={1}
              value={stockOferta}
              onChange={(e) => setStockOferta(Number(e.target.value))}
              required
            />
          </div>
        </div>

        <div className="bg-light p-3 rounded border mb-3">
          <label className="form-label small fw-bold text-dark">
            Productos incluidos en este combo:
          </label>
          <div className="row g-2 align-items-center mb-3">
            <div className="col-md-6">
              <select
                className="form-select"
                value={productoSelId}
                onChange={(e) => setProductoSelId(e.target.value)}
              >
                {productos.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.price} — Stock: {p.stock})
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-3">
              <input
                type="number"
                className="form-control"
                min={1}
                value={cantidadSel}
                onChange={(e) => setCantidadSel(Number(e.target.value))}
                placeholder="Cantidad"
              />
            </div>
            <div className="col-md-3">
              <button
                type="button"
                className="btn btn-outline-primary w-100 fw-bold"
                onClick={agregarItemAlCombo}
              >
                + Añadir al combo
              </button>
            </div>
          </div>

          {itemsCombo.length > 0 && (
            <div>
              <ul className="list-group mb-2">
                {itemsCombo.map((it) => (
                  <li
                    key={it.productoId}
                    className="list-group-item d-flex justify-content-between align-items-center py-2"
                  >
                    <span>
                      <strong>{it.cantidad}x</strong> {it.nombreProducto}{' '}
                      <small className="text-muted">
                        (${(it.precioUnitario * it.cantidad).toLocaleString('es-CL')} normal)
                      </small>
                    </span>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => quitarItemDelCombo(it.productoId)}
                    >
                      Quitar
                    </button>
                  </li>
                ))}
              </ul>
              <small className="text-muted">
                Precio normal sumado: <strong>${precioNormalSumado.toLocaleString('es-CL')}</strong>{' '}
                → Precio combo:{' '}
                <strong className="text-success">
                  ${Number(precioCombo).toLocaleString('es-CL')}
                </strong>
              </small>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={guardando}
          className={`btn w-100 fw-bold ${
            editandoId !== null ? 'btn-warning text-dark' : 'btn-success'
          }`}
        >
          {guardando
            ? 'Guardando...'
            : editandoId !== null
            ? 'Guardar Cambios del Combo'
            : '+ Publicar Oferta Combo'}
        </button>
      </form>

      <div className="table-responsive card shadow-sm border-0">
        <table className="table table-hover align-middle mb-0">
          <thead className="table-dark">
            <tr>
              <th>ID</th>
              <th>Título</th>
              <th>Contenido</th>
              <th>Precio Normal</th>
              <th>Precio Combo</th>
              <th>Cupos Restantes</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {combos.map((c) => (
              <tr key={c.id} className={editandoId === Number(c.id) ? 'table-warning' : ''}>
                <td>{c.id}</td>
                <td className="fw-bold">{c.titulo}</td>
                <td>
                  {c.items?.map((it: any) => `${it.cantidad}x ${it.nombreProducto}`).join(' + ')}
                </td>
                <td className="text-muted text-decoration-line-through">
                  ${Number(c.precioNormalTotal || 0).toLocaleString('es-CL')}
                </td>
                <td className="text-success fw-bold">
                  ${Number(c.precioCombo).toLocaleString('es-CL')}
                </td>
                <td>
                  <span className="badge bg-primary">{c.stockOferta ?? 10} disponibles</span>
                </td>
                <td className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-warning text-dark fw-bold"
                    onClick={() => iniciarEdicion(c)}
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger fw-bold"
                    onClick={() => handleEliminar(c.id)}
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
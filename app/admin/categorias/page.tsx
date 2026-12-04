'use client';

import React, { useState, useEffect } from 'react';
import {
  fetchCategoriasBackend,
  crearCategoriaBackend,
  eliminarCategoriaBackend,
} from '@/services/database';

export default function AdminCategoriasPage() {
  const [categorias, setCategorias] = useState<any[]>([]);
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [icono, setIcono] = useState('🛒');
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState<{ tipo: 'success' | 'danger'; texto: string } | null>(null);

  const cargar = async () => {
    try {
      const lista = await fetchCategoriasBackend();
      setCategorias(lista);
    } catch (err: any) {
      setMensaje({ tipo: 'danger', texto: err.message || 'No se pudieron cargar las categorías.' });
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const handleCrear = async (e: React.FormEvent) => {
    e.preventDefault();
    setMensaje(null);
    if (!nombre.trim()) return;

    setGuardando(true);
    try {
      await crearCategoriaBackend({
        nombre: nombre.trim(),
        descripcion: descripcion.trim(),
        icono: icono.trim() || '🛒',
        activa: true,
      });
      setNombre('');
      setDescripcion('');
      setIcono('🛒');
      setMensaje({ tipo: 'success', texto: 'Categoría creada correctamente.' });
      await cargar();
    } catch (err: any) {
      setMensaje({ tipo: 'danger', texto: err.message || 'Error al crear categoría.' });
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (id: number) => {
    setMensaje(null);
    try {
      await eliminarCategoriaBackend(id);
      setMensaje({ tipo: 'success', texto: 'Categoría eliminada.' });
      await cargar();
    } catch (err: any) {
      setMensaje({ tipo: 'danger', texto: err.message || 'No se pudo eliminar la categoría.' });
    }
  };

  return (
    <div>
      <h2 className="fw-bold mb-4">Administración de Categorías</h2>

      {mensaje && (
        <div className={`alert alert-${mensaje.tipo} py-2`}>
          {mensaje.texto}
        </div>
      )}

      <form onSubmit={handleCrear} className="card shadow-sm border-0 p-4 mb-4 bg-white">
        <h5 className="fw-bold mb-3">Nueva Categoría</h5>
        <div className="row g-3">
          <div className="col-md-2">
            <input
              type="text"
              className="form-control"
              placeholder="Icono (ej: 🍞)"
              value={icono}
              onChange={(e) => setIcono(e.target.value)}
              required
            />
          </div>
          <div className="col-md-3">
            <input
              type="text"
              className="form-control"
              placeholder="Nombre Categoría"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
            />
          </div>
          <div className="col-md-5">
            <input
              type="text"
              className="form-control"
              placeholder="Descripción"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              required
            />
          </div>
          <div className="col-md-2">
            <button type="submit" disabled={guardando} className="btn btn-success w-100 fw-bold">
              {guardando ? 'Guardando...' : '+ Crear'}
            </button>
          </div>
        </div>
      </form>

      <div className="table-responsive card shadow-sm border-0">
        <table className="table table-hover align-middle mb-0">
          <thead className="table-dark">
            <tr>
              <th>ID</th>
              <th>Icono</th>
              <th>Nombre</th>
              <th>Descripción</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {categorias.map((c) => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td className="fs-4">{c.icono}</td>
                <td className="fw-bold">{c.nombre}</td>
                <td>{c.descripcion}</td>
                <td>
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
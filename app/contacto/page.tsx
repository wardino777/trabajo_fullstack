'use client';

import React, { useState, useEffect } from 'react';
import { enviarContactoBackend, obtenerUsuarioSesion } from '@/services/database';

export default function ContactoPage() {
  const [form, setForm] = useState({ nombre: '', correo: '', asunto: '', mensaje: '' });
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const sesion = obtenerUsuarioSesion();
    if (sesion) {
      setForm((prev) => ({
        ...prev,
        nombre: `${sesion.nombre || ''} ${sesion.apellidos || ''}`.trim(),
        correo: sesion.email || '',
      }));
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setEnviado(false);
    setEnviando(true);

    try {
      await enviarContactoBackend({
        nombre: form.nombre.trim(),
        correo: form.correo.trim(),
        asunto: form.asunto.trim(),
        mensaje: form.mensaje.trim(),
      });
      setEnviado(true);
      setForm((prev) => ({ ...prev, asunto: '', mensaje: '' }));
    } catch (err: any) {
      setError(err.message || 'No se pudo enviar el mensaje. Verifica la conexión con el servidor.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="container my-5" style={{ maxWidth: '650px' }}>
      <div className="card shadow-sm border-0 p-4 bg-white">
        <h2 className="fw-bold mb-1">Contacto</h2>
        <p className="text-muted small mb-4">
          ¿Tienes dudas sobre tu pedido, despacho o disponibilidad de productos? Escríbenos y te responderemos a la brevedad.
        </p>

        {enviado && (
          <div className="alert alert-success py-2">
            ¡Mensaje enviado correctamente! Nuestro equipo lo revisará pronto.
          </div>
        )}

        {error && (
          <div className="alert alert-danger py-2">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label fw-bold small">Nombre Completo</label>
            <input
              type="text"
              className="form-control"
              placeholder="Ej: Benyamín Arcapio"
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-bold small">Correo Electrónico</label>
            <input
              type="email"
              className="form-control"
              placeholder="correo@ejemplo.cl"
              value={form.correo}
              onChange={(e) => setForm({ ...form, correo: e.target.value })}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-bold small">Asunto</label>
            <input
              type="text"
              className="form-control"
              placeholder="Consulta sobre despacho o producto"
              value={form.asunto}
              onChange={(e) => setForm({ ...form, asunto: e.target.value })}
              required
            />
          </div>

          <div className="mb-4">
            <label className="form-label fw-bold small">Mensaje</label>
            <textarea
              className="form-control"
              rows={4}
              placeholder="Escribe aquí tu consulta..."
              value={form.mensaje}
              onChange={(e) => setForm({ ...form, mensaje: e.target.value })}
              required
            ></textarea>
          </div>

          <button type="submit" disabled={enviando} className="btn btn-primary w-100 fw-bold py-2">
            {enviando ? 'Enviando mensaje...' : 'Enviar Mensaje'}
          </button>
        </form>
      </div>
    </div>
  );
}
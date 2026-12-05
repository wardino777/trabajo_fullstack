'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { registrarUsuarioBackend } from '@/services/database';

export default function RegistroPage() {
  const router = useRouter();
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    nombre: '',
    apellidos: '',
    email: '',
    password: '',
    confirmarPassword: '',
    telefono: '',
    direccion: '',
    comuna: 'Maipú',
    region: 'Región Metropolitana de Santiago',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (form.password.length < 4) {
      setError('La contraseña debe tener al menos 4 caracteres.');
      return;
    }

    if (form.password !== form.confirmarPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setCargando(true);
    try {
      await registrarUsuarioBackend({
        nombre: form.nombre,
        apellidos: form.apellidos,
        email: form.email,
        password: form.password,
        telefono: form.telefono,
        direccion: form.direccion,
        comuna: form.comuna,
        region: form.region,
      });
      router.push('/');
    } catch (err: any) {
      setError(err.message || 'No se pudo completar el registro.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="container my-5" style={{ maxWidth: '620px' }}>
      <div className="card shadow border-0 p-4">
        <h3 className="fw-bold text-center mb-1">Crear Cuenta</h3>
        <p className="text-muted text-center small mb-4">
          Regístrate para comprar rápido y guardar tu dirección de despacho.
        </p>

        {error && <div className="alert alert-danger py-2">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <label className="form-label fw-bold small">Nombre</label>
              <input
                type="text"
                className="form-control"
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-bold small">Apellidos</label>
              <input
                type="text"
                className="form-control"
                value={form.apellidos}
                onChange={(e) => setForm({ ...form, apellidos: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="row g-3 mb-3">
            <div className="col-md-7">
              <label className="form-label fw-bold small">Correo Electrónico</label>
              <input
                type="email"
                className="form-control"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div className="col-md-5">
              <label className="form-label fw-bold small">Teléfono</label>
              <input
                type="text"
                className="form-control"
                placeholder="+56912345678"
                value={form.telefono}
                onChange={(e) => setForm({ ...form, telefono: e.target.value })}
              />
            </div>
          </div>

          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <label className="form-label fw-bold small">Contraseña</label>
              <input
                type="password"
                className="form-control"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label fw-bold small">Confirmar Contraseña</label>
              <input
                type="password"
                className="form-control"
                value={form.confirmarPassword}
                onChange={(e) => setForm({ ...form, confirmarPassword: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label fw-bold small">Dirección</label>
            <input
              type="text"
              className="form-control"
              placeholder="Ej: Av. Esquina Blanca 501"
              value={form.direccion}
              onChange={(e) => setForm({ ...form, direccion: e.target.value })}
            />
          </div>

          <div className="row g-3 mb-4">
            <div className="col-md-6">
              <label className="form-label fw-bold small">Región</label>
              <select
                className="form-select"
                value={form.region}
                onChange={(e) => setForm({ ...form, region: e.target.value })}
              >
                <option value="Región Metropolitana de Santiago">Región Metropolitana de Santiago</option>
                <option value="Región de Valparaíso">Región de Valparaíso</option>
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label fw-bold small">Comuna</label>
              <input
                type="text"
                className="form-control"
                value={form.comuna}
                onChange={(e) => setForm({ ...form, comuna: e.target.value })}
              />
            </div>
          </div>

          <button type="submit" disabled={cargando} className="btn btn-success w-100 fw-bold py-2 mb-3">
            {cargando ? 'Creando cuenta...' : 'Registrarme'}
          </button>
        </form>

        <div className="text-center border-top pt-3">
          <span className="small text-muted">¿Ya tienes una cuenta? </span>
          <Link href="/login" className="small fw-bold text-primary text-decoration-none">
            Inicia sesión aquí
          </Link>
        </div>
      </div>
    </div>
  );
}
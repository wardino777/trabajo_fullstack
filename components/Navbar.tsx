'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { obtenerUsuarioSesion, cerrarSesion } from '@/services/database';

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [usuario, setUsuario] = useState<any>(null);

  useEffect(() => {
    const actualizarSesion = () => setUsuario(obtenerUsuarioSesion());
    actualizarSesion();
    window.addEventListener('sesion_actualizada', actualizarSesion);
    return () => window.removeEventListener('sesion_actualizada', actualizarSesion);
  }, [pathname]);

  if (pathname?.startsWith('/admin')) return null;

  const handleSalir = () => {
    cerrarSesion();
    setUsuario(null);
    router.push('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom shadow-sm sticky-top">
      <div className="container">
        <Link href="/" className="navbar-brand fw-bold fs-4">
          Mi Tienda
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarPrincipal"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarPrincipal">
          <ul className="navbar-nav mx-auto mb-2 mb-lg-0 gap-2">
            <li className="nav-item">
              <Link href="/" className="nav-link">Home</Link>
            </li>
            <li className="nav-item">
              <Link href="/productos" className="nav-link">Productos</Link>
            </li>
            <li className="nav-item">
              <Link href="/categorias" className="nav-link">Categorías</Link>
            </li>
            <li className="nav-item">
              <Link href="/ofertas" className="nav-link">Ofertas</Link>
            </li>
            <li className="nav-item">
              <Link href="/nosotros" className="nav-link">Nosotros</Link>
            </li>
            <li className="nav-item">
              <Link href="/contacto" className="nav-link">Contacto</Link>
            </li>
          </ul>

          <div className="d-flex align-items-center gap-2">
            <Link href="/carrito" className="btn btn-success fw-bold">
              🛒 Carrito
            </Link>

            {!usuario ? (
              <>
                <Link href="/login" className="btn btn-outline-primary fw-bold">
                  Iniciar Sesión
                </Link>
                <Link href="/registro" className="btn btn-primary fw-bold">
                  Registrarse
                </Link>
              </>
            ) : (
              <>
                {(usuario.rol === 'ADMIN' || usuario.rol === 'VENDEDOR') && (
                  <Link
                    href={usuario.rol === 'ADMIN' ? '/admin/dashboard' : '/admin/productos'}
                    className="btn btn-warning fw-bold text-dark"
                  >
                    Panel {usuario.rol}
                  </Link>
                )}
                <span className="badge bg-light text-dark border px-2 py-2">
                  {usuario.nombre} ({usuario.rol})
                </span>
                <button onClick={handleSalir} className="btn btn-outline-danger btn-sm fw-bold">
                  Salir
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

export default function CompraErrorPage() {
  const [info, setInfo] = useState<any>(null);

  useEffect(() => {
    const raw = localStorage.getItem('error_compra');
    if (raw) setInfo(JSON.parse(raw));
  }, []);

  return (
    <div className="container my-5" style={{ maxWidth: '800px' }}>
      <div className="card shadow border-danger p-4 text-center">
        <h3 className="text-danger fw-bold mb-2">No se pudo realizar el pago</h3>
        <p className="text-muted mb-4">{info?.mensaje || 'Verifica el stock disponible o los datos de tu compra.'}</p>
        <div>
          <Link href="/compra" className="btn btn-success fw-bold px-4 py-2">
            VOLVER A REALIZAR EL PAGO
          </Link>
        </div>
      </div>
    </div>
  );
}
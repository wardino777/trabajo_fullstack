'use client';

import React, { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

export default function PatoSecretoPage() {
  const router = useRouter();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = 0;
      audio.play().catch(() => {});
    }
    return () => {
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
    };
  }, []);

  const manejarTiempoAudio = () => {
    const audio = audioRef.current;
    if (audio && audio.currentTime >= 30) {
      audio.currentTime = 0;
      audio.play().catch(() => {});
    }
  };

  const activarAudioSiPausado = () => {
    const audio = audioRef.current;
    if (audio && audio.paused) {
      audio.play().catch(() => {});
    }
  };

  return (
    <div
      onClick={activarAudioSiPausado}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 9999,
        overflow: 'hidden',
        backgroundColor: '#000',
      }}
    >
      <img
        src="/pato.gif"
        alt="Pato"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          objectFit: 'fill',
          display: 'block',
        }}
      />

      <audio
        ref={audioRef}
        src="/cancion.mp3"
        loop
        onTimeUpdate={manejarTiempoAudio}
      />

      <button
        type="button"
        className="btn btn-dark btn-sm fw-bold"
        onClick={(e) => {
          e.stopPropagation();
          audioRef.current?.pause();
          router.push('/nosotros');
        }}
        style={{
          position: 'fixed',
          bottom: '16px',
          right: '16px',
          zIndex: 10000,
          opacity: 0.75,
        }}
      >
        Volver
      </button>
    </div>
  );
}
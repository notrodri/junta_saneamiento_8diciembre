'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { signOut } from 'next-auth/react';

const TIMEOUT_DURATION = 24 * 60 * 60 * 1000; // 30 minutos en milisegundos //30 *
const WARNING_TIME = 1 * 60 * 1000; // 1 minuto antes de cerrar sesión

export default function SessionTimeout() {
  const router = useRouter();
  const timeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const warningTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);

  const resetTimeout = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (warningTimeoutRef.current) clearTimeout(warningTimeoutRef.current);

    // Establecer el timeout de advertencia
    warningTimeoutRef.current = setTimeout(() => {
      // Mostrar advertencia
      const shouldContinue = window.confirm(
        'Su sesión está por expirar. ¿Desea continuar conectado?'
      );
      
      if (shouldContinue) {
        resetTimeout();
      }
    }, TIMEOUT_DURATION - WARNING_TIME);

    // Establecer el timeout principal
    timeoutRef.current = setTimeout(async () => {
      await signOut({ redirect: true, callbackUrl: '/login' });
    }, TIMEOUT_DURATION);
  };

  useEffect(() => {
    const events = [
      'mousemove',
      'mousedown',
      'keypress',
      'scroll',
      'touchstart'
    ];

    // Iniciar el timeout
    resetTimeout();

    // Agregar event listeners
    const eventHandler = () => resetTimeout();
    events.forEach(event => {
      window.addEventListener(event, eventHandler);
    });

    // Limpia los timeouts.
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (warningTimeoutRef.current) clearTimeout(warningTimeoutRef.current);
      events.forEach(event => {
        window.removeEventListener(event, eventHandler);
      });
    };
  }, []);

  return null;
}
import { useEffect, useState } from 'react';
import { useKiosk } from '../context/KioskContext';

export default function ErrorScreen() {
  const { state, reset, navigate } = useKiosk();
  const [countdown, setCountdown] = useState(30);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((c) => { if (c <= 1) { clearInterval(timer); reset(); return 0; } return c - 1; });
    }, 1000);
    return () => clearInterval(timer);
  }, [reset]);

  return (
    <div className="h-full flex flex-col items-center justify-center px-8 space-y-8 animate-fade-in">
      <div className="text-7xl">😔</div>
      <div className="text-center space-y-3">
        <h1 className="text-kiosk-xl font-bold text-gray-900">Algo salió mal</h1>
        <p className="text-kiosk-base text-gray-600 max-w-sm leading-relaxed">
          {state.errorMsg || 'Ocurrió un error inesperado.'}
        </p>
      </div>

      <div className="w-full max-w-sm space-y-3">
        <button
          onClick={reset}
          className="kiosk-btn-primary"
          style={{ backgroundColor: '#2563EB' }}
        >
          <span className="text-3xl">🔄</span>
          Volver a intentar
        </button>
        <p className="text-center text-kiosk-sm text-gray-400">
          O pedile ayuda al personal. Volviendo al inicio en {countdown}s.
        </p>
      </div>
    </div>
  );
}

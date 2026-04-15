import { useEffect, useState } from 'react';
import { useKiosk } from '../context/KioskContext';

export default function SuccessScreen() {
  const { state, reset, t } = useKiosk();
  const [countdown, setCountdown] = useState(15);
  const primaryColor = state.config?.tenant?.primaryColor || '#2563EB';
  const secondaryColor = state.config?.tenant?.secondaryColor || '#10B981';
  const result = state.ticketResult;
  const ticket = result?.ticket;

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) { clearInterval(timer); reset(); return 0; }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [reset]);

  if (!ticket) return null;

  const waitMinutes = result?.estimatedWaitMinutes ?? 0;
  const position = result?.position ?? 1;
  const personasBefore = Math.max(0, position - 1);

  function buildMessage() {
    if (personasBefore === 0) return '¡Sos el próximo! Acercate al llamado.';
    if (personasBefore === 1) return 'Hay 1 persona antes que vos.';
    if (waitMinutes === 0) return `Hay ${personasBefore} personas antes que vos.`;
    return `Hay ${personasBefore} persona${personasBefore !== 1 ? 's' : ''} antes que vos, en aproximadamente ${waitMinutes} minuto${waitMinutes !== 1 ? 's' : ''} te llamamos.`;
  }

  return (
    <div
      className="h-full flex flex-col items-center justify-between py-12 px-8 animate-bounce-in"
      style={{ background: `linear-gradient(135deg, ${primaryColor}10 0%, ${secondaryColor}10 100%)` }}
    >
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="text-6xl animate-bounce-in">🎉</div>
        <h1 className="text-kiosk-2xl font-extrabold text-gray-900">{t('successTitle')}</h1>
        <p className="text-kiosk-sm text-gray-500">{t('successSubtitle')}</p>
      </div>

      {/* Big ticket number */}
      <div className="flex-1 flex flex-col items-center justify-center space-y-6">
        <div
          className="w-72 h-72 rounded-[3rem] flex flex-col items-center justify-center shadow-2xl animate-bounce-in"
          style={{ backgroundColor: primaryColor }}
        >
          <p className="text-white text-kiosk-sm font-medium opacity-80">Tu turno</p>
          <p className="text-white font-black" style={{ fontSize: '96px', lineHeight: 1 }}>
            {ticket.code}
          </p>
          <p className="text-white text-kiosk-sm opacity-80">{ticket.queue?.service?.name}</p>
        </div>

        {/* Wait info */}
        <div className="text-center space-y-2 max-w-sm">
          <p className="text-kiosk-base font-semibold text-gray-800">{buildMessage()}</p>
          {ticket.priorityLevel && ticket.priorityLevel.weight > 1 && (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-kiosk-sm font-semibold text-white" style={{ backgroundColor: ticket.priorityLevel.color }}>
              ⭐ Atención {ticket.priorityLevel.name}
            </div>
          )}
        </div>
      </div>

      {/* Auto-reset */}
      <div className="space-y-4 w-full max-w-md text-center">
        <p className="text-kiosk-sm text-gray-400">
          Volviendo al inicio en <strong>{countdown}</strong> segundos
        </p>
        <button
          onClick={reset}
          className="kiosk-btn-primary"
          style={{ backgroundColor: secondaryColor }}
        >
          <span className="text-3xl">🏠</span>
          {t('successBack')}
        </button>
      </div>
    </div>
  );
}

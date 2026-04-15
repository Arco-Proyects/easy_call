import { useState } from 'react';
import { useKiosk } from '../context/KioskContext';
import ProgressBar from '../components/ProgressBar';

const PAGE_SIZE = 4;

export default function ServiceScreen() {
  const { state, dispatch, navigate, t } = useKiosk();
  const [page, setPage] = useState(0);
  const primaryColor = state.config?.tenant?.primaryColor || '#2563EB';
  const showConditions = state.config?.kiosk?.showSpecialConditions;
  const totalSteps = showConditions ? 4 : 3;

  const totalPages = Math.ceil(state.services.length / PAGE_SIZE);
  const visible = state.services.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  function select(service) {
    dispatch({ type: 'SET_SERVICE', service });
    dispatch({ type: 'SET_CONDITIONS', conditions: [] });
    if (showConditions && state.conditions.length > 0) {
      navigate('condition');
    } else {
      navigate('confirm');
    }
  }

  return (
    <div className="h-full flex flex-col animate-fade-in">
      <ProgressBar step={1} total={totalSteps} />

      <div className="flex-1 flex flex-col px-8 pt-4 pb-6 overflow-auto">
        <div className="text-center mb-8">
          <h1 className="text-kiosk-xl font-bold text-gray-900">{t('serviceTitle')}</h1>
          <p className="text-kiosk-sm text-gray-500 mt-2">{t('serviceSubtitle')}</p>
        </div>

        {/* Service grid — max 4 per page, 2 columns */}
        <div className="flex-1 grid grid-cols-2 gap-4 content-start">
          {visible.map((svc) => (
            <button
              key={svc.id}
              onClick={() => select(svc)}
              className="kiosk-option-card animate-slide-up"
            >
              <span className="text-5xl">{svc.icon}</span>
              <span className="text-kiosk-base font-bold leading-tight">{svc.name}</span>
              {svc.avgAttentionMinutes && (
                <span className="text-kiosk-sm text-gray-400">~{svc.avgAttentionMinutes} min</span>
              )}
            </button>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-4 mt-6">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className="min-h-[60px] min-w-[60px] rounded-2xl border-2 border-gray-200 text-kiosk-lg font-bold disabled:opacity-30 active:scale-95 transition-all"
            >
              ‹
            </button>
            <span className="text-kiosk-sm text-gray-500">{page + 1} / {totalPages}</span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page === totalPages - 1}
              className="min-h-[60px] min-w-[60px] rounded-2xl border-2 border-gray-200 text-kiosk-lg font-bold disabled:opacity-30 active:scale-95 transition-all"
            >
              ›
            </button>
          </div>
        )}
      </div>

      <div className="px-8 pb-6 flex justify-center">
        <button onClick={() => navigate(state.documentId ? 'identify-dni' : 'identify')} className="kiosk-btn-back">
          ← Volver
        </button>
      </div>
    </div>
  );
}

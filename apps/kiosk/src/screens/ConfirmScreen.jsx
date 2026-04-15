import { useKiosk } from '../context/KioskContext';
import ProgressBar from '../components/ProgressBar';

export default function ConfirmScreen() {
  const { state, navigate, submitTicket, t } = useKiosk();
  const primaryColor = state.config?.tenant?.primaryColor || '#2563EB';
  const showConditions = state.config?.kiosk?.showSpecialConditions;
  const totalSteps = showConditions ? 4 : 3;

  const selectedConditionObjects = state.conditions.filter((c) => state.selectedConditions.includes(c.id));

  return (
    <div className="h-full flex flex-col animate-fade-in">
      <ProgressBar step={totalSteps - 1} total={totalSteps} />

      <div className="flex-1 flex flex-col items-center px-8 pt-6 pb-4 overflow-auto">
        <div className="text-center mb-8">
          <h1 className="text-kiosk-xl font-bold text-gray-900">{t('confirmTitle')}</h1>
          <p className="text-kiosk-sm text-gray-500 mt-2">{t('confirmSubtitle')}</p>
        </div>

        {/* Summary card */}
        <div className="w-full max-w-md bg-white rounded-3xl border-2 border-gray-200 shadow-sm overflow-hidden animate-bounce-in">
          {/* Service */}
          <div className="p-6 flex items-center gap-5 border-b border-gray-100">
            <div className="w-20 h-20 bg-blue-50 rounded-2xl flex items-center justify-center text-5xl">
              {state.selectedService?.icon}
            </div>
            <div className="flex-1">
              <p className="text-kiosk-sm text-gray-500 mb-1">Servicio</p>
              <p className="text-kiosk-lg font-bold text-gray-900 leading-tight">{state.selectedService?.name}</p>
              {state.selectedService?.avgAttentionMinutes && (
                <p className="text-kiosk-sm text-gray-400">~{state.selectedService.avgAttentionMinutes} min de atención</p>
              )}
            </div>
            <button onClick={() => navigate('service')} className="text-kiosk-sm text-blue-500 font-medium active:opacity-70 px-3 py-2 rounded-xl hover:bg-blue-50">
              Cambiar
            </button>
          </div>

          {/* Identity */}
          <div className="p-6 flex items-center gap-5 border-b border-gray-100">
            <div className="w-20 h-20 bg-purple-50 rounded-2xl flex items-center justify-center text-4xl">
              {state.documentId ? '🪪' : '👤'}
            </div>
            <div className="flex-1">
              <p className="text-kiosk-sm text-gray-500 mb-1">Identificación</p>
              <p className="text-kiosk-lg font-bold text-gray-900">
                {state.documentId ? `DNI ${state.documentId}` : 'Sin identificar'}
              </p>
            </div>
            <button onClick={() => navigate('identify')} className="text-kiosk-sm text-blue-500 font-medium active:opacity-70 px-3 py-2 rounded-xl hover:bg-blue-50">
              Cambiar
            </button>
          </div>

          {/* Conditions */}
          {showConditions && (
            <div className="p-6 flex items-start gap-5">
              <div className="w-20 h-20 bg-amber-50 rounded-2xl flex items-center justify-center text-4xl">
                {selectedConditionObjects.length > 0 ? selectedConditionObjects[0].icon : '🙅'}
              </div>
              <div className="flex-1">
                <p className="text-kiosk-sm text-gray-500 mb-1">Condiciones especiales</p>
                {selectedConditionObjects.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {selectedConditionObjects.map((c) => (
                      <span key={c.id} className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-amber-50 border border-amber-200 text-kiosk-sm font-semibold text-amber-800">
                        {c.icon} {c.name}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-kiosk-lg font-bold text-gray-900">Ninguna</p>
                )}
              </div>
              <button onClick={() => navigate('condition')} className="text-kiosk-sm text-blue-500 font-medium active:opacity-70 px-3 py-2 rounded-xl hover:bg-blue-50">
                Cambiar
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="px-8 pb-8 space-y-3">
        <button
          onClick={submitTicket}
          disabled={state.loading}
          className="kiosk-btn-primary"
          style={{ backgroundColor: state.loading ? '#9CA3AF' : primaryColor }}
        >
          {state.loading ? (
            <><span className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin" />Confirmando...</>
          ) : (
            <><span className="text-3xl">✅</span>{t('confirmButton')}</>
          )}
        </button>
        <div className="flex justify-center">
          <button onClick={() => navigate(showConditions ? 'condition' : 'service')} className="kiosk-btn-back">
            ← Volver
          </button>
        </div>
      </div>
    </div>
  );
}

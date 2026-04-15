import { useKiosk } from '../context/KioskContext';
import ProgressBar from '../components/ProgressBar';
import NumericKeypad from '../components/NumericKeypad';

export default function IdentifyScreen() {
  const { state, dispatch, navigate, reset, t } = useKiosk();
  const primaryColor = state.config?.tenant?.primaryColor || '#2563EB';
  const totalSteps = state.config?.kiosk?.showSpecialConditions ? 3 : 2;

  if (state.screen === 'identify-dni') {
    return (
      <div className="h-full flex flex-col animate-fade-in">
        <ProgressBar step={0} total={totalSteps + 1} />
        <div className="flex-1 flex flex-col items-center px-8 pt-8 pb-6 overflow-auto">
          <h1 className="text-kiosk-xl font-bold text-gray-900 text-center mb-2">
            {t('identifyDniTitle')}
          </h1>
          <p className="text-kiosk-sm text-gray-500 text-center mb-8">Ingresá tu número sin puntos ni espacios</p>

          <div className="w-full max-w-sm">
            <NumericKeypad
              value={state.documentId}
              onChange={(v) => { dispatch({ type: 'SET_DOCUMENT', documentId: v }); }}
            />
          </div>
        </div>

        <div className="px-8 pb-8 space-y-3">
          <button
            onClick={() => { if (state.documentId.length >= 6) navigate('service'); }}
            disabled={state.documentId.length < 6}
            className="kiosk-btn-primary"
            style={{ backgroundColor: state.documentId.length >= 6 ? primaryColor : '#9CA3AF' }}
          >
            <span className="text-3xl">✅</span>
            Confirmar DNI
          </button>
          <div className="flex justify-center">
            <button onClick={() => navigate('identify')} className="kiosk-btn-back">
              ← Volver
            </button>
          </div>
        </div>
      </div>
    );
  }

  // identify screen — choose method
  return (
    <div className="h-full flex flex-col animate-fade-in">
      <ProgressBar step={0} total={totalSteps + 1} />
      <div className="flex-1 flex flex-col items-center justify-center px-8 space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-kiosk-xl font-bold text-gray-900">{t('identifyTitle')}</h1>
          <p className="text-kiosk-sm text-gray-500">{t('identifySubtitle') || ' '}</p>
        </div>

        <div className="w-full max-w-md grid grid-cols-1 gap-4">
          <button
            onClick={() => { dispatch({ type: 'SET_DOCUMENT', documentId: '' }); navigate('identify-dni'); }}
            className="kiosk-option-card flex-row h-auto py-6"
          >
            <span className="text-5xl">🪪</span>
            <span className="text-kiosk-lg font-bold text-left">{t('identifyDni')}</span>
          </button>

          <button
            onClick={() => { dispatch({ type: 'SET_DOCUMENT', documentId: '' }); navigate('service'); }}
            className="kiosk-option-card flex-row h-auto py-6 opacity-80"
          >
            <span className="text-5xl">👤</span>
            <span className="text-kiosk-lg font-bold text-left">{t('identifyAnonymous')}</span>
          </button>
        </div>
      </div>

      <div className="px-8 pb-8 flex justify-center">
        <button onClick={reset} className="kiosk-btn-back">← Volver al inicio</button>
      </div>
    </div>
  );
}

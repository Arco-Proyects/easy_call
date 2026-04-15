import { useKiosk } from '../context/KioskContext';
import ProgressBar from '../components/ProgressBar';

export default function ConditionScreen() {
  const { state, dispatch, navigate, t } = useKiosk();
  const primaryColor = state.config?.tenant?.primaryColor || '#2563EB';

  function toggleCondition(id) {
    dispatch({ type: 'TOGGLE_CONDITION', conditionId: id });
  }

  function continueWithNone() {
    dispatch({ type: 'SET_CONDITIONS', conditions: [] });
    navigate('confirm');
  }

  function continueWithSelected() {
    navigate('confirm');
  }

  return (
    <div className="h-full flex flex-col animate-fade-in">
      <ProgressBar step={2} total={4} />

      <div className="flex-1 flex flex-col px-8 pt-4 pb-6 overflow-auto">
        <div className="text-center mb-8">
          <h1 className="text-kiosk-xl font-bold text-gray-900">{t('conditionTitle')}</h1>
          <p className="text-kiosk-sm text-gray-500 mt-2">{t('conditionSubtitle')}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          {state.conditions.map((cond) => {
            const isSelected = state.selectedConditions.includes(cond.id);
            return (
              <button
                key={cond.id}
                onClick={() => toggleCondition(cond.id)}
                className={`kiosk-option-card animate-slide-up ${isSelected ? 'selected' : ''}`}
              >
                <span className="text-5xl">{cond.icon}</span>
                <span className="text-kiosk-base font-bold leading-tight">{cond.name}</span>
                {isSelected && <span className="text-kiosk-sm" style={{ color: primaryColor }}>✓ Seleccionado</span>}
              </button>
            );
          })}

          {/* "None" option */}
          <button
            onClick={continueWithNone}
            className={`kiosk-option-card animate-slide-up col-span-${state.conditions.length % 2 === 0 ? '2' : '1'}`}
            style={{ gridColumn: state.conditions.length % 2 === 0 ? '1 / -1' : '' }}
          >
            <span className="text-5xl">🙅</span>
            <span className="text-kiosk-base font-bold leading-tight">{t('conditionNone')}</span>
          </button>
        </div>
      </div>

      <div className="px-8 pb-6 space-y-3">
        {state.selectedConditions.length > 0 && (
          <button
            onClick={continueWithSelected}
            className="kiosk-btn-primary"
            style={{ backgroundColor: primaryColor }}
          >
            <span className="text-3xl">➡️</span>
            Continuar ({state.selectedConditions.length} seleccionada{state.selectedConditions.length !== 1 ? 's' : ''})
          </button>
        )}
        <div className="flex justify-center">
          <button onClick={() => navigate('service')} className="kiosk-btn-back">← Volver</button>
        </div>
      </div>
    </div>
  );
}

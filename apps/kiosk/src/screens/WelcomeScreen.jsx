import { useKiosk } from '../context/KioskContext';

export default function WelcomeScreen() {
  const { state, dispatch, navigate, t } = useKiosk();
  const { config } = state;
  const tenant = config?.tenant;
  const kiosk = config?.kiosk;
  const primaryColor = tenant?.primaryColor || '#2563EB';
  const secondaryColor = tenant?.secondaryColor || '#10B981';
  const languages = kiosk?.languages || ['es'];
  const hasMultiLang = languages.length > 1;

  function start() {
    if (kiosk?.allowAnonymous !== false) {
      navigate('identify');
    } else {
      navigate('identify-dni');
    }
  }

  if (!config) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-kiosk-base text-gray-500">Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="h-full flex flex-col items-center justify-between py-12 px-8 animate-fade-in"
      style={{ background: `linear-gradient(135deg, ${primaryColor}15 0%, ${secondaryColor}15 100%)` }}
      onClick={start}
    >
      {/* Language selector — top right */}
      {hasMultiLang && (
        <div className="absolute top-6 right-6 flex gap-2" onClick={(e) => e.stopPropagation()}>
          {languages.map((lang) => (
            <button
              key={lang}
              onClick={() => dispatch({ type: 'SET_LANGUAGE', language: lang })}
              className="px-4 py-2 rounded-xl border-2 text-kiosk-sm font-semibold transition-all active:scale-95"
              style={{
                borderColor: state.language === lang ? primaryColor : '#E5E7EB',
                backgroundColor: state.language === lang ? primaryColor : 'white',
                color: state.language === lang ? 'white' : '#374151',
              }}
            >
              {{ es: '🇵🇾 ES', en: '🇺🇸 EN', pt: '🇧🇷 PT' }[lang] || lang.toUpperCase()}
            </button>
          ))}
        </div>
      )}

      {/* Logo & name */}
      <div className="text-center space-y-6 flex-1 flex flex-col items-center justify-center">
        {tenant?.logoUrl ? (
          <img src={tenant.logoUrl} alt={tenant.name} className="h-24 object-contain" />
        ) : (
          <div className="w-28 h-28 rounded-3xl flex items-center justify-center text-6xl shadow-lg" style={{ backgroundColor: primaryColor }}>
            ⚡
          </div>
        )}

        <div className="space-y-3">
          <h1 className="text-kiosk-2xl font-extrabold text-gray-900 leading-tight">
            {t('welcomeTitle')}
          </h1>
          <p className="text-kiosk-base text-gray-500">
            {t('welcomeSubtitle')}
          </p>
        </div>
      </div>

      {/* Main CTA */}
      <div className="w-full max-w-md space-y-4">
        <button
          onClick={start}
          className="kiosk-btn-primary animate-bounce-in"
          style={{ backgroundColor: primaryColor }}
        >
          <span className="text-3xl">👉</span>
          {t('welcomeButton')}
        </button>

        <p className="text-center text-kiosk-sm text-gray-400">
          Tocá en cualquier parte de la pantalla para comenzar
        </p>
      </div>
    </div>
  );
}

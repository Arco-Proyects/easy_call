import { KioskProvider, useKiosk } from './context/KioskContext';
import WelcomeScreen from './screens/WelcomeScreen';
import IdentifyScreen from './screens/IdentifyScreen';
import ServiceScreen from './screens/ServiceScreen';
import ConditionScreen from './screens/ConditionScreen';
import ConfirmScreen from './screens/ConfirmScreen';
import SuccessScreen from './screens/SuccessScreen';
import ErrorScreen from './screens/ErrorScreen';

function KioskApp() {
  const { state, resetIdle } = useKiosk();
  const { screen, config } = state;
  const kiosk = config?.kiosk;
  const tenant = config?.tenant;

  const primaryColor = tenant?.primaryColor || '#2563EB';

  const classes = [
    kiosk?.accessibilityMode ? 'high-contrast' : '',
    kiosk?.largeFontEnabled ? 'large-font' : '',
  ].filter(Boolean).join(' ');

  const renderScreen = () => {
    switch (screen) {
      case 'welcome': return <WelcomeScreen />;
      case 'identify':
      case 'identify-dni': return <IdentifyScreen />;
      case 'service': return <ServiceScreen />;
      case 'condition': return <ConditionScreen />;
      case 'confirm': return <ConfirmScreen />;
      case 'success': return <SuccessScreen />;
      case 'error': return <ErrorScreen />;
      default: return <WelcomeScreen />;
    }
  };

  return (
    <div
      className={`h-screen w-screen flex flex-col overflow-hidden ${classes}`}
      style={{ '--primary': primaryColor }}
      onTouchStart={resetIdle}
      onMouseMove={resetIdle}
    >
      {/* Brand strip at top */}
      {screen !== 'welcome' && config && (
        <div
          className="flex items-center justify-between px-6 py-3 text-white"
          style={{ backgroundColor: primaryColor }}
        >
          <div className="flex items-center gap-2">
            {tenant?.logoUrl ? (
              <img src={tenant.logoUrl} alt={tenant.name} className="h-8 object-contain" />
            ) : (
              <span className="text-xl">⚡</span>
            )}
            <span className="font-bold text-kiosk-sm">{config?.branchName}</span>
          </div>
          <span className="text-white/60 text-kiosk-sm">{new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      )}

      <div className="flex-1 overflow-hidden">
        {renderScreen()}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <KioskProvider>
      <KioskApp />
    </KioskProvider>
  );
}

import { useState, useEffect } from 'react';
import api from '../../lib/api';
import { Save, RefreshCw } from 'lucide-react';

const BRANCH_ID = 'branch-central';

const DEFAULT_TEXTS_ES = {
  welcomeTitle: '¡Bienvenidos!',
  welcomeSubtitle: 'Tocá la pantalla para comenzar',
  welcomeButton: 'Comenzar',
  identifyTitle: '¿Cómo querés identificarte?',
  identifyDni: 'Ingresar mi DNI',
  identifyAnonymous: 'Continuar sin identificarme',
  identifyDniTitle: 'Ingresá tu número de DNI',
  serviceTitle: '¿Qué necesitás hoy?',
  serviceSubtitle: 'Elegí el servicio que buscás',
  conditionTitle: '¿Tenés alguna condición especial?',
  conditionSubtitle: 'Esto nos ayuda a atenderte mejor',
  conditionNone: 'No, ninguna',
  confirmTitle: 'Revisá tu turno',
  confirmSubtitle: '¿Todo está bien?',
  confirmButton: 'Confirmar turno',
  successTitle: '¡Listo!',
  successSubtitle: 'Te llamaremos cuando sea tu turno',
  successBack: 'Volver al inicio',
};

export default function KioskConfigPage() {
  const [config, setConfig] = useState(null);
  const [conditions, setConditions] = useState([]);
  const [branchConditions, setBranchConditions] = useState([]);
  const [texts, setTexts] = useState({ es: DEFAULT_TEXTS_ES });
  const [settings, setSettings] = useState({ allowAnonymous: true, showSpecialConditions: true, autoResetSeconds: 60, accessibilityMode: false, largeFontEnabled: false });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [lang, setLang] = useState('es');

  useEffect(() => {
    Promise.all([
      api.get(`/branches/${BRANCH_ID}/kiosk-config`),
      api.get('/special-conditions'),
      api.get(`/branches/${BRANCH_ID}/special-conditions`),
    ]).then(([cfgR, conR, bcR]) => {
      if (cfgR.data) {
        const cfg = cfgR.data;
        setConfig(cfg);
        setTexts(cfg.texts || { es: DEFAULT_TEXTS_ES });
        setSettings({ allowAnonymous: cfg.allowAnonymous, showSpecialConditions: cfg.showSpecialConditions, autoResetSeconds: cfg.autoResetSeconds, accessibilityMode: cfg.accessibilityMode, largeFontEnabled: cfg.largeFontEnabled });
      }
      setConditions(conR.data);
      setBranchConditions(bcR.data.map((bc) => ({ ...bc })));
    });
  }, []);

  async function save() {
    setSaving(true);
    await api.put(`/branches/${BRANCH_ID}/kiosk-config`, { ...settings, texts });
    const enabledConditions = conditions.map((c) => ({
      specialConditionId: c.id,
      isEnabled: branchConditions.find((bc) => bc.specialConditionId === c.id)?.isEnabled ?? false,
    }));
    await api.put(`/branches/${BRANCH_ID}/special-conditions`, { conditions: enabledConditions });
    setSaving(false); setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  const updateText = (key, val) => setTexts((t) => ({ ...t, [lang]: { ...(t[lang] || {}), [key]: val } }));
  const currentTexts = texts[lang] || {};

  const textFields = [
    ['Título pantalla bienvenida', 'welcomeTitle'],
    ['Subtítulo bienvenida', 'welcomeSubtitle'],
    ['Botón comenzar', 'welcomeButton'],
    ['Título identificación', 'identifyTitle'],
    ['Opción DNI', 'identifyDni'],
    ['Opción anónimo', 'identifyAnonymous'],
    ['Título ingreso DNI', 'identifyDniTitle'],
    ['Título selección servicio', 'serviceTitle'],
    ['Subtítulo servicio', 'serviceSubtitle'],
    ['Título condición especial', 'conditionTitle'],
    ['Subtítulo condición', 'conditionSubtitle'],
    ['Opción ninguna condición', 'conditionNone'],
    ['Título confirmación', 'confirmTitle'],
    ['Subtítulo confirmación', 'confirmSubtitle'],
    ['Botón confirmar', 'confirmButton'],
    ['Título éxito', 'successTitle'],
    ['Subtítulo éxito', 'successSubtitle'],
    ['Botón volver', 'successBack'],
  ];

  if (!config) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>;

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Configuración del kiosco</h1>
        <button onClick={save} disabled={saving} className="btn-primary">
          {saving ? <><RefreshCw size={15} className="animate-spin" />Guardando...</> : <><Save size={15} />{saved ? '¡Guardado!' : 'Guardar cambios'}</>}
        </button>
      </div>

      {/* Settings */}
      <div className="card space-y-4">
        <h2 className="font-semibold text-gray-900">Configuración general</h2>
        <div className="grid grid-cols-2 gap-4">
          <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={settings.allowAnonymous} onChange={(e) => setSettings({ ...settings, allowAnonymous: e.target.checked })} /><span>Permitir acceso anónimo (sin DNI)</span></label>
          <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={settings.showSpecialConditions} onChange={(e) => setSettings({ ...settings, showSpecialConditions: e.target.checked })} /><span>Mostrar condiciones especiales</span></label>
          <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={settings.accessibilityMode} onChange={(e) => setSettings({ ...settings, accessibilityMode: e.target.checked })} /><span>Modo accesibilidad (alto contraste)</span></label>
          <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={settings.largeFontEnabled} onChange={(e) => setSettings({ ...settings, largeFontEnabled: e.target.checked })} /><span>Tipografía extra grande</span></label>
        </div>
        <div className="flex items-center gap-3">
          <label className="label mb-0">Reseteo automático (segundos)</label>
          <input type="number" className="input w-24" min={10} value={settings.autoResetSeconds} onChange={(e) => setSettings({ ...settings, autoResetSeconds: +e.target.value })} />
        </div>
      </div>

      {/* Conditions */}
      <div className="card space-y-3">
        <h2 className="font-semibold text-gray-900">Condiciones especiales habilitadas</h2>
        <div className="grid grid-cols-2 gap-2">
          {conditions.map((c) => {
            const bc = branchConditions.find((b) => b.specialConditionId === c.id);
            const isEnabled = bc?.isEnabled ?? false;
            return (
              <label key={c.id} className="flex items-center gap-3 text-sm p-2 rounded-lg hover:bg-gray-50 cursor-pointer">
                <input type="checkbox" checked={isEnabled} onChange={(e) => {
                  setBranchConditions((prev) => {
                    const existing = prev.find((b) => b.specialConditionId === c.id);
                    if (existing) return prev.map((b) => b.specialConditionId === c.id ? { ...b, isEnabled: e.target.checked } : b);
                    return [...prev, { specialConditionId: c.id, isEnabled: e.target.checked }];
                  });
                }} />
                <span>{c.icon} {c.name}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Texts */}
      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Textos de pantalla</h2>
          <select className="input w-24 py-1" value={lang} onChange={(e) => setLang(e.target.value)}>
            <option value="es">🇦🇷 ES</option>
            <option value="en">🇺🇸 EN</option>
          </select>
        </div>
        <div className="grid gap-3">
          {textFields.map(([label, key]) => (
            <div key={key} className="grid grid-cols-3 gap-3 items-center">
              <label className="text-sm text-gray-600 font-medium">{label}</label>
              <input className="input col-span-2" value={currentTexts[key] || ''} onChange={(e) => updateText(key, e.target.value)} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

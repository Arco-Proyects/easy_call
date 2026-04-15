import { useState, useEffect } from 'react';
import api from '../../lib/api';
import Modal from '../../components/ui/Modal';
import { useAuth } from '../../contexts/AuthContext';
import { Plus, Pencil, Trash2, GripVertical } from 'lucide-react';

const ATTRIBUTES = [
  { value: 'special_condition', label: 'Tiene condición especial' },
  { value: 'special_condition_type', label: 'Tipo de condición especial' },
  { value: 'client_age', label: 'Edad del cliente' },
];
const OPERATORS = {
  special_condition: [{ value: 'is_any', label: 'es cualquiera' }, { value: 'equals', label: 'es exactamente' }],
  special_condition_type: [{ value: 'equals', label: 'es' }],
  client_age: [{ value: 'greater_than', label: 'mayor que' }, { value: 'less_than', label: 'menor que' }, { value: 'equals', label: 'igual a' }],
};

const emptyLevel = { name: '', weight: 1, color: '#3B82F6', isDefault: false };
const emptyRule = { attribute: 'special_condition', operator: 'is_any', value: 'any', priorityLevelId: '', sortOrder: 0, isActive: true };

export default function PriorityPage() {
  const { user } = useAuth();
  const [levels, setLevels] = useState([]);
  const [rules, setRules] = useState([]);
  const [conditions, setConditions] = useState([]);
  const [levelModal, setLevelModal] = useState(false);
  const [ruleModal, setRuleModal] = useState(false);
  const [levelForm, setLevelForm] = useState(emptyLevel);
  const [ruleForm, setRuleForm] = useState(emptyRule);
  const [editLevelId, setEditLevelId] = useState(null);
  const [editRuleId, setEditRuleId] = useState(null);

  const tenantQ = user.role === 'SUPERADMIN' ? `?tenantId=${user.tenantId || ''}` : '';

  const load = async () => {
    const [lr, rr, cr] = await Promise.all([
      api.get(`/priority-levels${tenantQ}`),
      api.get(`/priority-rules${tenantQ}`),
      api.get('/special-conditions'),
    ]);
    setLevels(lr.data);
    setRules(rr.data);
    setConditions(cr.data);
  };
  useEffect(() => { load(); }, []);

  async function saveLevel() {
    if (editLevelId) await api.put(`/priority-levels/${editLevelId}`, levelForm);
    else await api.post('/priority-levels', levelForm);
    setLevelModal(false); setEditLevelId(null); load();
  }

  async function saveRule() {
    if (editRuleId) await api.put(`/priority-rules/${editRuleId}`, ruleForm);
    else await api.post('/priority-rules', ruleForm);
    setRuleModal(false); setEditRuleId(null); load();
  }

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-gray-900">Configuración de prioridades</h1>

      {/* Priority Levels */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-gray-900">Niveles de prioridad</h2>
          <button onClick={() => { setLevelForm(emptyLevel); setEditLevelId(null); setLevelModal(true); }} className="btn-primary btn-sm">
            <Plus size={14} />Nuevo nivel
          </button>
        </div>
        <div className="flex flex-wrap gap-3">
          {levels.map((l) => (
            <div key={l.id} className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl px-4 py-3 shadow-sm">
              <span className="w-4 h-4 rounded-full" style={{ backgroundColor: l.color }} />
              <div>
                <p className="font-semibold text-gray-900 text-sm">{l.name}</p>
                <p className="text-xs text-gray-400">Peso: {l.weight} {l.isDefault && '· Por defecto'}</p>
              </div>
              <button onClick={() => { setLevelForm({ name: l.name, weight: l.weight, color: l.color, isDefault: l.isDefault }); setEditLevelId(l.id); setLevelModal(true); }} className="text-gray-400 hover:text-blue-600"><Pencil size={14} /></button>
              <button onClick={async () => { if (!confirm('¿Eliminar?')) return; await api.delete(`/priority-levels/${l.id}`); load(); }} className="text-gray-400 hover:text-red-500"><Trash2 size={14} /></button>
            </div>
          ))}
        </div>
      </div>

      {/* Priority Rules */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Reglas de prioridad</h2>
            <p className="text-sm text-gray-500">Las reglas se evalúan en orden. La primera que coincide se aplica.</p>
          </div>
          <button onClick={() => { setRuleForm({ ...emptyRule, priorityLevelId: levels[0]?.id || '' }); setEditRuleId(null); setRuleModal(true); }} className="btn-primary btn-sm">
            <Plus size={14} />Nueva regla
          </button>
        </div>
        <div className="card overflow-hidden p-0">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>{['#', 'Si...', 'Operador', 'Valor', 'Entonces → Prioridad', 'Activa', ''].map((h) => <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>)}</tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {rules.map((r) => {
                const attr = ATTRIBUTES.find((a) => a.value === r.attribute);
                const ops = OPERATORS[r.attribute] || [];
                const op = ops.find((o) => o.value === r.operator);
                return (
                  <tr key={r.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-400">{r.sortOrder}</td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{attr?.label || r.attribute}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{op?.label || r.operator}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{r.value}</td>
                    <td className="px-4 py-3">
                      <span className="badge text-white" style={{ backgroundColor: r.priorityLevel?.color }}>{r.priorityLevel?.name}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge ${r.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{r.isActive ? 'Sí' : 'No'}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => { setRuleForm({ attribute: r.attribute, operator: r.operator, value: r.value, priorityLevelId: r.priorityLevelId, sortOrder: r.sortOrder, isActive: r.isActive }); setEditRuleId(r.id); setRuleModal(true); }} className="btn btn-secondary btn-sm"><Pencil size={13} /></button>
                        <button onClick={async () => { if (!confirm('¿Eliminar?')) return; await api.delete(`/priority-rules/${r.id}`); load(); }} className="btn btn-danger btn-sm"><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {rules.length === 0 && <tr><td colSpan={7} className="px-4 py-8 text-center text-sm text-gray-400">No hay reglas configuradas. Sin reglas, todos los turnos reciben prioridad normal.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {/* Level Modal */}
      <Modal open={levelModal} onClose={() => setLevelModal(false)} title={editLevelId ? 'Editar nivel' : 'Nuevo nivel'} size="sm">
        <div className="space-y-4">
          <div><label className="label">Nombre</label><input className="input" value={levelForm.name} onChange={(e) => setLevelForm({ ...levelForm, name: e.target.value })} /></div>
          <div><label className="label">Peso (mayor = más prioridad)</label><input type="number" className="input" min={1} value={levelForm.weight} onChange={(e) => setLevelForm({ ...levelForm, weight: +e.target.value })} /></div>
          <div><label className="label">Color</label><input type="color" className="h-10 w-20 rounded border border-gray-300" value={levelForm.color} onChange={(e) => setLevelForm({ ...levelForm, color: e.target.value })} /></div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={levelForm.isDefault} onChange={(e) => setLevelForm({ ...levelForm, isDefault: e.target.checked })} />Nivel por defecto</label>
          <div className="flex justify-end gap-3"><button onClick={() => setLevelModal(false)} className="btn btn-secondary">Cancelar</button><button onClick={saveLevel} className="btn-primary">Guardar</button></div>
        </div>
      </Modal>

      {/* Rule Modal */}
      <Modal open={ruleModal} onClose={() => setRuleModal(false)} title={editRuleId ? 'Editar regla' : 'Nueva regla'}>
        <div className="space-y-4">
          <div>
            <label className="label">Atributo</label>
            <select className="input" value={ruleForm.attribute} onChange={(e) => setRuleForm({ ...ruleForm, attribute: e.target.value, operator: OPERATORS[e.target.value]?.[0]?.value || '', value: 'any' })}>
              {ATTRIBUTES.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Operador</label>
            <select className="input" value={ruleForm.operator} onChange={(e) => setRuleForm({ ...ruleForm, operator: e.target.value })}>
              {(OPERATORS[ruleForm.attribute] || []).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Valor</label>
            {ruleForm.attribute === 'special_condition_type' ? (
              <select className="input" value={ruleForm.value} onChange={(e) => setRuleForm({ ...ruleForm, value: e.target.value })}>
                <option value="any">Cualquiera</option>
                {conditions.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
              </select>
            ) : (
              <input className="input" value={ruleForm.value} onChange={(e) => setRuleForm({ ...ruleForm, value: e.target.value })} placeholder={ruleForm.attribute === 'client_age' ? 'ej: 70' : 'any'} />
            )}
          </div>
          <div>
            <label className="label">Asignar nivel de prioridad</label>
            <select className="input" value={ruleForm.priorityLevelId} onChange={(e) => setRuleForm({ ...ruleForm, priorityLevelId: e.target.value })}>
              <option value="">— Seleccionar —</option>
              {levels.map((l) => <option key={l.id} value={l.id}>{l.name} (peso {l.weight})</option>)}
            </select>
          </div>
          <div><label className="label">Orden de evaluación</label><input type="number" className="input w-24" min={0} value={ruleForm.sortOrder} onChange={(e) => setRuleForm({ ...ruleForm, sortOrder: +e.target.value })} /></div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={ruleForm.isActive} onChange={(e) => setRuleForm({ ...ruleForm, isActive: e.target.checked })} />Regla activa</label>
          <div className="flex justify-end gap-3"><button onClick={() => setRuleModal(false)} className="btn btn-secondary">Cancelar</button><button onClick={saveRule} className="btn-primary">Guardar</button></div>
        </div>
      </Modal>
    </div>
  );
}

import { useState, useEffect } from 'react';
import api from '../../lib/api';
import Modal from '../../components/ui/Modal';
import { Plus, Pencil, Trash2 } from 'lucide-react';

const BRANCH_ID = 'branch-central';

export default function SectorsPage() {
  const [sectors, setSectors] = useState([]);
  const [resources, setResources] = useState({});
  const [sectorModal, setSectorModal] = useState(false);
  const [resourceModal, setResourceModal] = useState(false);
  const [sectorForm, setSectorForm] = useState({ name: '' });
  const [resourceForm, setResourceForm] = useState({ name: '', sectorId: '' });
  const [editId, setEditId] = useState(null);

  const load = async () => {
    const r = await api.get(`/sectors?branchId=${BRANCH_ID}`);
    setSectors(r.data);
    const resMap = {};
    for (const s of r.data) resMap[s.id] = s.resources || [];
    setResources(resMap);
  };
  useEffect(() => { load(); }, []);

  async function saveSector() {
    if (editId) await api.put(`/sectors/${editId}`, sectorForm);
    else await api.post('/sectors', { ...sectorForm, branchId: BRANCH_ID });
    setSectorModal(false); setEditId(null); load();
  }

  async function saveResource() {
    if (editId) await api.put(`/resources/${editId}`, resourceForm);
    else await api.post('/resources', resourceForm);
    setResourceModal(false); setEditId(null); load();
  }

  async function delSector(id) { if (!confirm('¿Eliminar sector?')) return; await api.delete(`/sectors/${id}`); load(); }
  async function delResource(id) { if (!confirm('¿Eliminar recurso?')) return; await api.delete(`/resources/${id}`); load(); }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Sectores y recursos</h1>
        <button onClick={() => { setSectorForm({ name: '' }); setEditId(null); setSectorModal(true); }} className="btn-primary">
          <Plus size={16} />Nuevo sector
        </button>
      </div>

      <div className="space-y-4">
        {sectors.map((sector) => (
          <div key={sector.id} className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900">{sector.name}</h2>
              <div className="flex gap-2">
                <button onClick={() => { setResourceForm({ name: '', sectorId: sector.id }); setEditId(null); setResourceModal(true); }} className="btn btn-secondary btn-sm">
                  <Plus size={13} />Recurso
                </button>
                <button onClick={() => { setSectorForm({ name: sector.name }); setEditId(sector.id); setSectorModal(true); }} className="btn btn-secondary btn-sm"><Pencil size={13} /></button>
                <button onClick={() => delSector(sector.id)} className="btn btn-danger btn-sm"><Trash2 size={13} /></button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {(resources[sector.id] || []).map((r) => (
                <div key={r.id} className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm">
                  <span className={`w-2 h-2 rounded-full ${r.isActive ? 'bg-green-500' : 'bg-gray-400'}`} />
                  <span>{r.name}</span>
                  <button onClick={() => { setResourceForm({ name: r.name, sectorId: r.sectorId }); setEditId(r.id); setResourceModal(true); }} className="text-gray-400 hover:text-gray-600"><Pencil size={11} /></button>
                  <button onClick={() => delResource(r.id)} className="text-red-400 hover:text-red-600"><Trash2 size={11} /></button>
                </div>
              ))}
              {(resources[sector.id] || []).length === 0 && <p className="text-sm text-gray-400">Sin recursos</p>}
            </div>
          </div>
        ))}
      </div>

      <Modal open={sectorModal} onClose={() => setSectorModal(false)} title={editId ? 'Editar sector' : 'Nuevo sector'} size="sm">
        <div className="space-y-4">
          <div><label className="label">Nombre</label><input className="input" value={sectorForm.name} onChange={(e) => setSectorForm({ name: e.target.value })} /></div>
          <div className="flex justify-end gap-3"><button onClick={() => setSectorModal(false)} className="btn btn-secondary">Cancelar</button><button onClick={saveSector} className="btn-primary">Guardar</button></div>
        </div>
      </Modal>

      <Modal open={resourceModal} onClose={() => setResourceModal(false)} title={editId ? 'Editar recurso' : 'Nuevo recurso'} size="sm">
        <div className="space-y-4">
          <div><label className="label">Nombre</label><input className="input" value={resourceForm.name} onChange={(e) => setResourceForm({ ...resourceForm, name: e.target.value })} /></div>
          <div className="flex justify-end gap-3"><button onClick={() => setResourceModal(false)} className="btn btn-secondary">Cancelar</button><button onClick={saveResource} className="btn-primary">Guardar</button></div>
        </div>
      </Modal>
    </div>
  );
}

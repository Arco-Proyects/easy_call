import { useState, useEffect, useCallback } from 'react';
import api from '../lib/api';
import socket, { joinBranch } from '../lib/socket';
import { ChevronRight, CheckCheck, XCircle, AlertCircle, RefreshCw, UserCheck, Volume2 } from 'lucide-react';

const BRANCH_ID = 'branch-central';

const STATUS_COLOR = {
  WAITING: 'bg-amber-100 text-amber-800',
  CALLED: 'bg-blue-100 text-blue-800',
  ATTENDING: 'bg-green-100 text-green-800',
  DONE: 'bg-gray-100 text-gray-500',
  CANCELLED: 'bg-red-100 text-red-700',
  NO_SHOW: 'bg-orange-100 text-orange-700',
};

export default function QueueManager() {
  const [queues, setQueues] = useState([]);
  const [resources, setResources] = useState([]);
  const [waiting, setWaiting] = useState([]);
  const [currentTicket, setCurrentTicket] = useState(null); // CALLED or ATTENDING
  const [selectedQueue, setSelectedQueue] = useState('');
  const [selectedResource, setSelectedResource] = useState('');
  const [calling, setCalling] = useState(false);

  const loadQueues = useCallback(async () => {
    const [svcR, resR] = await Promise.all([
      api.get(`/services?branchId=${BRANCH_ID}`),
      api.get('/resources'),
    ]);
    setQueues(svcR.data.filter((s) => s.queue));
    setResources(resR.data.filter((r) => r.isActive));
    if (!selectedQueue && svcR.data[0]?.queue) setSelectedQueue(svcR.data[0].queue.id);
  }, [selectedQueue]);

  const loadTickets = useCallback(async () => {
    if (!selectedQueue) return;
    const [waitR, activeR] = await Promise.all([
      api.get(`/tickets?queueId=${selectedQueue}&status=WAITING`),
      api.get(`/tickets?queueId=${selectedQueue}&status=CALLED`),
    ]);
    setWaiting(waitR.data);
    // Si hay un turno llamado activo, mostrarlo como "actual"
    if (activeR.data.length > 0) {
      setCurrentTicket(activeR.data[0]);
    } else {
      // Verificar si hay uno en ATTENDING
      const attendingR = await api.get(`/tickets?queueId=${selectedQueue}&status=ATTENDING`);
      setCurrentTicket(attendingR.data[0] || null);
    }
  }, [selectedQueue]);

  useEffect(() => { loadQueues(); }, []);
  useEffect(() => { loadTickets(); }, [selectedQueue]);

  useEffect(() => {
    joinBranch(BRANCH_ID);
    socket.on('queue:update', loadTickets);
    socket.on('ticket:new', loadTickets);
    socket.on('ticket:called', (payload) => {
      setCurrentTicket(payload.ticket);
      loadTickets();
    });
    return () => {
      socket.off('queue:update', loadTickets);
      socket.off('ticket:new', loadTickets);
      socket.off('ticket:called');
    };
  }, [loadTickets]);

  async function callNext() {
    if (!selectedQueue || !selectedResource) return alert('Seleccioná una cola y un recurso');
    setCalling(true);
    try {
      const r = await api.post('/tickets/call-next', { queueId: selectedQueue, resourceId: selectedResource });
      setCurrentTicket(r.data);
      loadTickets();
    } catch (e) {
      alert(e.response?.data?.error || 'No hay turnos en espera');
    } finally {
      setCalling(false);
    }
  }

  async function recall(ticketId) {
    if (!selectedResource) return alert('Seleccioná un recurso primero');
    await api.post(`/tickets/${ticketId}/recall`, { resourceId: selectedResource });
  }

  async function changeStatus(ticketId, status) {
    await api.put(`/tickets/${ticketId}/status`, { status });
    if (['DONE', 'CANCELLED', 'NO_SHOW'].includes(status)) setCurrentTicket(null);
    else setCurrentTicket((prev) => prev ? { ...prev, status } : null);
    loadTickets();
  }

  const currentService = queues.find((s) => s.queue?.id === selectedQueue);
  const resource = resources.find((r) => r.id === selectedResource);

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-gray-900">Gestión de colas</h1>

      {/* Selector de cola y recurso */}
      <div className="card flex flex-wrap items-end gap-4">
        <div>
          <label className="label">Servicio / Cola</label>
          <select className="input" value={selectedQueue} onChange={(e) => { setSelectedQueue(e.target.value); setCurrentTicket(null); }}>
            {queues.map((s) => (
              <option key={s.queue.id} value={s.queue.id}>{s.icon} {s.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Tu recurso (Box / Ventanilla)</label>
          <select className="input" value={selectedResource} onChange={(e) => setSelectedResource(e.target.value)}>
            <option value="">— Seleccionar —</option>
            {resources.map((r) => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
        </div>
        <button onClick={loadTickets} className="btn btn-secondary py-2.5"><RefreshCw size={15} /></button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* ── Turno actual ──────────────────────────────────── */}
        <div className="card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Turno actual</h2>
            {resource && <span className="badge bg-blue-100 text-blue-700">{resource.name}</span>}
          </div>

          {currentTicket ? (
            <div className="space-y-4">
              {/* Número grande */}
              <div className="flex items-center gap-5 p-4 rounded-xl bg-gray-50 border border-gray-200">
                <div
                  className="w-24 h-20 rounded-2xl flex items-center justify-center text-3xl font-black text-white flex-shrink-0"
                  style={{ backgroundColor: currentTicket.priorityLevel?.color || '#2563EB' }}
                >
                  {currentTicket.code}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className={`badge ${STATUS_COLOR[currentTicket.status]}`}>
                      {{ CALLED: '📢 Llamado', ATTENDING: '👨‍⚕️ Atendiendo' }[currentTicket.status] || currentTicket.status}
                    </span>
                    <span className="badge text-white text-xs" style={{ backgroundColor: currentTicket.priorityLevel?.color }}>
                      {currentTicket.priorityLevel?.name}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500">
                    {currentTicket.client?.documentId ? `DNI: ${currentTicket.client.documentId}` : 'Anónimo'}
                  </p>
                  {currentTicket.specialConditions?.length > 0 && (
                    <div className="flex gap-1 mt-1 flex-wrap">
                      {currentTicket.specialConditions.map((sc) => (
                        <span key={sc.id} className="badge bg-purple-100 text-purple-700 text-xs">
                          {sc.specialCondition.icon} {sc.specialCondition.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Acciones */}
              <div className="grid grid-cols-2 gap-2">
                {currentTicket.status === 'CALLED' && (
                  <button
                    onClick={() => changeStatus(currentTicket.id, 'ATTENDING')}
                    className="btn bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500 justify-center py-2.5 col-span-2"
                  >
                    <UserCheck size={16} />
                    Marcar como atendiendo
                  </button>
                )}
                <button
                  onClick={() => changeStatus(currentTicket.id, 'DONE')}
                  className="btn bg-green-600 text-white hover:bg-green-700 focus:ring-green-500 justify-center py-2.5"
                >
                  <CheckCheck size={16} />
                  Atendido ✓
                </button>
                <button
                  onClick={() => changeStatus(currentTicket.id, 'NO_SHOW')}
                  className="btn bg-orange-500 text-white hover:bg-orange-600 focus:ring-orange-400 justify-center py-2.5"
                >
                  <AlertCircle size={16} />
                  Ausente
                </button>
                <button
                  onClick={() => recall(currentTicket.id)}
                  className="btn bg-indigo-500 text-white hover:bg-indigo-600 justify-center py-2.5 col-span-2"
                >
                  <Volume2 size={16} />
                  Volver a llamar
                </button>
                <button
                  onClick={() => changeStatus(currentTicket.id, 'CANCELLED')}
                  className="btn btn-danger justify-center py-2.5 col-span-2"
                >
                  <XCircle size={16} />
                  Cancelar turno
                </button>
              </div>
            </div>
          ) : (
            <div className="py-10 text-center text-gray-300 space-y-2">
              <p className="text-4xl">🪑</p>
              <p className="text-sm">Libre — podés llamar el siguiente</p>
            </div>
          )}

          {/* Botón llamar siguiente */}
          <button
            onClick={callNext}
            disabled={calling || !selectedResource}
            className="btn-primary w-full justify-center py-3 mt-2"
          >
            <ChevronRight size={18} />
            {calling ? 'Llamando...' : `Llamar siguiente ${waiting.length > 0 ? `(${waiting.length} en espera)` : ''}`}
          </button>
          {!selectedResource && (
            <p className="text-xs text-amber-600 text-center -mt-2">Seleccioná un recurso primero</p>
          )}
        </div>

        {/* ── Cola en espera ─────────────────────────────── */}
        <div className="card space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-xl">{currentService?.icon}</span>
            <h2 className="font-semibold text-gray-900">{currentService?.name || 'Cola'}</h2>
            <span className="badge bg-amber-100 text-amber-800">{waiting.length} en espera</span>
          </div>

          <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
            {waiting.map((ticket, idx) => (
              <div key={ticket.id} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-100">
                <span className="text-gray-300 text-sm w-5 text-right shrink-0">{idx + 1}</span>
                <div
                  className="w-14 h-10 rounded-xl flex items-center justify-center font-bold text-white text-sm shrink-0"
                  style={{ backgroundColor: ticket.priorityLevel?.color || '#6B7280' }}
                >
                  {ticket.code}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex gap-1 flex-wrap">
                    <span className="badge text-white text-xs" style={{ backgroundColor: ticket.priorityLevel?.color }}>
                      {ticket.priorityLevel?.name}
                    </span>
                    {ticket.specialConditions?.map((sc) => (
                      <span key={sc.id} className="badge bg-purple-100 text-purple-700 text-xs">
                        {sc.specialCondition.icon}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {new Date(ticket.createdAt).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}
                    {ticket.client?.documentId ? ` · DNI ${ticket.client.documentId}` : ''}
                  </p>
                </div>
              </div>
            ))}
            {waiting.length === 0 && (
              <div className="py-12 text-center text-gray-300">
                <p className="text-3xl mb-2">✅</p>
                <p className="text-sm">Sin turnos en espera</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import api from './lib/api';
import socket, { connectDisplay } from './lib/socket';
import { speak, buildCallText } from './lib/speech';

const BRANCH_ID_DEFAULT = 'branch-central';
const MAX_HISTORY = 5;

function playCallSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [880, 1100].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.25, ctx.currentTime + i * 0.18);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.18 + 0.3);
      osc.start(ctx.currentTime + i * 0.18);
      osc.stop(ctx.currentTime + i * 0.18 + 0.3);
    });
  } catch (_) {}
}

export default function App() {
  const params = new URLSearchParams(window.location.search);
  const branchId = params.get('branchId') || BRANCH_ID_DEFAULT;
  const sectorId = params.get('sectorId') || null;

  const [current, setCurrent] = useState(null);
  const [history, setHistory] = useState([]);
  const [branchName, setBranchName] = useState('');
  const [primaryColor, setPrimaryColor] = useState('#1E40AF');
  const [time, setTime] = useState(new Date());
  const [isNew, setIsNew] = useState(false);
  const [connected, setConnected] = useState(false);

  // Clock
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Load config + recent calls
  useEffect(() => {
    api.get(`/kiosk/config?branchId=${branchId}`)
      .then((r) => {
        setBranchName(r.data.branchName);
        if (r.data.tenant?.primaryColor) setPrimaryColor(r.data.tenant.primaryColor);
      }).catch(() => {});

    api.get(`/kiosk/display?branchId=${branchId}`)
      .then((r) => {
        if (r.data.length > 0) {
          setCurrent(r.data[0]);
          setHistory(r.data);
        }
      }).catch(() => {});
  }, [branchId]);

  // WebSocket
  useEffect(() => {
    connectDisplay(branchId, sectorId);

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    socket.on('ticket:called', (payload) => {
      const { ticket, resource } = payload;
      const entry = { ticket, resource, calledAt: new Date() };

      playCallSound();
      setIsNew(true);
      setTimeout(() => setIsNew(false), 2500);
      setCurrent(entry);
      setHistory((prev) => [entry, ...prev].slice(0, MAX_HISTORY));

      // Voz — repite 2 veces con pausa
      const text = buildCallText(ticket?.code, resource?.name);
      speak(text);
      setTimeout(() => speak(text), 4000);
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('ticket:called');
    };
  }, [branchId, sectorId]);

  const isPreferential = (current?.ticket?.priorityLevel?.weight ?? 1) > 1;
  const priorityColor = current?.ticket?.priorityLevel?.color || primaryColor;

  return (
    <div className="h-screen w-screen flex flex-col bg-gray-50 overflow-hidden">

      {/* ── Header ─────────────────────────────────────────────── */}
      <header
        className="flex items-center justify-between px-10 py-4 shadow-sm"
        style={{ backgroundColor: primaryColor }}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-xl">⚡</div>
          <div>
            <p className="text-white font-bold text-xl leading-none">{branchName || 'QFLOW'}</p>
            <p className="text-white/60 text-sm">Sistema de turnos</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          {/* Conexión */}
          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${connected ? 'bg-green-300' : 'bg-red-300'} animate-pulse`} />
            <span className="text-white/70 text-sm">{connected ? 'En línea' : 'Desconectado'}</span>
          </div>
          {/* Reloj */}
          <div className="text-right">
            <p className="text-white font-bold text-3xl leading-none tabular-nums">
              {time.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}
            </p>
            <p className="text-white/60 text-sm capitalize">
              {time.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })}
            </p>
          </div>
        </div>
      </header>

      {/* ── Cuerpo ─────────────────────────────────────────────── */}
      <div className="flex-1 flex gap-0 overflow-hidden">

        {/* Turno actual ─────────────────────────────────── */}
        <div className="flex-1 flex flex-col items-center justify-center p-12 bg-white">
          {current ? (
            <div className={`flex flex-col items-center gap-8 ${isNew ? 'animate-call-in' : ''}`}>
              <p className="text-gray-400 text-lg font-semibold uppercase tracking-widest">
                Turno llamado
              </p>

              {/* Badge de prioridad */}
              {isPreferential && (
                <span
                  className="px-5 py-2 rounded-full text-white font-bold text-lg"
                  style={{ backgroundColor: priorityColor }}
                >
                  ⭐ Atención {current.ticket.priorityLevel?.name}
                </span>
              )}

              {/* Número grande */}
              <div
                className="flex flex-col items-center justify-center rounded-[2.5rem] shadow-xl px-16 py-10 border-4"
                style={{ borderColor: isPreferential ? priorityColor : primaryColor }}
              >
                <p
                  className="font-black leading-none tabular-nums"
                  style={{ fontSize: '130px', color: isPreferential ? priorityColor : primaryColor }}
                >
                  {current.ticket?.code}
                </p>
              </div>

              {/* Recurso */}
              <div className="text-center space-y-1">
                <p className="text-gray-400 text-xl">Diríjase a</p>
                <p
                  className="font-extrabold text-5xl"
                  style={{ color: primaryColor }}
                >
                  {current.resource?.name}
                </p>
                <p className="text-gray-400 text-xl">{current.ticket?.queue?.service?.name}</p>
              </div>
            </div>
          ) : (
            <div className="text-center space-y-4">
              <div
                className="w-40 h-40 rounded-[2rem] flex items-center justify-center mx-auto border-4"
                style={{ borderColor: primaryColor + '30' }}
              >
                <span className="text-7xl opacity-30">⚡</span>
              </div>
              <p className="text-gray-300 text-3xl font-medium">Esperando llamados...</p>
            </div>
          )}
        </div>

        {/* Historial ────────────────────────────────────── */}
        <div className="w-72 bg-gray-50 border-l border-gray-200 flex flex-col">
          <div className="px-6 py-4 border-b border-gray-200 bg-white">
            <p className="text-gray-500 text-sm font-semibold uppercase tracking-wider">Últimos llamados</p>
          </div>
          <div className="flex-1 overflow-hidden divide-y divide-gray-100">
            {history.slice(0, MAX_HISTORY).map((entry, i) => (
              <div
                key={`${entry.ticket?.code}-${i}`}
                className={`flex items-center gap-4 px-5 py-4 bg-white transition-all ${i === 0 ? 'animate-slide-in' : ''}`}
                style={{ opacity: 1 - i * 0.18 }}
              >
                <div
                  className="w-16 h-12 rounded-xl flex items-center justify-center font-black text-white text-base flex-shrink-0"
                  style={{ backgroundColor: i === 0 ? primaryColor : '#E5E7EB', color: i === 0 ? 'white' : '#6B7280' }}
                >
                  {entry.ticket?.code}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800 text-sm truncate">{entry.resource?.name}</p>
                  <p className="text-gray-400 text-xs truncate">{entry.ticket?.queue?.service?.name}</p>
                </div>
                {i === 0 && (
                  <span
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0 animate-pulse"
                    style={{ backgroundColor: primaryColor }}
                  />
                )}
              </div>
            ))}
            {history.length === 0 && (
              <div className="flex items-center justify-center h-40">
                <p className="text-gray-300 text-base">Sin llamados aún</p>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* ── Footer ─────────────────────────────────────────────── */}
      <footer className="px-10 py-2 border-t border-gray-200 bg-white flex items-center justify-between">
        <p className="text-gray-300 text-xs">QFLOW — Pantalla de llamado</p>
        <button
          onClick={() => speak('Turno C, número uno. Consultorio uno, por favor.')}
          className="text-gray-300 hover:text-gray-500 text-xs underline transition-colors"
        >
          🔊 Probar voz
        </button>
      </footer>

    </div>
  );
}

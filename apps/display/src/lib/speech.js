/**
 * Text-to-speech para el llamador.
 * Usa Web Speech API (SpeechSynthesis), disponible en todos los navegadores modernos.
 * Selecciona automáticamente la mejor voz en español disponible en el sistema.
 */

let selectedVoice = null;

// Carga las voces y elige la mejor en español
function loadVoice() {
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return;

  // Prioridad: es-PY > es-AR > es-ES > es-* > cualquiera
  const priorities = ['es-PY', 'es-AR', 'es-MX', 'es-ES', 'es-US', 'es'];
  for (const lang of priorities) {
    const match = voices.find((v) => v.lang.startsWith(lang));
    if (match) { selectedVoice = match; return; }
  }
  // Fallback: primera voz disponible
  selectedVoice = voices[0];
}

// Las voces pueden tardar en cargar (especialmente en Chrome)
window.speechSynthesis.onvoiceschanged = loadVoice;
loadVoice();

/**
 * Habla el texto dado con voz clara.
 * @param {string} text
 */
export function speak(text) {
  if (!window.speechSynthesis) return;

  // Cancelar cualquier locución anterior
  window.speechSynthesis.cancel();

  // Pequeña pausa para que cancel() surta efecto en Chrome
  setTimeout(() => {
    const utt = new SpeechSynthesisUtterance(text);

    if (!selectedVoice) loadVoice();
    if (selectedVoice) utt.voice = selectedVoice;

    utt.lang = selectedVoice?.lang || 'es-PY';
    utt.rate = 0.88;   // un poco más lento = más claro
    utt.pitch = 1.0;
    utt.volume = 1.0;

    window.speechSynthesis.speak(utt);
  }, 100);
}

/**
 * Construye el texto a hablar para un turno llamado.
 * Ejemplo: "Turno C catorce, diríjase al Consultorio uno"
 */
export function buildCallText(ticketCode, resourceName) {
  // Separar prefijo y número: "C-14" → "C" y "14"
  const [prefix, num] = (ticketCode || '').split('-');
  const number = num ? `, número ${num}` : '';
  return `Turno ${prefix}${number}. ${resourceName}, por favor.`;
}

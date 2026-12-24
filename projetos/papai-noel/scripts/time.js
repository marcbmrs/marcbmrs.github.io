// Relógio da experiência no horário de Brasília (UTC-3, sem horário de verão).
const BRT = -3 * 3600e3;

// Componentes de data no horário de Brasília para um instante qualquer.
export function brasilia(now = Date.now()) {
  const d = new Date(now + BRT);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate(), hour: d.getUTCHours(), minute: d.getUTCMinutes(), second: d.getUTCSeconds() };
}
// Instante (ms) de uma data/hora de Brasília.
export const atBrasilia = (year, month, day, hour = 0, minute = 0) => Date.UTC(year, month - 1, day, hour, minute) - BRT;

// Fase do Natal: 'antes' (contagem), 'missao' (24/12 a partir das 18h), 'natal' (dia 25), e de novo 'antes' a partir do dia 26.
export function christmas(now = Date.now()) {
  const t = brasilia(now);
  const midnight = atBrasilia(t.year, 12, 25);
  const takeoff = atBrasilia(t.year, 12, 24, 18);
  const end = atBrasilia(t.year, 12, 26);
  if (now >= midnight && now < end) return { phase: 'natal', year: t.year, target: midnight, remaining: 0, progress: 1 };
  if (now >= takeoff && now < midnight) {
    return { phase: 'missao', year: t.year, target: midnight, remaining: midnight - now, progress: (now - takeoff) / (midnight - takeoff) };
  }
  const year = now >= end ? t.year + 1 : t.year;
  const target = atBrasilia(year, 12, 25);
  return { phase: 'antes', year, target, remaining: target - now, progress: 0 };
}

export function countdown(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { days: Math.floor(s / 86400), hours: Math.floor(s / 3600) % 24, minutes: Math.floor(s / 60) % 60, seconds: s % 60 };
}
const two = n => String(n).padStart(2, '0');
export function countdownText(ms) {
  const c = countdown(ms);
  return (c.days ? `${c.days}d ` : '') + `${two(c.hours)}:${two(c.minutes)}:${two(c.seconds)}`;
}
export function clockText(now = Date.now()) {
  const t = brasilia(now);
  return `${two(t.day)}/${two(t.month)} · ${two(t.hour)}:${two(t.minute)}`;
}

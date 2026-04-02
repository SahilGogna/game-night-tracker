import { useTheme } from '../context/ThemeContext';

const LIGHT_ACCENTS = {
  purple: { bg: '#EDE8FD', label: '#7622D7', value: '#460078' },
  teal:   { bg: '#E1F5EE', label: '#1D9E75', value: '#145c44' },
  amber:  { bg: '#FAEEDA', label: '#C47D00', value: '#7a4e00' },
  coral:  { bg: '#FAECE7', label: '#D85A30', value: '#8b3118' },
};

const DARK_ACCENTS = {
  purple: { bg: 'rgba(168,85,247,0.12)',  border: 'rgba(168,85,247,0.4)',  glow: 'rgba(168,85,247,0.18)', label: '#C084FC', value: '#EDE8FF' },
  teal:   { bg: 'rgba(52,211,153,0.12)',  border: 'rgba(52,211,153,0.4)',  glow: 'rgba(52,211,153,0.18)', label: '#34D399', value: '#EDE8FF' },
  amber:  { bg: 'rgba(252,211,77,0.12)',  border: 'rgba(252,211,77,0.4)',  glow: 'rgba(252,211,77,0.18)', label: '#FCD34D', value: '#EDE8FF' },
  coral:  { bg: 'rgba(248,113,113,0.12)', border: 'rgba(248,113,113,0.4)', glow: 'rgba(248,113,113,0.18)', label: '#F87171', value: '#EDE8FF' },
};

export default function MetricCard({ label, value, hint, accent = 'purple' }) {
  const { isDark } = useTheme();

  if (isDark) {
    const ac = DARK_ACCENTS[accent] ?? DARK_ACCENTS.purple;
    return (
      <div
        className="rounded-xl px-6 py-5 transition-transform hover:-translate-y-0.5"
        style={{ backgroundColor: ac.bg, border: `1px solid ${ac.border}`, boxShadow: `0 4px 24px ${ac.glow}` }}
      >
        <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: ac.label }}>{label}</p>
        <p className="text-4xl font-bold leading-tight" style={{ color: ac.value }}>{value ?? '—'}</p>
        {hint && <p className="text-sm mt-2 font-medium" style={{ color: ac.label }}>{hint}</p>}
      </div>
    );
  }

  const ac = LIGHT_ACCENTS[accent] ?? LIGHT_ACCENTS.purple;
  return (
    <div
      className="rounded-xl px-6 py-5 transition-transform hover:-translate-y-0.5"
      style={{ backgroundColor: ac.bg }}
    >
      <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: ac.label }}>{label}</p>
      <p className="text-4xl font-bold leading-tight" style={{ color: ac.value }}>{value ?? '—'}</p>
      {hint && <p className="text-sm mt-2 font-medium" style={{ color: ac.label }}>{hint}</p>}
    </div>
  );
}

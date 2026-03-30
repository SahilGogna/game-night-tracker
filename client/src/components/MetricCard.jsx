const ACCENTS = {
  purple: { bg: '#EDE8FD', label: '#7622D7', value: '#460078' },
  teal:   { bg: '#E1F5EE', label: '#1D9E75', value: '#145c44' },
  amber:  { bg: '#FAEEDA', label: '#C47D00', value: '#7a4e00' },
  coral:  { bg: '#FAECE7', label: '#D85A30', value: '#8b3118' },
};

export default function MetricCard({ label, value, hint, accent = 'purple' }) {
  const ac = ACCENTS[accent] ?? ACCENTS.purple;
  return (
    <div
      className="rounded-xl px-6 py-5 transition-transform hover:-translate-y-0.5"
      style={{ backgroundColor: ac.bg }}
    >
      <p
        className="text-xs font-bold uppercase tracking-widest mb-2"
        style={{ color: ac.label }}
      >
        {label}
      </p>
      <p className="text-4xl font-bold leading-tight" style={{ color: ac.value }}>
        {value ?? '—'}
      </p>
      {hint && (
        <p className="text-sm mt-2 font-medium" style={{ color: ac.label }}>
          {hint}
        </p>
      )}
    </div>
  );
}

// ProgressRing.tsx

type Props = {
  value: number;            // 0 - 100
  size?: number;            // px (ancho/alto)
  stroke?: number;          // grosor del trazo
};

const getProgressColor = (p: number) => {
  if (p === 0) return "#e5e7eb";        // gris como el fondo (invisible sobre el track)
  if (p < 25) return "#ef4444";         // rojo
  if (p < 50) return "#f59e0b";         // amarillo
  if (p < 75) return "#10b981";         // verde
  return "#22c55e";                     // verde fuerte
};

export default function ProgressRing({ value, size = 64, stroke = 6 }: Props) {
  const pct = Math.max(0, Math.min(100, value));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - pct / 100);

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        {/* Track gris */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth={stroke}
        />
        {/* Progreso (no se dibuja si es 0) */}
        {pct > 0 && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={getProgressColor(pct)}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
        )}
      </svg>

      {/* % al centro */}
      <div className="absolute inset-0 grid place-items-center">
        <span className="text-sm font-bold">{Math.round(pct)}%</span>
      </div>
    </div>
  );
}

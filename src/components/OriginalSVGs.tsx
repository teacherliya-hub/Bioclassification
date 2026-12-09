import React from 'react';

export type InsectId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';

export interface InsectSpec {
  id: InsectId;
  hasSpots: boolean;
  roundSpots: boolean;
  hairyLegs: boolean;
  hairyAntennae: boolean;
  path: string[];
}

export const EXPERIMENT_3_1_INSECTS: Record<InsectId, InsectSpec> = {
  A: { id: 'A', hasSpots: false, roundSpots: false, hairyLegs: true, hairyAntennae: false, path: ['背上無斑紋', '步足有毛'] },
  B: { id: 'B', hasSpots: true, roundSpots: false, hairyLegs: true, hairyAntennae: false, path: ['背上有斑紋', '非圓斑紋', '步足有毛'] },
  C: { id: 'C', hasSpots: true, roundSpots: true, hairyLegs: false, hairyAntennae: false, path: ['背上有斑紋', '圓斑紋'] },
  D: { id: 'D', hasSpots: true, roundSpots: false, hairyLegs: false, hairyAntennae: false, path: ['背上有斑紋', '非圓斑紋', '步足無毛'] },
  E: { id: 'E', hasSpots: false, roundSpots: false, hairyLegs: false, hairyAntennae: true, path: ['背上無斑紋', '步足無毛', '觸角有毛'] },
  F: { id: 'F', hasSpots: false, roundSpots: false, hairyLegs: false, hairyAntennae: false, path: ['背上無斑紋', '步足無毛', '觸角無毛'] },
};

/**
 * Original crisp vector SVG matching Experiment 3-1 (114 Hanlin P.78) dichotomous key traits.
 */
export function InsectSVG({ id, size = 140 }: { id: InsectId; size?: number }) {
  const spec = EXPERIMENT_3_1_INSECTS[id];
  const legHairs = (x1: number, y1: number, x2: number, y2: number, flip = 1) => {
    if (!spec.hairyLegs) return null;
    const ticks = [0.3, 0.5, 0.7, 0.88].map((t, idx) => {
      const mx = x1 + (x2 - x1) * t;
      const my = y1 + (y2 - y1) * t;
      return (
        <g key={idx} stroke="#1e293b" strokeWidth="1.5" strokeLinecap="round">
          <line x1={mx} y1={my} x2={mx + flip * 5} y2={my - 5} />
          <line x1={mx} y1={my} x2={mx - flip * 4} y2={my + 5} />
        </g>
      );
    });
    return <>{ticks}</>;
  };

  return (
    <svg width={size} height={size} viewBox="0 0 160 160" role="img" aria-label={`檢索表昆蟲樣本 ${id}`}>
      {/* Antennae */}
      <path d="M72 44 Q64 24 52 16" fill="none" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M88 44 Q96 24 108 16" fill="none" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
      {spec.hairyAntennae && (
        <g stroke="#1e293b" strokeWidth="1.5" strokeLinecap="round">
          <line x1="65" y1="32" x2="57" y2="30" />
          <line x1="61" y1="25" x2="53" y2="23" />
          <line x1="57" y1="19" x2="49" y2="18" />
          <line x1="95" y1="32" x2="103" y2="30" />
          <line x1="99" y1="25" x2="107" y2="23" />
          <line x1="103" y1="19" x2="111" y2="18" />
        </g>
      )}

      {/* 3 Pairs of Legs */}
      <g stroke="#1e293b" strokeWidth="2.6" strokeLinecap="round" fill="none">
        <path d="M52 72 L24 54" />
        <path d="M48 92 L18 96" />
        <path d="M54 114 L22 134" />
        <path d="M108 72 L136 54" />
        <path d="M112 92 L142 96" />
        <path d="M106 114 L138 134" />
      </g>
      {legHairs(52, 72, 24, 54, -1)}
      {legHairs(48, 92, 18, 96, -1)}
      {legHairs(54, 114, 22, 134, -1)}
      {legHairs(108, 72, 136, 54, 1)}
      {legHairs(112, 92, 142, 96, 1)}
      {legHairs(106, 114, 138, 134, 1)}

      {/* Head */}
      <ellipse cx="80" cy="52" rx="18" ry="12" fill="#1e293b" />
      <circle cx="73" cy="48" r="2.2" fill="#f8fafc" />
      <circle cx="87" cy="48" r="2.2" fill="#f8fafc" />

      {/* Shell / Wing Cover */}
      <ellipse cx="80" cy="96" rx="36" ry="42" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2.5" />
      <ellipse cx="70" cy="80" rx="10" ry="16" fill="#f87171" opacity="0.35" />
      <line x1="80" y1="56" x2="80" y2="138" stroke="#7f1d1d" strokeWidth="2" />

      {/* Spots or Stripes */}
      {spec.hasSpots && spec.roundSpots && (
        <g fill="#1e293b">
          <circle cx="64" cy="82" r="7" />
          <circle cx="96" cy="82" r="7" />
          <circle cx="64" cy="110" r="7" />
          <circle cx="96" cy="110" r="7" />
        </g>
      )}
      {spec.hasSpots && !spec.roundSpots && (
        <g stroke="#1e293b" strokeWidth="4" strokeLinecap="round">
          <line x1="56" y1="80" x2="72" y2="74" />
          <line x1="54" y1="98" x2="72" y2="92" />
          <line x1="58" y1="116" x2="72" y2="110" />
          <line x1="104" y1="80" x2="88" y2="74" />
          <line x1="106" y1="98" x2="88" y2="92" />
          <line x1="102" y1="116" x2="88" y2="110" />
        </g>
      )}
    </svg>
  );
}

/**
 * Original Virus Structure SVG (accurately includes outer envelope as supplementary detail).
 */
export function VirusStructureSVG() {
  const spikes = Array.from({ length: 16 }, (_, i) => {
    const angle = (i * 360) / 16;
    const rad = (angle * Math.PI) / 180;
    const x1 = 130 + Math.cos(rad) * 72;
    const y1 = 115 + Math.sin(rad) * 72;
    const x2 = 130 + Math.cos(rad) * 88;
    const y2 = 115 + Math.sin(rad) * 88;
    return (
      <g key={i}>
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#0284c7" strokeWidth="4" strokeLinecap="round" />
        <circle cx={x2} cy={y2} r="5" fill="#0369a1" />
      </g>
    );
  });

  return (
    <svg viewBox="0 0 360 230" className="w-full max-w-md mx-auto" role="img" aria-label="病毒構造示意圖">
      {spikes}
      {/* Outer envelope (drawn accurately for enveloped viruses like influenza/SARS-CoV-2) */}
      <circle cx="130" cy="115" r="72" fill="#e0f2fe" stroke="#0284c7" strokeWidth="4" strokeDasharray="6 3" />
      {/* Protein coat (capsid) */}
      <polygon
        points="130,62 176,88 176,142 130,168 84,142 84,88"
        fill="#bae6fd"
        stroke="#0369a1"
        strokeWidth="3.5"
      />
      {/* Genetic material */}
      <path
        d="M108 102 C116 86, 132 126, 144 98 C152 84, 158 130, 142 138 C126 146, 114 122, 108 134"
        fill="none"
        stroke="#e11d48"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Callout labels */}
      <g fontSize="13" fontWeight="700" fill="#0f172a">
        <line x1="150" y1="108" x2="225" y2="75" stroke="#e11d48" strokeWidth="2" />
        <text x="230" y="79" fill="#be123c">遺傳物質</text>

        <line x1="176" y1="120" x2="225" y2="120" stroke="#0369a1" strokeWidth="2" />
        <text x="230" y="124" fill="#0369a1">蛋白質外殼</text>

        <line x1="186" y1="158" x2="225" y2="168" stroke="#64748b" strokeWidth="1.5" strokeDasharray="3 2" />
        <text x="230" y="172" fontSize="11.5" fill="#475569">（補充：部分病毒具套膜）</text>
      </g>
    </svg>
  );
}

/**
 * Interactive Fern Anatomy SVG (Stage 7) with 4 clickable hotspots.
 */
export function FernAnatomySVG({
  selectedPart,
  onSelectPart,
  inspectedParts,
}: {
  selectedPart: string | null;
  onSelectPart: (part: string) => void;
  inspectedParts: Set<string>;
}) {
  const parts = [
    { id: 'fiddlehead', label: '捲旋狀幼葉', cx: 110, cy: 132, labelDy: -18 },
    { id: 'frond', label: '羽狀複葉', cx: 195, cy: 62, labelDy: -18 },
    { id: 'sori', label: '葉背孢子囊堆', cx: 268, cy: 126, labelDy: -26 },
    { id: 'rhizome', label: '地下莖', cx: 160, cy: 205, labelDy: -18 },
  ];

  return (
    <svg viewBox="0 0 340 250" className="w-full max-w-md mx-auto select-none" role="img" aria-label="蕨類植物構造互動圖">
      {/* Soil layer */}
      <rect x="0" y="185" width="340" height="65" rx="14" fill="#fef3c7" />
      <line x1="0" y1="185" x2="340" y2="185" stroke="#d97706" strokeWidth="2.5" strokeDasharray="6 4" />
      <text x="14" y="236" fontSize="11" fontWeight="700" fill="#92400e">土壤層</text>

      {/* Underground rhizome + roots */}
      <path d="M85 204 Q155 196 245 208" fill="none" stroke="#92400e" strokeWidth="10" strokeLinecap="round" />
      <g stroke="#b45309" strokeWidth="2" fill="none">
        <path d="M115 207 Q110 226 100 236" />
        <path d="M155 205 Q158 228 150 240" />
        <path d="M200 208 Q210 225 220 237" />
      </g>

      {/* Coiled young leaf (fiddlehead) */}
      <path
        d="M126 198 C122 162, 108 148, 108 134 C108 122, 122 120, 124 130 C125 137, 117 139, 115 134"
        fill="none"
        stroke="#16a34a"
        strokeWidth="5"
        strokeLinecap="round"
      />

      {/* Mature pinnate frond */}
      <path d="M162 200 Q175 115 225 40" fill="none" stroke="#15803d" strokeWidth="4" strokeLinecap="round" />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const y = 148 - i * 18;
        const x = 172 + i * 9;
        const len = 38 - i * 4;
        return (
          <g key={i} fill="#22c55e" stroke="#166534" strokeWidth="1.2">
            <ellipse cx={x - len * 0.55} cy={y - 6} rx={len * 0.52} ry="6" transform={`rotate(-18 ${x - len * 0.55} ${y - 6})`} />
            <ellipse cx={x + len * 0.55} cy={y - 6} rx={len * 0.52} ry="6" transform={`rotate(18 ${x + len * 0.55} ${y - 6})`} />
          </g>
        );
      })}

      {/* Zoomed leaflet showing brown sori */}
      <g>
        <ellipse cx="268" cy="126" rx="46" ry="20" fill="#86efac" stroke="#15803d" strokeWidth="2" />
        <line x1="224" y1="126" x2="312" y2="126" stroke="#15803d" strokeWidth="1.5" />
        {[240, 255, 270, 285, 298].map((x) => (
          <g key={x} fill="#92400e">
            <circle cx={x} cy="119" r="3.2" />
            <circle cx={x} cy="133" r="3.2" />
          </g>
        ))}
        <text x="234" y="160" fontSize="11" fontWeight="700" fill="#166534">葉背放大視角</text>
      </g>

      {/* Interactive hotspots */}
      {parts.map((p) => {
        const active = selectedPart === p.id;
        const done = inspectedParts.has(p.id);
        return (
          <g
            key={p.id}
            onClick={() => onSelectPart(p.id)}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
          >
            <circle
              cx={p.cx}
              cy={p.cy}
              r={active ? 15 : 12}
              fill={done ? '#059669' : '#f59e0b'}
              opacity="0.25"
            />
            <circle
              cx={p.cx}
              cy={p.cy}
              r="8"
              fill={done ? '#059669' : '#f59e0b'}
              stroke="#ffffff"
              strokeWidth="2.5"
            />
            <text
              x={p.cx}
              y={p.cy + p.labelDy}
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="900"
              fill={active ? '#0f172a' : '#334155'}
            >
              {p.label} {done ? '✓' : ''}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Original Monocot vs Dicot 4-Organ Pure Feature Comparison SVG (Stage 8, matches P.94-95).
 */
export function MonocotDicotSVG({ mode }: { mode: 'monocot' | 'dicot' }) {
  const isMono = mode === 'monocot';
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {/* 1. Seed Cotyledon */}
      <div className="bg-white rounded-2xl p-3 border border-slate-200 text-center space-y-1.5">
        <svg viewBox="0 0 100 90" className="w-20 h-18 mx-auto">
          {isMono ? (
            <>
              <path d="M50 14 C72 18, 78 52, 62 76 C46 84, 30 70, 32 44 C34 24, 40 14, 50 14 Z" fill="#fde047" stroke="#ca8a04" strokeWidth="2.5" />
              <ellipse cx="46" cy="54" rx="10" ry="15" fill="#fef9c3" stroke="#ca8a04" strokeWidth="1.8" />
            </>
          ) : (
            <>
              <ellipse cx="36" cy="48" rx="18" ry="28" fill="#fed7aa" stroke="#c2410c" strokeWidth="2.5" />
              <ellipse cx="64" cy="48" rx="18" ry="28" fill="#fed7aa" stroke="#c2410c" strokeWidth="2.5" />
              <circle cx="50" cy="44" r="4" fill="#ea580c" />
            </>
          )}
        </svg>
        <p className="text-xs font-black text-slate-800">種子子葉</p>
        <p className="text-xs font-bold text-emerald-700">{isMono ? '1 片子葉' : '2 片子葉'}</p>
      </div>

      {/* 2. Leaf Venation */}
      <div className="bg-white rounded-2xl p-3 border border-slate-200 text-center space-y-1.5">
        <svg viewBox="0 0 100 90" className="w-20 h-18 mx-auto">
          {isMono ? (
            <>
              <path d="M50 8 Q74 44 50 84 Q26 44 50 8 Z" fill="#86efac" stroke="#15803d" strokeWidth="2.5" />
              <path d="M50 10 L50 82" stroke="#166534" strokeWidth="1.8" />
              <path d="M43 18 Q36 45 43 74" fill="none" stroke="#166534" strokeWidth="1.4" />
              <path d="M57 18 Q64 45 57 74" fill="none" stroke="#166534" strokeWidth="1.4" />
            </>
          ) : (
            <>
              <path d="M50 8 C78 24, 80 64, 50 84 C20 64, 22 24, 50 8 Z" fill="#86efac" stroke="#15803d" strokeWidth="2.5" />
              <path d="M50 10 L50 82" stroke="#166534" strokeWidth="2" />
              <path d="M50 28 L66 20 M50 44 L72 34 M50 60 L66 52" stroke="#166534" strokeWidth="1.4" />
              <path d="M50 28 L34 20 M50 44 L28 34 M50 60 L34 52" stroke="#166534" strokeWidth="1.4" />
              <path d="M36 30 L42 36 M64 30 L58 36" stroke="#166534" strokeWidth="1" />
            </>
          )}
        </svg>
        <p className="text-xs font-black text-slate-800">葉脈形式</p>
        <p className="text-xs font-bold text-emerald-700">{isMono ? '大多平行脈' : '大多網狀脈'}</p>
      </div>

      {/* 3. Flower Petals */}
      <div className="bg-white rounded-2xl p-3 border border-slate-200 text-center space-y-1.5">
        <svg viewBox="0 0 100 90" className="w-20 h-18 mx-auto">
          {(isMono ? [0, 60, 120, 180, 240, 300] : [0, 72, 144, 216, 288]).map((deg) => (
            <ellipse
              key={deg}
              cx="50"
              cy="24"
              rx={isMono ? 9 : 12}
              ry="19"
              fill={isMono ? '#fde047' : '#fda4af'}
              stroke={isMono ? '#ca8a04' : '#e11d48'}
              strokeWidth="1.8"
              transform={`rotate(${deg} 50 45)`}
            />
          ))}
          <circle cx="50" cy="45" r="8" fill="#f59e0b" />
        </svg>
        <p className="text-xs font-black text-slate-800">花瓣數目</p>
        <p className="text-xs font-bold text-emerald-700">{isMono ? '大多 3 的倍數' : '大多 4 或 5 倍數'}</p>
      </div>

      {/* 4. Stem Vascular Bundles */}
      <div className="bg-white rounded-2xl p-3 border border-slate-200 text-center space-y-1.5">
        <svg viewBox="0 0 100 90" className="w-20 h-18 mx-auto">
          <circle cx="50" cy="45" r="34" fill="#dcfce7" stroke="#15803d" strokeWidth="2.5" />
          {isMono ? (
            [
              [34, 30], [56, 26], [68, 42], [44, 48], [60, 62],
              [36, 60], [50, 36], [28, 46], [52, 68], [66, 28],
            ].map(([x, y], idx) => (
              <circle key={idx} cx={x} cy={y} r="4.2" fill="#0f766e" stroke="#ffffff" strokeWidth="1" />
            ))
          ) : (
            Array.from({ length: 10 }, (_, idx) => {
              const rad = ((idx * 36) * Math.PI) / 180;
              const ox = 50 + Math.cos(rad) * 23;
              const oy = 45 + Math.sin(rad) * 23;
              const ix = 50 + Math.cos(rad) * 16;
              const iy = 45 + Math.sin(rad) * 16;
              return (
                <g key={idx}>
                  <circle cx={ox} cy={oy} r="4.2" fill="#16a34a" />
                  <circle cx={ix} cy={iy} r="4.2" fill="#0284c7" />
                </g>
              );
            })
          )}
        </svg>
        <p className="text-xs font-black text-slate-800">莖維管束</p>
        <p className="text-xs font-bold text-emerald-700">{isMono ? '散生狀排列' : '環狀（內木外韌）'}</p>
      </div>
    </div>
  );
}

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

/**
 * 1. Stage 2: 7-Level Taxonomy Hierarchy Diagram (matches 114 Hanlin P.75 Fig 3-11).
 */
export function TaxonomyHierarchySVG() {
  const tiers = [
    { level: '界', taxon: '動物界', w: 382, fill: '#e0e7ff', stroke: '#6366f1', text: '#312e81', excluded: '土馬騌（植物界）', exNote: '不屬動物界' },
    { level: '門', taxon: '脊索動物門', w: 350, fill: '#dbeafe', stroke: '#3b82f6', text: '#1e3a8a', excluded: '水母（刺絲胞動物門）', exNote: '僅同界' },
    { level: '綱', taxon: '哺乳綱', w: 318, fill: '#e0f2fe', stroke: '#0284c7', text: '#0c4a6e', excluded: '黑眶蟾蜍（兩生綱）', exNote: '同界、門' },
    { level: '目', taxon: '食肉目', w: 286, fill: '#ccfbf1', stroke: '#0d9488', text: '#134e4a', excluded: '虎鯨（鯨目）', exNote: '同界～綱' },
    { level: '科', taxon: '犬科', w: 254, fill: '#d1fae5', stroke: '#059669', text: '#064e3b', excluded: '棕熊（熊科）', exNote: '同界～目' },
    { level: '屬', taxon: '犬屬 Canis', w: 222, fill: '#fef3c7', stroke: '#d97706', text: '#78350f', excluded: '赤狐（狐屬）', exNote: '同界～科' },
    { level: '種', taxon: '灰狼 Canis lupus', w: 190, fill: '#fee2e2', stroke: '#e11d48', text: '#881337', excluded: '郊狼（犬屬・不同種）', exNote: '同界～屬（最近）' },
  ];

  return (
    <div className="bg-white rounded-2xl p-4 border border-indigo-100">
      <svg viewBox="0 0 740 356" className="w-full h-auto" role="img" aria-label="七大分類階層與灰狼親緣關係示意圖（對齊圖 3-11）">
        <rect x="0" y="0" width="740" height="356" rx="14" fill="#f8fafc" />
        <text x="370" y="26" textAnchor="middle" fontSize="14" fontWeight="900" fill="#1e293b">
          七大分類階層圖解（以灰狼為例・對齊課本 P.75 圖 3-11）
        </text>

        {/* Left vertical arrow: broad to specific */}
        <defs>
          <marker id="taxArrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#4f46e5" />
          </marker>
        </defs>
        <line x1="34" y1="54" x2="34" y2="322" stroke="#4f46e5" strokeWidth="3" markerEnd="url(#taxArrow)" />
        <text x="34" y="46" textAnchor="middle" fontSize="12" fontWeight="800" fill="#4338ca">種類多</text>
        <text x="34" y="344" textAnchor="middle" fontSize="12" fontWeight="800" fill="#be123c">親緣近</text>

        {/* 7 stepped tiers */}
        {tiers.map((t, i) => {
          const y = 46 + i * 42;
          const barX = 68;
          const exX = barX + t.w + 16;
          return (
            <g key={t.level}>
              {/* Tier bar */}
              <rect x={barX} y={y} width={t.w} height="34" rx="8" fill={t.fill} stroke={t.stroke} strokeWidth="2" />
              <rect x={barX + 6} y={y + 5} width="26" height="24" rx="6" fill={t.stroke} />
              <text x={barX + 19} y={y + 22} textAnchor="middle" fontSize="13" fontWeight="900" fill="#ffffff">
                {t.level}
              </text>
              <text x={barX + 40} y={y + 22} fontSize="13" fontWeight="800" fill={t.text}>
                {t.taxon}
              </text>

              {/* Connector dashed line to excluded branch */}
              <line x1={barX + t.w} y1={y + 17} x2={exX - 4} y2={y + 17} stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="4 3" />

              {/* Excluded organism chip */}
              <rect
                x={exX}
                y={y + 2}
                width={724 - exX}
                height="30"
                rx="7"
                fill={i === 6 ? '#fffbeb' : '#ffffff'}
                stroke={i === 6 ? '#f59e0b' : '#cbd5e1'}
                strokeWidth="1.5"
              />
              <text x={exX + 10} y={y + 21} fontSize="12" fontWeight="800" fill="#334155">
                {t.excluded}
              </text>
              <text x={716} y={y + 21} textAnchor="end" fontSize="11.5" fontWeight="700" fill={i === 6 ? '#b45309' : '#64748b'}>
                {t.exNote}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/**
 * 2. Stage 4: Five Kingdoms + Virus Decision Tree SVG.
 */
export function FiveKingdomsFlowSVG() {
  return (
    <div className="bg-white rounded-2xl p-4 border border-sky-100">
      <svg viewBox="0 0 740 340" className="w-full h-auto" role="img" aria-label="五界分類系統與病毒分類決策樹">
        <rect x="0" y="0" width="740" height="340" rx="14" fill="#f8fafc" />
        <text x="370" y="24" textAnchor="middle" fontSize="14" fontWeight="900" fill="#0f172a">
          五界分類系統 ＋ 病毒 分類決策樹
        </text>

        {/* Step 1: Cell structure? */}
        <rect x="245" y="38" width="250" height="36" rx="18" fill="#0f172a" />
        <text x="370" y="61" textAnchor="middle" fontSize="13" fontWeight="900" fill="#ffffff">
          是否具有「細胞構造」？
        </text>

        {/* Left branch: NO -> Virus (outside Five Kingdoms) */}
        <path d="M245 56 L103 56 L103 114" fill="none" stroke="#e11d48" strokeWidth="2.5" />
        <rect x="132" y="45" width="60" height="22" rx="11" fill="#ffe4e6" />
        <text x="162" y="60" textAnchor="middle" fontSize="12" fontWeight="900" fill="#be123c">無細胞</text>

        <rect x="16" y="114" width="174" height="78" rx="12" fill="#fff1f2" stroke="#e11d48" strokeWidth="2.2" />
        <text x="103" y="139" textAnchor="middle" fontSize="14" fontWeight="900" fill="#be123c">病毒（界外）</text>
        <text x="103" y="160" textAnchor="middle" fontSize="12" fontWeight="700" fill="#881337">蛋白質外殼＋遺傳物質</text>
        <text x="103" y="178" textAnchor="middle" fontSize="12" fontWeight="700" fill="#881337">須在活細胞內才能增殖</text>

        {/* Five Kingdoms dashed enclosure */}
        <rect
          x="208"
          y="96"
          width="522"
          height="204"
          rx="16"
          fill="#f0f9ff"
          fillOpacity="0.65"
          stroke="#0284c7"
          strokeWidth="2"
          strokeDasharray="6 4"
        />
        <rect x="220" y="85" width="146" height="22" rx="11" fill="#0284c7" />
        <text x="293" y="100" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#ffffff">
          五界說（五界分類系統）
        </text>

        {/* Right branch: YES -> Nuclear membrane? */}
        <path d="M495 56 L515 56 L515 114" fill="none" stroke="#0284c7" strokeWidth="2.5" />
        <rect x="524" y="62" width="62" height="22" rx="11" fill="#e0f2fe" />
        <text x="555" y="77" textAnchor="middle" fontSize="12" fontWeight="900" fill="#0369a1">有細胞</text>

        <rect x="368" y="114" width="294" height="34" rx="17" fill="#0369a1" />
        <text x="515" y="136" textAnchor="middle" fontSize="13" fontWeight="900" fill="#ffffff">
          是否具有「核膜（細胞核）」？
        </text>

        {/* Prokaryote branch */}
        <path d="M368 131 L286 131 L286 206" fill="none" stroke="#0891b2" strokeWidth="2.5" />
        <rect x="229" y="154" width="114" height="22" rx="11" fill="#cffafe" />
        <text x="286" y="169" textAnchor="middle" fontSize="12" fontWeight="900" fill="#155e75">無核膜（原核）</text>

        <rect x="218" y="206" width="136" height="82" rx="12" fill="#ecfeff" stroke="#0891b2" strokeWidth="2.2" />
        <text x="286" y="232" textAnchor="middle" fontSize="14" fontWeight="900" fill="#155e75">原核生物界</text>
        <text x="286" y="254" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0e7490">單細胞、有細胞壁</text>
        <text x="286" y="274" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0e7490">例：細菌、藍菌</text>

        {/* Eukaryote branch */}
        <path d="M515 148 L515 192" fill="none" stroke="#059669" strokeWidth="2.5" />
        <rect x="440" y="156" width="150" height="22" rx="11" fill="#d1fae5" />
        <text x="515" y="171" textAnchor="middle" fontSize="12" fontWeight="900" fill="#065f46">有核膜（真核生物）</text>

        {/* 4 Eukaryote kingdoms horizontal bus — trimmed precisely to the outer stems (408..678) */}
        <path d="M408 192 L678 192" fill="none" stroke="#059669" strokeWidth="2.2" strokeLinecap="round" />
        {[
          { x: 366, title: '植物界', color: '#16a34a', bg: '#f0fdf4', l1: '多細胞・有壁', l2: '大多行光合' },
          { x: 456, title: '真菌界', color: '#d97706', bg: '#fffbeb', l1: '有壁無葉綠體', l2: '吸收養分' },
          { x: 546, title: '動物界', color: '#ea580c', bg: '#fff7ed', l1: '多細胞・無壁', l2: '攝食養分' },
          { x: 636, title: '原生生物界', color: '#7c3aed', bg: '#f5f3ff', l1: '不屬前 3 界', l2: '藻/原動/原菌' },
        ].map((k) => (
          <g key={k.title}>
            <line x1={k.x + 42} y1="192" x2={k.x + 42} y2="206" stroke={k.color} strokeWidth="2.2" />
            <rect x={k.x} y="206" width="84" height="82" rx="10" fill={k.bg} stroke={k.color} strokeWidth="2" />
            <text x={k.x + 42} y="230" textAnchor="middle" fontSize="13" fontWeight="900" fill={k.color}>{k.title}</text>
            <text x={k.x + 42} y="253" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#334155">{k.l1}</text>
            <text x={k.x + 42} y="272" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#334155">{k.l2}</text>
          </g>
        ))}

        <text x="370" y="324" textAnchor="middle" fontSize="12" fontWeight="700" fill="#64748b">
          📌 分類依據為細胞構造與養分獲得方式；虛線框內為五界說，病毒無細胞構造屬界外
        </text>
      </svg>
    </div>
  );
}

/**
 * 3. Stage 5: Protozoa Movement Structures + Euglena SVG (matches Fig 3-20 + P.82).
 */
export function ProtozoaMovementSVG() {
  return (
    <div className="bg-white rounded-2xl p-4 border border-cyan-100">
      <svg viewBox="0 0 740 226" className="w-full h-auto" role="img" aria-label="原生動物運動構造與眼蟲示意圖（對齊圖 3-20）">
        <rect x="0" y="0" width="740" height="226" rx="14" fill="#f8fafc" />
        <text x="370" y="24" textAnchor="middle" fontSize="14" fontWeight="900" fill="#0f172a">
          顯微鏡觀察示意：原生動物運動構造（圖 3-20）與眼蟲（P.82）
        </text>

        {/* Panel 1: Amoeba */}
        <g transform="translate(16, 38)">
          <rect width="168" height="174" rx="12" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
          <circle cx="84" cy="76" r="52" fill="#ecfeff" stroke="#a5f3fc" strokeWidth="1.5" />
          {/* Amoeba irregular body with pseudopods */}
          <path
            d="M58 66 C44 54, 42 74, 56 80 C46 92, 54 112, 72 102 C82 114, 102 108, 98 94 C118 96, 126 78, 108 70 C118 54, 102 42, 88 56 C78 38, 60 44, 58 66 Z"
            fill="#67e8f9"
            stroke="#0891b2"
            strokeWidth="2.5"
          />
          <circle cx="82" cy="76" r="9" fill="#0e7490" opacity="0.8" />
          <circle cx="68" cy="90" r="4" fill="#ffffff" stroke="#0891b2" strokeWidth="1.2" />
          {/* Callout arrow to pseudopod */}
          <line x1="114" y1="68" x2="134" y2="50" stroke="#e11d48" strokeWidth="1.8" />
          <text x="136" y="48" fontSize="12" fontWeight="900" fill="#be123c">偽足</text>
          <text x="84" y="148" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#0f172a">變形蟲</text>
          <text x="84" y="165" textAnchor="middle" fontSize="12" fontWeight="700" fill="#475569">伸出偽足流動前進</text>
        </g>

        {/* Panel 2: Paramecium */}
        <g transform="translate(196, 38)">
          <rect width="168" height="174" rx="12" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
          <circle cx="84" cy="76" r="52" fill="#ecfeff" stroke="#a5f3fc" strokeWidth="1.5" />
          {/* Cilia around body */}
          {Array.from({ length: 24 }, (_, i) => {
            const rad = (i * 15 * Math.PI) / 180;
            const x1 = 84 + Math.cos(rad) * 20;
            const y1 = 76 + Math.sin(rad) * 38;
            const x2 = 84 + Math.cos(rad) * 27;
            const y2 = 76 + Math.sin(rad) * 45;
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#0369a1" strokeWidth="1.6" strokeLinecap="round" />;
          })}
          {/* Slipper body */}
          <ellipse cx="84" cy="76" rx="20" ry="38" fill="#bae6fd" stroke="#0284c7" strokeWidth="2.5" />
          <ellipse cx="86" cy="72" rx="7" ry="12" fill="#0369a1" opacity="0.7" />
          <circle cx="84" cy="52" r="4.5" fill="#ffffff" stroke="#0284c7" strokeWidth="1.3" />
          <circle cx="84" cy="100" r="4.5" fill="#ffffff" stroke="#0284c7" strokeWidth="1.3" />
          <line x1="108" y1="62" x2="132" y2="48" stroke="#e11d48" strokeWidth="1.8" />
          <text x="134" y="48" fontSize="12" fontWeight="900" fill="#be123c">纖毛</text>
          <text x="84" y="148" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#0f172a">草履蟲</text>
          <text x="84" y="165" textAnchor="middle" fontSize="12" fontWeight="700" fill="#475569">密布纖毛擺動游泳</text>
        </g>

        {/* Panel 3: Trypanosoma */}
        <g transform="translate(376, 38)">
          <rect width="168" height="174" rx="12" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
          <circle cx="84" cy="76" r="52" fill="#fff1f2" stroke="#fecdd3" strokeWidth="1.5" />
          {/* Slender curved body */}
          <path
            d="M44 96 C58 76, 80 86, 102 64 C94 82, 74 96, 44 96 Z"
            fill="#c084fc"
            stroke="#7e22ce"
            strokeWidth="2.2"
          />
          {/* Undulating membrane + long flagellum */}
          <path
            d="M48 92 Q66 64 82 70 T106 60 Q120 46 132 54"
            fill="none"
            stroke="#be123c"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="76" cy="80" r="4.5" fill="#581c87" />
          <line x1="118" y1="53" x2="128" y2="38" stroke="#e11d48" strokeWidth="1.8" />
          <text x="130" y="38" fontSize="12" fontWeight="900" fill="#be123c">鞭毛</text>
          <text x="84" y="148" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#0f172a">錐蟲</text>
          <text x="84" y="165" textAnchor="middle" fontSize="12" fontWeight="700" fill="#475569">細長鞭毛推進（寄生）</text>
        </g>

        {/* Panel 4: Euglena */}
        <g transform="translate(556, 38)">
          <rect width="168" height="174" rx="12" fill="#ffffff" stroke="#86efac" strokeWidth="1.8" />
          <circle cx="84" cy="76" r="52" fill="#f0fdf4" stroke="#bbf7d0" strokeWidth="1.5" />
          {/* Flagellum */}
          <path d="M104 54 C116 40, 124 48, 134 36" fill="none" stroke="#15803d" strokeWidth="2.4" strokeLinecap="round" />
          {/* Spindle green cell */}
          <path
            d="M46 104 C54 74, 78 52, 106 52 C104 80, 82 104, 46 104 Z"
            fill="#86efac"
            stroke="#15803d"
            strokeWidth="2.4"
          />
          {/* Chloroplasts */}
          <ellipse cx="76" cy="80" rx="7" ry="4" fill="#16a34a" transform="rotate(-35 76 80)" />
          <ellipse cx="86" cy="68" rx="6" ry="3.5" fill="#16a34a" transform="rotate(-35 86 68)" />
          <ellipse cx="66" cy="90" rx="6" ry="3.5" fill="#16a34a" transform="rotate(-35 66 90)" />
          {/* Red eyespot */}
          <circle cx="96" cy="59" r="3.8" fill="#dc2626" />
          <text x="120" y="64" fontSize="11.5" fontWeight="900" fill="#dc2626">眼點</text>
          <text x="112" y="34" fontSize="11.5" fontWeight="900" fill="#15803d">鞭毛</text>
          <text x="38" y="64" fontSize="11.5" fontWeight="900" fill="#166534">葉綠體</text>
          <text x="84" y="148" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#14532d">眼蟲（延伸）</text>
          <text x="84" y="165" textAnchor="middle" fontSize="12" fontWeight="700" fill="#166534">無壁・具眼點與葉綠體</text>
        </g>
      </svg>
    </div>
  );
}

/**
 * 4. Stage 6: Three Fungi Groups Structural Comparison SVG (matches P.84-85).
 */
export function FungiComparisonSVG() {
  return (
    <div className="bg-white rounded-2xl p-4 border border-amber-100">
      <svg viewBox="0 0 740 236" className="w-full h-auto" role="img" aria-label="酵母菌、黴菌與蕈類三類真菌構造對照圖">
        <rect x="0" y="0" width="740" height="236" rx="14" fill="#fffbeb" />
        <text x="370" y="25" textAnchor="middle" fontSize="14" fontWeight="900" fill="#78350f">
          三類真菌構造對照（皆有細胞壁、無葉綠體，由外界吸收養分）
        </text>

        {/* Panel 1: Yeast */}
        <g transform="translate(18, 40)">
          <rect width="224" height="182" rx="12" fill="#ffffff" stroke="#fde68a" strokeWidth="2" />
          {/* Parent cell */}
          <ellipse cx="94" cy="84" rx="34" ry="26" fill="#fef3c7" stroke="#d97706" strokeWidth="3" />
          <circle cx="86" cy="82" r="9" fill="#f59e0b" opacity="0.7" />
          <ellipse cx="104" cy="90" rx="8" ry="6" fill="#ffffff" stroke="#d97706" strokeWidth="1.5" />
          {/* Budding daughter cell */}
          <ellipse cx="136" cy="68" rx="16" ry="13" fill="#fef3c7" stroke="#d97706" strokeWidth="2.8" />
          <circle cx="136" cy="68" r="4.5" fill="#f59e0b" opacity="0.7" />
          <line x1="146" y1="56" x2="164" y2="42" stroke="#b45309" strokeWidth="1.6" />
          <text x="166" y="45" fontSize="12" fontWeight="900" fill="#b45309">出芽</text>
          <text x="112" y="138" textAnchor="middle" fontSize="14" fontWeight="900" fill="#0f172a">酵母菌</text>
          <text x="112" y="157" textAnchor="middle" fontSize="12" fontWeight="700" fill="#92400e">單細胞・無菌絲</text>
          <text x="112" y="173" textAnchor="middle" fontSize="12" fontWeight="700" fill="#64748b">主要行出芽生殖</text>
        </g>

        {/* Panel 2: Mold */}
        <g transform="translate(258, 40)">
          <rect width="224" height="182" rx="12" fill="#ffffff" stroke="#fde68a" strokeWidth="2" />
          {/* Bread/substrate surface */}
          <rect x="24" y="102" width="176" height="16" rx="6" fill="#fde68a" />
          {/* Hyphae */}
          <path d="M40 102 L184 102" stroke="#78350f" strokeWidth="3" />
          <path d="M72 102 L62 115 M72 102 L78 116 M148 102 L138 115 M148 102 L156 116" stroke="#92400e" strokeWidth="2" />
          {/* Stalks + Sporangia */}
          <line x1="72" y1="102" x2="72" y2="54" stroke="#78350f" strokeWidth="2.8" />
          <line x1="148" y1="102" x2="148" y2="48" stroke="#78350f" strokeWidth="2.8" />
          <circle cx="72" cy="48" r="14" fill="#334155" stroke="#0f172a" strokeWidth="2" />
          <circle cx="148" cy="42" r="15" fill="#334155" stroke="#0f172a" strokeWidth="2" />
          {/* Released spores */}
          {[
            [168, 28], [178, 38], [172, 48], [184, 30], [164, 20],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="2.5" fill="#475569" />
          ))}
          <text x="168" y="64" fontSize="12" fontWeight="900" fill="#334155">孢子</text>
          <text x="20" y="42" fontSize="12" fontWeight="900" fill="#0f172a">孢子囊</text>
          <text x="108" y="94" textAnchor="middle" fontSize="12" fontWeight="900" fill="#92400e">菌絲</text>
          <text x="112" y="138" textAnchor="middle" fontSize="14" fontWeight="900" fill="#0f172a">黴菌（黑黴／青黴）</text>
          <text x="112" y="157" textAnchor="middle" fontSize="12" fontWeight="700" fill="#92400e">多細胞・絲狀菌絲</text>
          <text x="112" y="173" textAnchor="middle" fontSize="12" fontWeight="700" fill="#64748b">以孢子繁殖</text>
        </g>

        {/* Panel 3: Mushroom */}
        <g transform="translate(498, 40)">
          <rect width="224" height="182" rx="12" fill="#ffffff" stroke="#fde68a" strokeWidth="2" />
          {/* Soil */}
          <rect x="24" y="102" width="176" height="18" rx="6" fill="#f3e8d2" />
          {/* Underground mycelium */}
          <path
            d="M112 102 L92 114 M112 102 L132 114 M92 114 L70 116 M132 114 L156 116 M112 102 L112 117"
            stroke="#92400e"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Stalk */}
          <path d="M100 102 Q103 74 103 60 L121 60 Q121 74 124 102 Z" fill="#fef3c7" stroke="#b45309" strokeWidth="2.2" />
          {/* Cap */}
          <path d="M56 62 C58 24, 166 24, 168 62 Z" fill="#b45309" stroke="#78350f" strokeWidth="2.2" />
          {/* Gills */}
          <ellipse cx="112" cy="62" rx="54" ry="8" fill="#fde68a" stroke="#92400e" strokeWidth="1.6" />
          {/* Spores falling */}
          {[80, 92, 134, 146].map((x) => (
            <circle key={x} cx={x} cy="78" r="2" fill="#78350f" />
          ))}
          <text x="174" y="46" fontSize="12" fontWeight="900" fill="#78350f">蕈傘</text>
          <text x="174" y="72" fontSize="12" fontWeight="900" fill="#92400e">菌褶</text>
          <text x="32" y="88" fontSize="12" fontWeight="900" fill="#92400e">蕈柄</text>
          <text x="174" y="114" fontSize="11.5" fontWeight="900" fill="#78350f">菌絲</text>
          <text x="112" y="138" textAnchor="middle" fontSize="14" fontWeight="900" fill="#0f172a">蕈類（香菇／靈芝）</text>
          <text x="112" y="157" textAnchor="middle" fontSize="12" fontWeight="700" fill="#92400e">多細胞・傘狀菌絲體</text>
          <text x="112" y="173" textAnchor="middle" fontSize="12" fontWeight="700" fill="#64748b">以孢子繁殖</text>
        </g>
      </svg>
    </div>
  );
}

/**
 * 5. Stage 8: Plant Kingdom Dichotomous Flowchart (Fig 3-25) + Gymnosperm vs Angiosperm Seed Cross-Section (Fig 3-29).
 */
export function PlantDichotomyAndSeedSVG() {
  return (
    <div className="space-y-4">
      {/* Part A: Fig 3-25 Dichotomous Tree */}
      <div className="bg-white rounded-2xl p-4 border border-green-100">
        <svg viewBox="0 0 740 236" className="w-full h-auto" role="img" aria-label="植物界二分特徵分流圖（對齊圖 3-25）">
          <rect x="0" y="0" width="740" height="236" rx="14" fill="#f0fdf4" />
          <text x="370" y="24" textAnchor="middle" fontSize="14" fontWeight="900" fill="#14532d">
            植物界四大類二分特徵檢索圖（對齊課本圖 3-25）
          </text>

          {/* Root */}
          <rect x="20" y="88" width="94" height="44" rx="12" fill="#15803d" />
          <text x="67" y="115" textAnchor="middle" fontSize="14" fontWeight="900" fill="#ffffff">植物界</text>

          {/* Split 1: Vascular tissue */}
          <path d="M114 110 L152 110 M152 60 L152 152 M152 60 L192 60 M152 152 L192 152" fill="none" stroke="#15803d" strokeWidth="2.4" />
          <rect x="192" y="42" width="140" height="36" rx="10" fill="#ffffff" stroke="#16a34a" strokeWidth="2" />
          <text x="262" y="65" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#166534">無維管束 → 蘚苔</text>

          <rect x="192" y="134" width="104" height="36" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
          <text x="244" y="157" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#14532d">有維管束</text>

          {/* Split 2: Seeds */}
          <path d="M296 152 L332 152 M332 108 L332 184 M332 108 L368 108 M332 184 L368 184" fill="none" stroke="#15803d" strokeWidth="2.4" />
          <rect x="368" y="90" width="144" height="36" rx="10" fill="#ffffff" stroke="#0d9488" strokeWidth="2" />
          <text x="440" y="113" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#115e59">無種子 → 蕨類</text>

          <rect x="368" y="166" width="96" height="36" rx="10" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
          <text x="416" y="189" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#14532d">有種子</text>

          {/* Split 3: Fruit */}
          <path d="M464 184 L496 184 M496 146 L496 204 M496 146 L526 146 M496 204 L526 204" fill="none" stroke="#15803d" strokeWidth="2.4" />
          <rect x="526" y="128" width="194" height="36" rx="10" fill="#fffbeb" stroke="#d97706" strokeWidth="2" />
          <text x="623" y="151" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#92400e">無果實（裸露）→ 裸子</text>

          <rect x="526" y="184" width="194" height="36" rx="10" fill="#fff1f2" stroke="#e11d48" strokeWidth="2" />
          <text x="623" y="207" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#be123c">有果實包覆 → 被子</text>

          {/* Scientific rigor disclaimer inside SVG */}
          <rect x="352" y="42" width="368" height="34" rx="8" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.5" />
          <text x="536" y="64" textAnchor="middle" fontSize="12" fontWeight="800" fill="#92400e">
            📌 此為幫助辨認的分類工具，不代表演化順序
          </text>
        </svg>
      </div>

      {/* Part B: Fig 3-29 Seed Cross-Section Comparison */}
      <div className="bg-white rounded-2xl p-4 border border-green-100">
        <svg viewBox="0 0 740 192" className="w-full h-auto" role="img" aria-label="裸子植物與被子植物種子包覆剖面比較圖（對齊圖 3-29）">
          <rect x="0" y="0" width="740" height="192" rx="14" fill="#f8fafc" />
          <text x="370" y="24" textAnchor="middle" fontSize="14" fontWeight="900" fill="#0f172a">
            裸子植物 vs 被子植物：種子構造剖面對照（對齊課本圖 3-29）
          </text>

          {/* Left: Gymnosperm pine cone scale */}
          <g transform="translate(20, 38)">
            <rect width="340" height="140" rx="12" fill="#fffbeb" stroke="#fcd34d" strokeWidth="1.8" />
            {/* Cone axis and scales */}
            <rect x="86" y="28" width="16" height="90" rx="6" fill="#92400e" />
            <path d="M88 52 L42 38 L46 54 L88 64 Z" fill="#b45309" stroke="#78350f" strokeWidth="1.5" />
            <path d="M88 78 L36 72 L40 88 L88 92 Z" fill="#b45309" stroke="#78350f" strokeWidth="1.5" />
            <path d="M100 52 L148 38 L144 54 L100 64 Z" fill="#b45309" stroke="#78350f" strokeWidth="1.5" />
            <path d="M100 78 L154 72 L150 88 L100 92 Z" fill="#b45309" stroke="#78350f" strokeWidth="1.5" />
            {/* Exposed seeds on scales */}
            <ellipse cx="120" cy="48" rx="9" ry="5.5" fill="#fde047" stroke="#854d0e" strokeWidth="1.8" transform="rotate(-16 120 48)" />
            <ellipse cx="122" cy="76" rx="9" ry="5.5" fill="#fde047" stroke="#854d0e" strokeWidth="1.8" transform="rotate(-8 122 76)" />
            {/* Labels */}
            <line x1="128" y1="45" x2="176" y2="38" stroke="#b45309" strokeWidth="1.8" />
            <text x="182" y="42" fontSize="13" fontWeight="900" fill="#92400e">裸露的種子</text>
            <line x1="146" y1="80" x2="176" y2="80" stroke="#78350f" strokeWidth="1.6" />
            <text x="182" y="84" fontSize="12.5" fontWeight="800" fill="#78350f">雌毬果鱗片</text>
            <text x="182" y="112" fontSize="12" fontWeight="800" fill="#b45309">裸子植物：無果實包覆</text>
            <text x="182" y="128" fontSize="11.5" fontWeight="700" fill="#64748b">（松果是毬果，不是果實）</text>
          </g>

          {/* Right: Angiosperm fruit cross-section */}
          <g transform="translate(380, 38)">
            <rect width="340" height="140" rx="12" fill="#fff1f2" stroke="#fda4af" strokeWidth="1.8" />
            {/* Outer fruit */}
            <path d="M96 30 C134 26, 152 60, 140 94 C130 120, 108 126, 96 118 C84 126, 62 120, 52 94 C40 60, 58 26, 96 30 Z" fill="#fb7185" stroke="#be123c" strokeWidth="2.2" />
            {/* Inner flesh */}
            <ellipse cx="96" cy="76" rx="34" ry="34" fill="#ffe4e6" />
            {/* Core + seeds */}
            <ellipse cx="96" cy="76" rx="14" ry="18" fill="#fecdd3" stroke="#e11d48" strokeWidth="1.5" />
            <ellipse cx="91" cy="76" rx="4" ry="7" fill="#78350f" />
            <ellipse cx="101" cy="76" rx="4" ry="7" fill="#78350f" />
            {/* Stem */}
            <path d="M96 30 Q98 18 106 14" fill="none" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
            {/* Labels */}
            <line x1="138" y1="54" x2="176" y2="42" stroke="#be123c" strokeWidth="1.8" />
            <text x="182" y="46" fontSize="13" fontWeight="900" fill="#be123c">果實（包覆種子）</text>
            <line x1="106" y1="76" x2="176" y2="80" stroke="#78350f" strokeWidth="1.8" />
            <text x="182" y="84" fontSize="12.5" fontWeight="800" fill="#78350f">內部種子</text>
            <text x="182" y="112" fontSize="12" fontWeight="800" fill="#be123c">被子植物：種子被果實包覆</text>
            <text x="182" y="128" fontSize="11.5" fontWeight="700" fill="#64748b">（會開花結果，又稱開花植物）</text>
          </g>
        </svg>
      </div>
    </div>
  );
}

/**
 * 6. Stage 10: Arthropod Body Segmentation & Leg-Pair Anatomy SVG (Insects / Arachnids / Crustaceans).
 */
export function ArthropodAnatomySVG() {
  return (
    <div className="bg-white rounded-2xl p-4 border border-amber-200">
      <svg viewBox="0 0 740 248" className="w-full h-auto" role="img" aria-label="節肢動物三類身體分區與步足對數圖解">
        <rect x="0" y="0" width="740" height="248" rx="14" fill="#fffbeb" />
        <text x="370" y="24" textAnchor="middle" fontSize="14" fontWeight="900" fill="#78350f">
          節肢動物身體分區與步足對數圖解（P.101–102 偵探工具圖）
        </text>

        {/* Panel 1: Insect (Ant) - 3 parts, 3 pairs legs */}
        <g transform="translate(18, 40)">
          <rect width="224" height="194" rx="12" fill="#ffffff" stroke="#fde68a" strokeWidth="2" />
          {/* Antennae */}
          <path d="M84 40 L70 22 M100 40 L114 22" stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round" />
          {/* 3 pairs of legs from thorax */}
          <g stroke="#1e293b" strokeWidth="2.4" strokeLinecap="round">
            <path d="M78 72 L44 58 M76 82 L40 82 M78 92 L44 108" />
            <path d="M106 72 L138 58 M108 82 L142 82 M106 92 L138 108" />
          </g>
          {/* Head, Thorax, Abdomen */}
          <circle cx="92" cy="48" r="14" fill="#fde047" stroke="#ca8a04" strokeWidth="2.2" />
          <ellipse cx="92" cy="82" rx="14" ry="18" fill="#fdba74" stroke="#ea580c" strokeWidth="2.2" />
          <ellipse cx="92" cy="122" rx="19" ry="22" fill="#fca5a5" stroke="#dc2626" strokeWidth="2.2" />
          {/* Labels */}
          <text x="148" y="52" fontSize="12" fontWeight="900" fill="#a16207">頭</text>
          <text x="148" y="86" fontSize="12" fontWeight="900" fill="#c2410c">胸（3對足）</text>
          <text x="148" y="126" fontSize="12" fontWeight="900" fill="#b91c1c">腹</text>
          <text x="28" y="64" fontSize="11.5" fontWeight="900" fill="#334155">1</text>
          <text x="24" y="86" fontSize="11.5" fontWeight="900" fill="#334155">2</text>
          <text x="28" y="112" fontSize="11.5" fontWeight="900" fill="#334155">3</text>
          <text x="112" y="166" textAnchor="middle" fontSize="14" fontWeight="900" fill="#0f172a">昆蟲（如螞蟻、衣魚）</text>
          <text x="112" y="184" textAnchor="middle" fontSize="12" fontWeight="800" fill="#047857">頭・胸・腹 3 部分｜3 對步足</text>
        </g>

        {/* Panel 2: Arachnid (Spider) - 2 parts, 4 pairs legs */}
        <g transform="translate(258, 40)">
          <rect width="224" height="194" rx="12" fill="#ffffff" stroke="#fde68a" strokeWidth="2" />
          {/* 4 pairs of legs from cephalothorax */}
          <g stroke="#1e293b" strokeWidth="2.3" strokeLinecap="round">
            <path d="M78 58 L42 36 M76 66 L36 58 M76 74 L36 84 M78 82 L44 106" />
            <path d="M110 58 L144 36 M112 66 L148 58 M112 74 L148 84 M110 82 L142 106" />
          </g>
          {/* Cephalothorax + Abdomen */}
          <ellipse cx="94" cy="70" rx="18" ry="20" fill="#c4b5fd" stroke="#7c3aed" strokeWidth="2.4" />
          <ellipse cx="94" cy="118" rx="24" ry="26" fill="#fda4af" stroke="#e11d48" strokeWidth="2.4" />
          {/* Eyes */}
          <circle cx="88" cy="57" r="2.2" fill="#1e293b" />
          <circle cx="100" cy="57" r="2.2" fill="#1e293b" />
          {/* Labels */}
          <text x="156" y="74" fontSize="12" fontWeight="900" fill="#6d28d9">頭胸部</text>
          <text x="156" y="122" fontSize="12" fontWeight="900" fill="#be123c">腹部</text>
          <text x="26" y="40" fontSize="11.5" fontWeight="900" fill="#334155">1</text>
          <text x="22" y="62" fontSize="11.5" fontWeight="900" fill="#334155">2</text>
          <text x="22" y="88" fontSize="11.5" fontWeight="900" fill="#334155">3</text>
          <text x="28" y="110" fontSize="11.5" fontWeight="900" fill="#334155">4</text>
          <text x="112" y="166" textAnchor="middle" fontSize="14" fontWeight="900" fill="#0f172a">蛛形類（蜘蛛、蟻蛛）</text>
          <text x="112" y="184" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7c3aed">頭胸部＋腹 2 部分｜4 對步足</text>
        </g>

        {/* Panel 3: Crustacean (Crayfish) - 2 parts, 5 pairs legs (1st pair claws) */}
        <g transform="translate(498, 40)">
          <rect width="224" height="194" rx="12" fill="#ffffff" stroke="#fde68a" strokeWidth="2" />
          {/* Long antennae */}
          <path d="M84 42 Q64 22 52 16 M100 42 Q120 22 132 16" fill="none" stroke="#9a3412" strokeWidth="2" />
          {/* Pair 1: Large Chelae (claws) */}
          <path d="M76 54 L54 40 L42 26 M54 40 L46 46" fill="none" stroke="#c2410c" strokeWidth="4" strokeLinecap="round" />
          <path d="M108 54 L130 40 L142 26 M130 40 L138 46" fill="none" stroke="#c2410c" strokeWidth="4" strokeLinecap="round" />
          {/* Pairs 2-5 walking legs */}
          <g stroke="#9a3412" strokeWidth="2.1" strokeLinecap="round">
            <path d="M74 64 L42 58 M74 72 L40 74 M74 80 L42 90 M76 88 L46 104" />
            <path d="M110 64 L142 58 M110 72 L144 74 M110 80 L142 90 M108 88 L138 104" />
          </g>
          {/* Cephalothorax */}
          <ellipse cx="92" cy="70" rx="18" ry="26" fill="#fed7aa" stroke="#c2410c" strokeWidth="2.4" />
          {/* Segmented abdomen + tail */}
          <rect x="78" y="96" width="28" height="12" rx="4" fill="#fb923c" stroke="#c2410c" strokeWidth="1.8" />
          <rect x="80" y="108" width="24" height="11" rx="4" fill="#fb923c" stroke="#c2410c" strokeWidth="1.8" />
          <path d="M80 119 L70 134 L92 130 L114 134 L104 119 Z" fill="#fdba74" stroke="#c2410c" strokeWidth="1.8" />
          {/* Labels */}
          <text x="150" y="34" fontSize="11.5" fontWeight="900" fill="#c2410c">第1對螯足</text>
          <text x="150" y="76" fontSize="12" fontWeight="900" fill="#9a3412">頭胸部</text>
          <text x="150" y="116" fontSize="12" fontWeight="900" fill="#c2410c">腹部</text>
          <text x="26" y="38" fontSize="11" fontWeight="900" fill="#c2410c">1</text>
          <text x="26" y="62" fontSize="11" fontWeight="900" fill="#334155">2</text>
          <text x="24" y="78" fontSize="11" fontWeight="900" fill="#334155">3</text>
          <text x="26" y="94" fontSize="11" fontWeight="900" fill="#334155">4</text>
          <text x="30" y="108" fontSize="11" fontWeight="900" fill="#334155">5</text>
          <text x="112" y="166" textAnchor="middle" fontSize="14" fontWeight="900" fill="#0f172a">甲殼類（螯蝦、螃蟹）</text>
          <text x="112" y="184" textAnchor="middle" fontSize="12" fontWeight="800" fill="#c2410c">頭胸部＋腹｜大多 5 對步足</text>
        </g>
      </svg>
    </div>
  );
}


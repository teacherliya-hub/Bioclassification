import React, { useState } from 'react';
import { Layers, CheckCircle2, AlertCircle } from 'lucide-react';
import { StageProps } from '../types';
import { cn, playFeedbackSound } from '../lib/utils';
import {
  CompleteButton,
  FillInTheBlank,
  FillInTheBlankGroup,
  SectionHeader,
  TaskBadge,
} from '../components/SharedUI';
import { VirusStructureSVG, FiveKingdomsFlowSVG } from '../components/OriginalSVGs';

const KINGDOM_SLOTS = [
  {
    id: 'slot_virus',
    step: '無細胞構造，須在活細胞內才能增殖',
    answer: '病毒（界外）',
    note: '不歸類於五界生物中',
  },
  {
    id: 'slot_monera',
    step: '有細胞構造，但沒有細胞核（缺乏核膜）',
    answer: '原核生物界',
    note: '如細菌與藍菌',
  },
  {
    id: 'slot_plant',
    step: '真核、多細胞、有細胞壁、大多具葉綠體行光合作用',
    answer: '植物界',
    note: '蘚苔、蕨類、裸子、被子植物',
  },
  {
    id: 'slot_fungi',
    step: '真核、有細胞壁、無葉綠體、多由菌絲構成、吸收外界養分',
    answer: '真菌界',
    note: '酵母菌、黴菌、蕈類',
  },
  {
    id: 'slot_animal',
    step: '真核、多細胞、無細胞壁、攝食其他生物獲得養分',
    answer: '動物界',
    note: '無脊椎與脊椎動物',
  },
  {
    id: 'slot_protista',
    step: '真核生物，但不屬於植物界、真菌界或動物界',
    answer: '原生生物界',
    note: '成員形形色色（原生菌類、原生動物、藻類），共同點為不屬以上三界的真核生物',
  },
];

const KINGDOM_OPTIONS = [
  '病毒（界外）',
  '原核生物界',
  '原生生物界',
  '真菌界',
  '植物界',
  '動物界',
];

const SCALE_OPTIONS = [
  '病毒 ＜ 細菌 ≈ 粒線體 ＜ 真核細胞',
  '細菌 ＜ 病毒 ＜ 真核細胞 ＜ 粒線體',
  '粒線體 ＜ 病毒 ＜ 細菌 ＜ 真核細胞',
  '真核細胞 ＜ 細菌 ＜ 病毒 ＜ 粒線體',
];

export default function Stage04FiveKingdoms({ onComplete, onScore }: StageProps) {
  const [blanksDone, setBlanksDone] = useState(false);

  // Required 2: 6-slot classification
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const [slotsOk, setSlotsOk] = useState(false);
  const [wrongSlots, setWrongSlots] = useState<Set<string>>(new Set());

  // Required 3: 115 Scale Question
  const [scaleOk, setScaleOk] = useState(false);
  const [scaleWrong, setScaleWrong] = useState(false);
  const [scaleAttempts, setScaleAttempts] = useState(0);

  const checkSlots = () => {
    const bad = new Set<string>();
    KINGDOM_SLOTS.forEach((s) => {
      if (assignments[s.id] !== s.answer) bad.add(s.id);
    });
    setWrongSlots(bad);
    if (bad.size === 0) {
      playFeedbackSound(true);
      setSlotsOk(true);
      onScore('s4_five_kingdom_slots', true, 1);
    } else {
      playFeedbackSound(false);
      onScore('s4_five_kingdom_slots', false);
    }
  };

  const handleScale = (opt: string) => {
    if (scaleOk) return;
    const next = scaleAttempts + 1;
    setScaleAttempts(next);
    if (opt === SCALE_OPTIONS[0]) {
      playFeedbackSound(true);
      setScaleOk(true);
      setScaleWrong(false);
      onScore('s4_scale_115', true, next);
    } else {
      playFeedbackSound(false);
      setScaleWrong(true);
      onScore('s4_scale_115', false, next);
    }
  };

  const allSlotsFilled = KINGDOM_SLOTS.every((s) => !!assignments[s.id]);
  const allComplete = blanksDone && slotsOk && scaleOk;
  const incompleteTasks: string[] = [];
  if (!blanksDone) incompleteTasks.push('完成五界與病毒課文填空（4 格）');
  if (!slotsOk) incompleteTasks.push('將五界與病毒全部歸位至正確流程槽位（6 格全對）');
  if (!scaleOk) incompleteTasks.push('答對 115 會考微觀尺度對照題');

  return (
    <div className="space-y-8">
      <SectionHeader
        badge="第 4 關｜五界分類系統與病毒（P.76–77 ＋ 115 會考）"
        title="五界總覽與界外神祕客"
        subtitle="由懷塔克（Whittaker）提出、後經其他學者修訂的五界分類系統，加上不屬於五界的病毒。"
        icon={<Layers size={28} />}
        color="text-sky-700"
        bgColor="bg-sky-50 border-sky-200"
      />

      {/* Required 1: Blanks + Virus SVG */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-center gap-2.5">
          <TaskBadge type="required" label="必做 1" />
          <h2 className="text-xl font-black text-slate-900">五界核心分界與病毒構造</h2>
        </div>

        <div className="bg-sky-50/50 rounded-2xl p-5 border border-sky-100">
          <VirusStructureSVG />
          <p className="text-xs text-slate-500 text-center mt-2">
            原創構造示意圖：病毒主要由蛋白質外殼與遺傳物質組成（部分病毒如流感、新型冠狀病毒、HIV 外層還具套膜）。
          </p>
        </div>

        <FillInTheBlankGroup onScore={onScore} onAllCorrect={() => setBlanksDone(true)}>
          <p>
            1. 依據細胞是否具有
            <FillInTheBlank qid="s4_b1" options={['細胞壁', '葉綠體', '細胞核（核膜）']} correct="細胞核（核膜）" />
            ，可將五界生物分成原核生物和真核生物兩大群。
          </p>
          <p>
            2. 在五界生物中，除了
            <FillInTheBlank qid="s4_b2" options={['原生生物界', '真菌界', '原核生物界']} correct="原核生物界" />
            以外，其餘四界皆屬於真核生物。
          </p>
          <p>
            3. 病毒因
            <FillInTheBlank qid="s4_b3" options={['體積太大', '沒有細胞構造', '具有細胞壁']} correct="沒有細胞構造" />
            且無法自行進行代謝，必須進入
            <FillInTheBlank qid="s4_b4" options={['空氣中', '純水中', '活細胞內']} correct="活細胞內" />
            利用細胞內的原料與構造才能增殖，因此不歸類於五界生物中。
          </p>
        </FillInTheBlankGroup>
      </div>

      {/* Required 2: Five Kingdoms + Virus Flowchart Assignment */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5">
          <TaskBadge type="required" label="必做 2" />
          <h2 className="text-xl font-black text-slate-900">五界＋病毒大分類歸位</h2>
        </div>
        <p className="text-sm text-slate-600">
          依循下方分類決策樹的邏輯，把 6 張身分卡放進正確位置：
        </p>

        <FiveKingdomsFlowSVG />

        <div className="space-y-3">
          {KINGDOM_SLOTS.map((slot, idx) => {
            const isBad = wrongSlots.has(slot.id);
            return (
              <div
                key={slot.id}
                className={cn(
                  'p-4 rounded-2xl border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all',
                  slotsOk
                    ? 'bg-emerald-50/70 border-emerald-300'
                    : isBad
                      ? 'bg-rose-50 border-rose-400'
                      : 'bg-slate-50 border-slate-200'
                )}
              >
                <div className="space-y-0.5">
                  <p className="text-sm font-black text-slate-900">
                    {idx + 1}. {slot.step}
                  </p>
                  {slotsOk && <p className="text-xs text-emerald-700 font-medium">{slot.note}</p>}
                </div>
                <select
                  value={assignments[slot.id] || ''}
                  disabled={slotsOk}
                  onChange={(e) => {
                    setAssignments((p) => ({ ...p, [slot.id]: e.target.value }));
                    setWrongSlots((p) => {
                      const next = new Set(p);
                      next.delete(slot.id);
                      return next;
                    });
                  }}
                  className="sm:w-52 p-2.5 rounded-xl bg-white border-2 border-slate-200 font-bold text-sm shrink-0"
                >
                  <option value="">選擇分類...</option>
                  {KINGDOM_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>

        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-950 font-medium">
          💡 <strong>原生生物界小筆記</strong>：原生生物界的成員形形色色，有的會行光合作用、有的不會，有的有細胞壁、有的沒有。牠們的共同點是「<strong>屬於真核生物，但不屬於植物、真菌、動物</strong>」。
        </div>

        {!slotsOk && (
          <div className="flex justify-end">
            <button
              type="button"
              disabled={!allSlotsFilled}
              onClick={checkSlots}
              className="px-7 py-3 rounded-xl bg-sky-700 text-white font-black text-sm hover:bg-sky-800 disabled:bg-slate-200 disabled:text-slate-400"
            >
              確認 6 項歸位
            </button>
          </div>
        )}
      </div>

      {/* Required 3: 115 Scale Question */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5">
          <TaskBadge type="required" label="必做 3" />
          <h2 className="text-xl font-black text-slate-900">微觀尺度對照（115 會考達 B 題）</h2>
        </div>
        <p className="font-bold text-slate-900">
          <strong>一般而言</strong>，下列構造或物體由<strong>小到大</strong>的排列順序何者正確？
        </p>
        <div className="grid sm:grid-cols-2 gap-3">
          {SCALE_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              disabled={scaleOk}
              onClick={() => handleScale(opt)}
              className={cn(
                'p-4 rounded-xl border-2 font-bold text-sm text-left transition-all',
                scaleOk && opt === SCALE_OPTIONS[0]
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-sky-400'
              )}
            >
              {opt} {scaleOk && opt === SCALE_OPTIONS[0] && '✓'}
            </button>
          ))}
        </div>
        {scaleOk && (
          <p className="text-xs font-bold text-emerald-700 flex items-start gap-1.5">
            <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
            <span>
              正確！一般而言病毒約數十至數百奈米（nm），細菌與粒線體約 1～5 μm，真核細胞約 10～30 μm 以上。（補充：少數巨型病毒比某些細菌還大，但大多數病毒比細菌小很多。）
            </span>
          </p>
        )}
        {scaleWrong && (
          <p className="text-xs font-bold text-rose-600 flex items-center gap-1.5">
            <AlertCircle size={15} /> 再想想看：病毒比細胞小非常多，需要電子顯微鏡才能觀察喔！
          </p>
        )}
      </div>

      <CompleteButton onClick={onComplete} isComplete={allComplete} incompleteTasks={incompleteTasks} />
    </div>
  );
}

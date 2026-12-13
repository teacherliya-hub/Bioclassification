import React, { useState } from 'react';
import { Microscope, CheckCircle2 } from 'lucide-react';
import { StageProps } from '../types';
import { cn, playFeedbackSound } from '../lib/utils';
import {
  CompleteButton,
  FillInTheBlank,
  FillInTheBlankGroup,
  SectionHeader,
  TaskBadge,
} from '../components/SharedUI';
import { ProtozoaMovementSVG } from '../components/OriginalSVGs';

const PROTOZOA_ITEMS = [
  { id: 'p1', name: '變形蟲', answer: '偽足', desc: '伸出細胞質流動前進與捕食' },
  { id: 'p2', name: '草履蟲', answer: '纖毛', desc: '體表密布短小的毛狀構造擺動' },
  { id: 'p3', name: '錐蟲', answer: '鞭毛', desc: '寄生人體血液可能引起昏睡病' },
];

const APP_ITEMS = [
  { id: 'a1', name: '乳酸桿菌（原核）', answer: '製作優格（發酵鮮乳）' },
  { id: 'a2', name: '矽藻（單細胞藻類）', answer: '矽藻土吸水杯墊' },
  { id: 'a3', name: '夜光藻（單細胞藻類）', answer: '馬祖、金門藍眼淚（生物發光）' },
  { id: 'a4', name: '石花菜（多細胞藻類）', answer: '提煉洋菜（寒天，可製果凍）' },
  { id: 'a5', name: '昆布（多細胞藻類）', answer: '食用（煮湯、海帶結等）' },
];

const APP_OPTIONS = [
  '製作優格（發酵鮮乳）',
  '矽藻土吸水杯墊',
  '馬祖、金門藍眼淚（生物發光）',
  '提煉洋菜（寒天，可製果凍）',
  '食用（煮湯、海帶結等）',
];

const ALGAE_MYTHS = [
  {
    id: 's5_myth1',
    q: '卡片 A：「藍綠藻」和「念球藻」的名字裡都有「藻」，牠們屬於原生生物界的藻類嗎？',
    options: [
      '是，只要名字裡有「藻」都屬於藻類',
      '不是，牠們沒有細胞核，屬於原核生物界的藍菌',
      '不是，牠們屬於植物界',
    ],
    answer: '不是，牠們沒有細胞核，屬於原核生物界的藍菌',
    explain: '「藍綠藻」是藍菌的舊稱；念球藻與顫藻都缺乏核膜，屬於原核生物界。分類要看細胞構造，不是看名字！',
  },
  {
    id: 's5_myth2',
    q: '卡片 B：昆布（海帶）是大型多細胞、可行光合作用的海洋生物，為什麼不屬於植物界？',
    options: [
      '因為昆布沒有細胞核',
      '因為昆布沒有細胞壁',
      '昆布屬於原生生物界的多細胞藻類，不具植物界的根莖葉等分化構造',
    ],
    answer: '昆布屬於原生生物界的多細胞藻類，不具植物界的根莖葉等分化構造',
    explain: '多細胞藻類（昆布、石花菜）細胞雖有分工合作，但在課本五界系統中歸屬於原生生物界。',
  },
];

export default function Stage05MoneraProtista({ onComplete, onScore }: StageProps) {
  const [blanksDone, setBlanksDone] = useState(false);

  const [protoAns, setProtoAns] = useState<Record<string, string>>({});
  const [appAns, setAppAns] = useState<Record<string, string>>({});
  const [matchDone, setMatchDone] = useState(false);
  const [matchErr, setMatchErr] = useState(false);

  const [mythOk, setMythOk] = useState<Set<string>>(new Set());
  const [mythWrong, setMythWrong] = useState<Set<string>>(new Set());

  const checkMatches = () => {
    const ok1 = PROTOZOA_ITEMS.every((i) => protoAns[i.id] === i.answer);
    const ok2 = APP_ITEMS.every((i) => appAns[i.id] === i.answer);
    if (ok1 && ok2) {
      playFeedbackSound(true);
      setMatchDone(true);
      setMatchErr(false);
      onScore('s5_micro_match', true, 1);
    } else {
      playFeedbackSound(false);
      setMatchErr(true);
      onScore('s5_micro_match', false);
    }
  };

  const pickMyth = (id: string, choice: string, answer: string) => {
    if (mythOk.has(id)) return;
    if (choice === answer) {
      playFeedbackSound(true);
      setMythOk((p) => new Set(p).add(id));
      setMythWrong((p) => {
        const n = new Set(p);
        n.delete(id);
        return n;
      });
      onScore(id, true, 1);
    } else {
      playFeedbackSound(false);
      setMythWrong((p) => new Set(p).add(id));
      onScore(id, false);
    }
  };

  const allMythsOk = mythOk.size === ALGAE_MYTHS.length;
  const allMatchSelected =
    PROTOZOA_ITEMS.every((i) => !!protoAns[i.id]) && APP_ITEMS.every((i) => !!appAns[i.id]);
  const allComplete = blanksDone && matchDone && allMythsOk;

  const incompleteTasks: string[] = [];
  if (!blanksDone) incompleteTasks.push('完成原核與原生生物界課文填空（5 格）');
  if (!matchDone) incompleteTasks.push('完成原生動物運動構造與生活應用配對（共 8 項全對）');
  if (!allMythsOk) incompleteTasks.push('完成「名字裡的藻」迷思雙卡（2 題）');

  return (
    <div className="space-y-8">
      <SectionHeader
        badge="第 5 關｜3-3 原核與原生生物界（P.80–83）"
        title="原核與原生生物界"
        subtitle="認識缺乏核膜的原核生物（細菌與藍菌），以及真核生物中最多樣化的原生生物界。"
        icon={<Microscope size={28} />}
        color="text-cyan-700"
        bgColor="bg-cyan-50 border-cyan-200"
      />

      {/* Required 1: Blanks */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5">
          <TaskBadge type="required" label="必做 1" />
          <h2 className="text-xl font-black text-slate-900">課文重點填空</h2>
        </div>
        <FillInTheBlankGroup onScore={onScore} onAllCorrect={() => setBlanksDone(true)}>
          <p>
            1. 原核生物細胞體積微小且具有細胞壁，遺傳物質位於細胞質中，缺乏
            <FillInTheBlank qid="s5_b1" options={['細胞膜', '核膜', '細胞質']} correct="核膜" />
            包裹（未形成細胞核）。
          </p>
          <p>
            2. 藍菌（如念球藻、顫藻）沒有細胞核，也沒有
            <FillInTheBlank qid="s5_b2" options={['細胞壁', '細胞膜', '葉綠體']} correct="葉綠體" />
            ，但含有
            <FillInTheBlank qid="s5_b3" options={['葉綠素', '菌絲', '偽足']} correct="葉綠素" />
            及其他色素，可行光合作用製造養分。
          </p>
          <p>
            3. 原生生物依獲得養分方式分為原生菌類（如黏菌）、原生動物及
            <FillInTheBlank qid="s5_b4" options={['細菌', '真菌', '藻類']} correct="藻類" />
            三大類；其中藻類
            <FillInTheBlank qid="s5_b5" options={['全部', '絕不', '大多']} correct="大多" />
            含有葉綠素，可行光合作用。
          </p>
        </FillInTheBlankGroup>
      </div>

      {/* Required 2: Movement & Life App Match */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-center gap-2.5">
          <TaskBadge type="required" label="必做 2" />
          <h2 className="text-xl font-black text-slate-900">顯微鏡運動構造 ＆ 生活應用配對</h2>
        </div>

        <ProtozoaMovementSVG />

        <div className="grid md:grid-cols-2 gap-6">
          {/* Protozoa movement */}
          <div className="p-5 rounded-2xl bg-cyan-50/60 border border-cyan-200 space-y-3">
            <h3 className="font-black text-cyan-900 text-base">組 A：原生動物運動構造（圖 3-20）</h3>
            {PROTOZOA_ITEMS.map((item) => (
              <div key={item.id} className="bg-white p-3.5 rounded-xl border border-cyan-100 flex items-center justify-between gap-3">
                <div>
                  <p className="font-black text-slate-800 text-sm">{item.name}</p>
                  <p className="text-xs text-slate-500">{item.desc}</p>
                </div>
                <select
                  value={protoAns[item.id] || ''}
                  disabled={matchDone}
                  onChange={(e) => {
                    setProtoAns((p) => ({ ...p, [item.id]: e.target.value }));
                    setMatchErr(false);
                  }}
                  className="p-2 rounded-lg border-2 border-slate-200 font-bold text-sm"
                >
                  <option value="">選擇構造</option>
                  {['偽足', '纖毛', '鞭毛'].map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </div>
            ))}
            <div className="p-3 rounded-xl bg-white/90 border border-cyan-200 text-xs text-slate-600">
              🔬 <strong>延伸知識｜眼蟲（P.82）</strong>：有紅色眼點感光、以鞭毛運動，缺乏細胞壁但有葉綠體可行光合作用，介於原生動物與藻類之間。
            </div>
          </div>

          {/* Life applications */}
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <h3 className="font-black text-slate-900 text-base">組 B：日常與生態應用配對（P.80–83）</h3>
            {APP_ITEMS.map((item) => (
              <div key={item.id} className="bg-white p-3 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="font-black text-slate-800 text-sm">{item.name}</span>
                <select
                  value={appAns[item.id] || ''}
                  disabled={matchDone}
                  onChange={(e) => {
                    setAppAns((p) => ({ ...p, [item.id]: e.target.value }));
                    setMatchErr(false);
                  }}
                  className="sm:w-56 p-2 rounded-lg border-2 border-slate-200 font-bold text-xs"
                >
                  <option value="">選擇應用...</option>
                  {APP_OPTIONS.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>

        {!matchDone ? (
          <div className="flex items-center justify-between gap-4">
            {matchErr ? (
              <p className="text-xs font-bold text-rose-600">有幾項配對不正確喔！請對照課本 P.80–83 再檢查一下。</p>
            ) : (
              <span />
            )}
            <button
              type="button"
              disabled={!allMatchSelected}
              onClick={checkMatches}
              className="px-7 py-3 rounded-xl bg-cyan-700 text-white font-black text-sm hover:bg-cyan-800 disabled:bg-slate-200 disabled:text-slate-400"
            >
              確認全部配對
            </button>
          </div>
        ) : (
          <p className="text-xs font-black text-emerald-700 flex items-center gap-1.5">
            <CheckCircle2 size={16} /> 8 項運動構造與生活應用配對全部正確！
          </p>
        )}
      </div>

      {/* Required 3: Algae Name Myth Cards */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5">
          <TaskBadge type="required" label="必做 3" />
          <h2 className="text-xl font-black text-slate-900">「名字裡的藻」迷思破除雙卡</h2>
        </div>
        <div className="space-y-4">
          {ALGAE_MYTHS.map((m) => {
            const ok = mythOk.has(m.id);
            const bad = mythWrong.has(m.id);
            return (
              <div key={m.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <p className="font-bold text-slate-900">{m.q}</p>
                <div className="space-y-2">
                  {m.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      disabled={ok}
                      onClick={() => pickMyth(m.id, opt, m.answer)}
                      className={cn(
                        'w-full text-left px-4 py-3 rounded-xl border-2 text-sm font-bold transition-all',
                        ok && opt === m.answer
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-cyan-400'
                      )}
                    >
                      {opt} {ok && opt === m.answer && '✓'}
                    </button>
                  ))}
                </div>
                {ok && <p className="text-xs font-bold text-emerald-700">✓ {m.explain}</p>}
                {bad && <p className="text-xs font-bold text-rose-600">再想想看細胞有沒有細胞核，以及課本如何區分藻類與植物！</p>}
              </div>
            );
          })}
        </div>
      </div>

      <CompleteButton onClick={onComplete} isComplete={allComplete} incompleteTasks={incompleteTasks} />
    </div>
  );
}

import React, { useState } from 'react';
import { Flower2, CheckCircle2 } from 'lucide-react';
import { StageProps } from '../types';
import { cn, playFeedbackSound } from '../lib/utils';
import {
  CompleteButton,
  DisclaimerBanner,
  FillInTheBlank,
  FillInTheBlankGroup,
  OptionalBonusBox,
  SectionHeader,
  TaskBadge,
} from '../components/SharedUI';
import { MonocotDicotSVG } from '../components/OriginalSVGs';

const P95_TRAITS = ['根', '莖', '葉', '花粉（管）', '毬果', '花', '果實', '種子'];
const P95_EXPECTED: Record<string, string[]> = {
  蘚苔植物: [],
  蕨類植物: ['根', '莖', '葉'],
  裸子植物: ['根', '莖', '葉', '花粉（管）', '毬果', '種子'],
  被子植物: ['根', '莖', '葉', '花粉（管）', '花', '果實', '種子'],
};

const MONO_DI_QUIZ = [
  {
    id: 's8_md1',
    q: '1. 觀察某開花植物（如百合）：種子有 1 片子葉、花瓣 6 片（3 的倍數）、葉脈為平行脈、莖維管束呈散生排列。該植物屬於？',
    options: ['單子葉植物', '雙子葉植物', '裸子植物'],
    answer: '單子葉植物',
  },
  {
    id: 's8_md2',
    q: '2. 觀察某開花植物（如朱槿／向日葵）：種子有 2 片子葉、花瓣 5 片、葉脈為網狀脈、莖維管束呈環狀排列。該植物屬於？',
    options: ['單子葉植物', '雙子葉植物', '蕨類植物'],
    answer: '雙子葉植物',
  },
  {
    id: 's8_md3',
    q: '3. 【114 會考達 B 題串聯】在雙子葉植物莖的橫切面中，維管束呈環狀排列。若想偵測蒸散作用時水分向上運輸的速率，探針應放在維管束哪一側？',
    options: ['內側的木質部（口訣：內木水、外韌養）', '外側的韌皮部', '最外層的表皮角質層'],
    answer: '內側的木質部（口訣：內木水、外韌養）',
  },
];

const SEED_MYTHS = [
  {
    id: 's8_opt1',
    q: 'Q1：銀杏的葉子像扇子、不是針狀，它是裸子植物還是被子植物？',
    options: ['裸子植物（判斷依據是種子有無果實包覆，不是葉形）', '被子植物（因為葉子不是針狀）'],
    answer: '裸子植物（判斷依據是種子有無果實包覆，不是葉形）',
  },
  {
    id: 's8_opt2',
    q: 'Q2：松樹的「松果」與銀杏可食用的「白果」，它們是果實嗎？',
    options: [
      '都是果實',
      '都不是！松果是毬果，白果是銀杏的種子（外層肉質是種皮），裸子植物沒有果實',
    ],
    answer: '都不是！松果是毬果，白果是銀杏的種子（外層肉質是種皮），裸子植物沒有果實',
  },
];

export default function Stage08SeedPlants({ onComplete, onScore }: StageProps) {
  const [blanksDone, setBlanksDone] = useState(false);

  // Required 2: P.95 4x8 Matrix
  const [matrix, setMatrix] = useState<Record<string, Set<string>>>({
    蘚苔植物: new Set(),
    蕨類植物: new Set(),
    裸子植物: new Set(),
    被子植物: new Set(),
  });
  const [matrixDone, setMatrixDone] = useState(false);
  const [matrixErr, setMatrixErr] = useState(false);

  // Required 3: Monocot vs Dicot Viewer + 3 multi-trait questions
  const [viewMode, setViewMode] = useState<'monocot' | 'dicot'>('monocot');
  const [mdOk, setMdOk] = useState<Set<string>>(new Set());
  const [mdWrong, setMdWrong] = useState<Set<string>>(new Set());

  // Optional 4: Seed myths (+50)
  const [optMythOk, setOptMythOk] = useState<Set<string>>(new Set());
  const [optAwarded, setOptAwarded] = useState(false);

  const toggleCell = (plant: string, trait: string) => {
    if (matrixDone) return;
    setMatrixErr(false);
    setMatrix((prev) => {
      const nextSet = new Set(prev[plant]);
      if (nextSet.has(trait)) nextSet.delete(trait);
      else nextSet.add(trait);
      return { ...prev, [plant]: nextSet };
    });
  };

  const checkMatrix = () => {
    const ok = Object.entries(P95_EXPECTED).every(([plant, expected]) => {
      const cur = matrix[plant];
      return cur.size === expected.length && expected.every((t) => cur.has(t));
    });
    if (ok) {
      playFeedbackSound(true);
      setMatrixDone(true);
      setMatrixErr(false);
      onScore('s8_p95_matrix', true, 1);
    } else {
      playFeedbackSound(false);
      setMatrixErr(true);
      onScore('s8_p95_matrix', false);
    }
  };

  const pickMd = (id: string, choice: string, answer: string) => {
    if (mdOk.has(id)) return;
    if (choice === answer) {
      playFeedbackSound(true);
      setMdOk((p) => new Set(p).add(id));
      setMdWrong((p) => {
        const n = new Set(p);
        n.delete(id);
        return n;
      });
      onScore(id, true, 1);
    } else {
      playFeedbackSound(false);
      setMdWrong((p) => new Set(p).add(id));
      onScore(id, false);
    }
  };

  const pickOptMyth = (id: string, choice: string, answer: string) => {
    if (optMythOk.has(id)) return;
    if (choice === answer) {
      playFeedbackSound(true);
      const next = new Set(optMythOk).add(id);
      setOptMythOk(next);
      if (next.size === SEED_MYTHS.length && !optAwarded) {
        setOptAwarded(true);
        onScore('s8_opt_myths', 50);
      }
    } else {
      playFeedbackSound(false);
    }
  };

  const mdDone = mdOk.size === MONO_DI_QUIZ.length;
  const allComplete = blanksDone && matrixDone && mdDone;
  const incompleteTasks: string[] = [];
  if (!blanksDone) incompleteTasks.push('完成種子植物課文填空（4 格）');
  if (!matrixDone) incompleteTasks.push('完成課本 P.95 四類植物特徵勾選矩陣');
  if (!mdDone) incompleteTasks.push('完成單／雙子葉綜合判斷題（3 題）');

  return (
    <div className="space-y-8">
      <SectionHeader
        badge="第 8 關｜3-4 植物界・種子植物（P.90–95 ＋ 114 會考）"
        title="種子植物：裸子與被子"
        subtitle="以純構造特徵區分四大類植物，並綜合多項器官特徵辨識單子葉與雙子葉植物。"
        icon={<Flower2 size={28} />}
        color="text-green-700"
        bgColor="bg-green-50 border-green-200"
      />

      <DisclaimerBanner text="📌 本頁的植物特徵分流與矩陣為幫助辨認的「分類工具」，不代表演化順序，四大類植物皆各自適應不同棲地，無高等／低等之分。" />

      {/* Required 1: Blanks */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5">
          <TaskBadge type="required" label="必做 1" />
          <h2 className="text-xl font-black text-slate-900">課文重點填空</h2>
        </div>
        <FillInTheBlankGroup onScore={onScore} onAllCorrect={() => setBlanksDone(true)}>
          <p>
            1. 種子植物授粉時會產生
            <FillInTheBlank qid="s8_b1" options={['花粉管', '孢子囊', '假根']} correct="花粉管" />
            將精子送到胚珠，因此受精過程
            <FillInTheBlank qid="s8_b2" options={['仍必須依靠流水', '不需要外界的水', '完全不需要花粉']} correct="不需要外界的水" />
            作為媒介，可以在較乾燥的陸地環境繁殖。
          </p>
          <p>
            2. 裸子植物（如臺灣二葉松、蘇鐵、紅檜）常見的生殖構造為雌雄
            <FillInTheBlank qid="s8_b3" options={['花朵', '果實', '毬果']} correct="毬果" />
            ，受精後形成的種子裸露在外，沒有被
            <FillInTheBlank qid="s8_b4" options={['種皮', '葉片', '果實']} correct="果實" />
            包覆。
          </p>
        </FillInTheBlankGroup>
      </div>

      {/* Required 2: Fig 3-25 + P.95 Matrix */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5">
          <TaskBadge type="required" label="必做 2" />
          <h2 className="text-xl font-black text-slate-900">課本 P.95 隨堂筆記：植物界特徵勾選矩陣</h2>
        </div>
        <div className="p-4 rounded-2xl bg-green-50/70 border border-green-200 text-xs sm:text-sm text-green-950 font-bold">
          🌲 分類檢索速查（圖 3-25）：無維管束 → <strong>蘚苔</strong> ｜ 有維管束無種子 → <strong>蕨類</strong> ｜ 有種子無果實 → <strong>裸子</strong> ｜ 有種子有果實 → <strong>被子</strong>
        </div>
        <p className="text-sm text-slate-600">
          請依課本 P.95 勾選各類植物具有的構造（提示：蘚苔植物沒有真正的根、莖、葉，所以該列全部空白；裸子植物大多具毬果請勾選）：
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm border border-slate-200 rounded-2xl overflow-hidden text-center">
            <thead className="bg-slate-100 text-slate-700 font-black">
              <tr>
                <th className="p-3 text-left">植物類群</th>
                {P95_TRAITS.map((t) => (
                  <th key={t} className="p-2.5 whitespace-nowrap">{t}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {Object.keys(P95_EXPECTED).map((plant) => (
                <tr key={plant}>
                  <td className="p-3 text-left font-black text-slate-900 whitespace-nowrap">{plant}</td>
                  {P95_TRAITS.map((trait) => {
                    const checked = matrix[plant].has(trait);
                    return (
                      <td key={trait} className="p-2">
                        <button
                          type="button"
                          disabled={matrixDone}
                          onClick={() => toggleCell(plant, trait)}
                          aria-label={`${plant} ${trait}`}
                          className={cn(
                            'w-8 h-8 rounded-lg border-2 font-black transition-all',
                            checked
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'bg-slate-50 border-slate-200 text-transparent hover:border-emerald-400'
                          )}
                        >
                          ✓
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!matrixDone ? (
          <div className="flex items-center justify-between gap-4">
            {matrixErr ? (
              <p className="text-xs font-bold text-rose-600">
                有幾格沒勾對喔！提示：蘚苔 0 格；蕨類只有根莖葉；裸子有根莖葉、花粉(管)、毬果、種子；被子無毬果但有花與果實！
              </p>
            ) : <span />}
            <button
              type="button"
              onClick={checkMatrix}
              className="px-7 py-3 rounded-xl bg-green-700 text-white font-black text-sm hover:bg-green-800 shrink-0"
            >
              確認 P.95 矩陣
            </button>
          </div>
        ) : (
          <p className="text-xs font-black text-emerald-700 flex items-center gap-1.5">
            <CheckCircle2 size={16} /> 課本 P.95 四類植物特徵矩陣完全正確！
          </p>
        )}
      </div>

      {/* Required 3: Monocot vs Dicot Pure Feature Station */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <TaskBadge type="required" label="必做 3" />
            <h2 className="text-xl font-black text-slate-900">單／雙子葉植物特徵對照台（課本 P.94–95 四項特徵）</h2>
          </div>
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setViewMode('monocot')}
              className={cn(
                'px-4 py-1.5 rounded-lg text-xs font-black transition-all',
                viewMode === 'monocot' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'
              )}
            >
              單子葉（玉米、百合、竹子）
            </button>
            <button
              type="button"
              onClick={() => setViewMode('dicot')}
              className={cn(
                'px-4 py-1.5 rounded-lg text-xs font-black transition-all',
                viewMode === 'dicot' ? 'bg-white text-rose-700 shadow-sm' : 'text-slate-500'
              )}
            >
              雙子葉（花生、朱槿、向日葵）
            </button>
          </div>
        </div>

        <MonocotDicotSVG mode={viewMode} />

        <p className="text-xs text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-200">
          💡 <strong>判斷守則</strong>：植物有少數例外（例如部分單子葉植物為網狀脈），因此判斷單／雙子葉時必須<strong>綜合多項特徵</strong>，不可只看單一特徵。
        </p>

        <div className="space-y-4">
          {MONO_DI_QUIZ.map((q) => {
            const ok = mdOk.has(q.id);
            const bad = mdWrong.has(q.id);
            return (
              <div key={q.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <p className="font-bold text-slate-900">{q.q}</p>
                <div className="grid sm:grid-cols-3 gap-2">
                  {q.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      disabled={ok}
                      onClick={() => pickMd(q.id, opt, q.answer)}
                      className={cn(
                        'p-3 rounded-xl border-2 text-xs sm:text-sm font-bold text-left transition-all',
                        ok && opt === q.answer
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-green-400'
                      )}
                    >
                      {opt} {ok && opt === q.answer && '✓'}
                    </button>
                  ))}
                </div>
                {bad && <p className="text-xs font-bold text-rose-600">切換上方對照台再比對一次喔！</p>}
              </div>
            );
          })}
        </div>
      </div>

      {/* Optional Bonus: Seed Myths + Root Extension */}
      <OptionalBonusBox title="選做加分：裸子植物迷思破除（銀杏、松果、白果）" completed={optAwarded}>
        <div className="space-y-4">
          {SEED_MYTHS.map((m) => {
            const ok = optMythOk.has(m.id);
            return (
              <div key={m.id} className="p-4 rounded-2xl bg-white border border-amber-200 space-y-2.5">
                <p className="font-bold text-slate-900 text-sm">{m.q}</p>
                <div className="space-y-2">
                  {m.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      disabled={ok}
                      onClick={() => pickOptMyth(m.id, opt, m.answer)}
                      className={cn(
                        'w-full text-left px-4 py-2.5 rounded-xl border-2 text-xs sm:text-sm font-bold transition-all',
                        ok && opt === m.answer
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-amber-400'
                      )}
                    >
                      {opt} {ok && opt === m.answer && '✓'}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
          <p className="text-xs text-slate-600 bg-white/80 p-3 rounded-xl border border-amber-200">
            📚 <strong>課外延伸小知識（非 114 課本主表項目）</strong>：在根系方面，單子葉植物常見「鬚根」（如玉米、竹子），雙子葉植物常見「軸根（主根明顯）」。
          </p>
        </div>
      </OptionalBonusBox>

      <CompleteButton onClick={onComplete} isComplete={allComplete} incompleteTasks={incompleteTasks} />
    </div>
  );
}

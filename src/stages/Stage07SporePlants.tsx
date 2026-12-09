import React, { useState } from 'react';
import { Sprout, CheckCircle2 } from 'lucide-react';
import { StageProps } from '../types';
import { cn, playFeedbackSound } from '../lib/utils';
import {
  CompleteButton,
  FillInTheBlank,
  FillInTheBlankGroup,
  SectionHeader,
  TaskBadge,
} from '../components/SharedUI';
import { FernAnatomySVG } from '../components/OriginalSVGs';

const FERN_PART_INFO: Record<string, { title: string; detail: string }> = {
  rhizome: {
    title: '地下莖（大多數蕨類）',
    detail: '多數蕨類的莖埋在地下稱為地下莖；少數種類如「筆筒樹」具有直立且高大的地上莖，像樹幹一樣！',
  },
  fiddlehead: {
    title: '捲旋狀幼葉',
    detail: '蕨類新長出的嫩葉常呈問號般的捲旋狀，是辨認蕨類的重要外觀特徵。',
  },
  frond: {
    title: '成熟羽狀複葉',
    detail: '成熟葉片多呈羽狀複葉，可行光合作用製造養分（如鳥巢蕨／山蘇花的嫩葉亦可供食用）。',
  },
  sori: {
    title: '葉背孢子囊堆 → 孢子囊 → 孢子',
    detail: '有些成熟葉片背面可見褐色點狀或條狀的「孢子囊堆」，由許多「孢子囊」聚集而成，內含大量褐色「孢子」成熟後散出繁殖；不同蕨類孢子囊堆排列方式不同，可作為分類依據（實驗 3-2）。',
  },
};

const COMPARE_CARDS = [
  {
    id: 's7_c1',
    q: '1. 蘚苔植物（如地錢、土馬騌）通常體型矮小，最主要的構造原因為何？',
    options: [
      '體表缺乏角質層',
      '沒有維管束，水分與養分只能靠細胞間慢慢傳送，且缺乏支撐',
      '細胞沒有細胞壁',
    ],
    answer: '沒有維管束，水分與養分只能靠細胞間慢慢傳送，且缺乏支撐',
  },
  {
    id: 's7_c2',
    q: '2. 蘚苔植物與蕨類植物多分布在潮溼有水的環境，與下列哪一項生殖構造特徵最相關？',
    options: [
      '不具花粉管，精子必須在水中游動才能與卵結合完成受精',
      '必須靠水流傳播果實與種子',
      '葉片沒有葉綠體',
    ],
    answer: '不具花粉管，精子必須在水中游動才能與卵結合完成受精',
  },
  {
    id: 's7_c3',
    q: '3. 現今人類開採使用的煤炭，大多是由古代哪一類高大植物死亡後深埋地底，經長時間高溫高壓形成？（課本 P.89）',
    options: ['蘚苔植物', '古代的蕨類植物', '單子葉植物'],
    answer: '古代的蕨類植物',
  },
];

export default function Stage07SporePlants({ onComplete, onScore }: StageProps) {
  const [blanksDone, setBlanksDone] = useState(false);

  const [selectedPart, setSelectedPart] = useState<string | null>(null);
  const [inspectedParts, setInspectedParts] = useState<Set<string>>(new Set());

  const [cardOk, setCardOk] = useState<Set<string>>(new Set());
  const [cardWrong, setCardWrong] = useState<Set<string>>(new Set());

  const handleInspect = (partId: string) => {
    setSelectedPart(partId);
    setInspectedParts((prev) => {
      const next = new Set(prev).add(partId);
      if (next.size === 4 && prev.size < 4) {
        playFeedbackSound(true);
        onScore('s7_fern_anatomy', true, 1);
      }
      return next;
    });
  };

  const pickCard = (id: string, choice: string, answer: string) => {
    if (cardOk.has(id)) return;
    if (choice === answer) {
      playFeedbackSound(true);
      setCardOk((p) => new Set(p).add(id));
      setCardWrong((p) => {
        const n = new Set(p);
        n.delete(id);
        return n;
      });
      onScore(id, true, 1);
    } else {
      playFeedbackSound(false);
      setCardWrong((p) => new Set(p).add(id));
      onScore(id, false);
    }
  };

  const anatomyDone = inspectedParts.size === 4;
  const cardsDone = cardOk.size === COMPARE_CARDS.length;
  const allComplete = blanksDone && anatomyDone && cardsDone;

  const incompleteTasks: string[] = [];
  if (!blanksDone) incompleteTasks.push('完成蘚苔與蕨類課文填空（4 格）');
  if (!anatomyDone) incompleteTasks.push(`點擊觀察蕨類構造放大鏡全部 4 個部位（已完成 ${inspectedParts.size}/4）`);
  if (!cardsDone) incompleteTasks.push('完成構造與限制比一比小卡（3 題）');

  return (
    <div className="space-y-8">
      <SectionHeader
        badge="第 7 關｜3-4 植物界・孢子植物（P.87–89、實驗 3-2）"
        title="孢子植物：蘚苔與蕨類"
        subtitle="比較「無維管束」的蘚苔植物與「有維管束」的蕨類植物，觀察構造如何影響生長環境。"
        icon={<Sprout size={28} />}
        color="text-emerald-700"
        bgColor="bg-emerald-50 border-emerald-200"
      />

      {/* Required 1: Blanks */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5">
          <TaskBadge type="required" label="必做 1" />
          <h2 className="text-xl font-black text-slate-900">課文重點填空</h2>
        </div>
        <FillInTheBlankGroup onScore={onScore} onAllCorrect={() => setBlanksDone(true)}>
          <p>
            1. 蘚苔植物（如地錢、土馬騌）體表具有
            <FillInTheBlank qid="s7_b1" options={['角質層', '鱗片', '幾丁質']} correct="角質層" />
            防止水分散失，但缺少
            <FillInTheBlank qid="s7_b2" options={['細胞壁', '葉綠體', '維管束']} correct="維管束" />
            ，也沒有真正的根、莖、葉，植株通常較為矮小。
          </p>
          <p>
            2. 蕨類植物具有維管束與真正的根、莖、葉，其莖
            <FillInTheBlank qid="s7_b3" options={['全部', '大多', '絕不']} correct="大多" />
            埋在地下稱為地下莖（少數如筆筒樹具直立地上莖）。
          </p>
          <p>
            3. 蕨類幼葉多呈捲旋狀，成熟葉多為羽狀複葉，部分葉片背面可見褐色的
            <FillInTheBlank qid="s7_b4" options={['果實', '花粉囊', '孢子囊堆']} correct="孢子囊堆" />
            ，成熟後散出孢子繁殖。
          </p>
        </FillInTheBlankGroup>
      </div>

      {/* Required 2: Interactive Fern Anatomy SVG */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <TaskBadge type="required" label="必做 2" />
            <h2 className="text-xl font-black text-slate-900">蕨類葉背構造放大鏡（原創互動 SVG）</h2>
          </div>
          <span className="text-xs font-black text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
            已觀察 {inspectedParts.size} / 4 個部位
          </span>
        </div>

        <div className="grid md:grid-cols-2 gap-6 items-center">
          <div className="bg-emerald-50/40 rounded-2xl p-4 border border-emerald-100">
            <FernAnatomySVG
              selectedPart={selectedPart}
              onSelectPart={handleInspect}
              inspectedParts={inspectedParts}
            />
            <p className="text-xs text-slate-500 text-center mt-2">
              請點擊圖上 4 個彩色圓點標記，逐一放大觀察！
            </p>
          </div>
          <div className="space-y-4">
            {selectedPart ? (
              <div className="p-5 rounded-2xl bg-emerald-50 border-2 border-emerald-200 space-y-2">
                <h3 className="text-lg font-black text-emerald-900">{FERN_PART_INFO[selectedPart].title}</h3>
                <p className="text-sm text-slate-700 leading-relaxed">{FERN_PART_INFO[selectedPart].detail}</p>
              </div>
            ) : (
              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center text-sm text-slate-500 font-bold">
                👆 點擊左側圖中的任一個構造熱點，查看放大說明！
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              {Object.entries(FERN_PART_INFO).map(([k, v]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => handleInspect(k)}
                  className={cn(
                    'px-3 py-2.5 rounded-xl border text-xs font-black text-left transition-all',
                    inspectedParts.has(k)
                      ? 'bg-emerald-100 border-emerald-400 text-emerald-900'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-400'
                  )}
                >
                  {inspectedParts.has(k) ? '✓ ' : '○ '}
                  {v.title.split('（')[0].split(' →')[0]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Required 3: Structure -> Constraint comparison */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5">
          <TaskBadge type="required" label="必做 3" />
          <h2 className="text-xl font-black text-slate-900">構造與環境限制比一比（3 題）</h2>
        </div>
        <div className="space-y-4">
          {COMPARE_CARDS.map((c) => {
            const ok = cardOk.has(c.id);
            const bad = cardWrong.has(c.id);
            return (
              <div key={c.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <p className="font-bold text-slate-900">{c.q}</p>
                <div className="space-y-2">
                  {c.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      disabled={ok}
                      onClick={() => pickCard(c.id, opt, c.answer)}
                      className={cn(
                        'w-full text-left px-4 py-3 rounded-xl border-2 text-sm font-bold transition-all',
                        ok && opt === c.answer
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-400'
                      )}
                    >
                      {opt} {ok && opt === c.answer && '✓'}
                    </button>
                  ))}
                </div>
                {ok && (
                  <p className="text-xs font-black text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 size={14} /> 正確！
                  </p>
                )}
                {bad && <p className="text-xs font-bold text-rose-600">再對照一下蘚苔與蕨類的構造特徵喔！</p>}
              </div>
            );
          })}
        </div>
      </div>

      <CompleteButton onClick={onComplete} isComplete={allComplete} incompleteTasks={incompleteTasks} />
    </div>
  );
}

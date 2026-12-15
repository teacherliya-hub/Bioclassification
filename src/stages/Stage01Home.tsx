import React, { useState } from 'react';
import { Compass, CheckCircle2, AlertCircle } from 'lucide-react';
import { StageProps } from '../types';
import { getOrganismById } from '../data/organisms';
import { cn, playFeedbackSound } from '../lib/utils';
import { CompleteButton, TaskBadge } from '../components/SharedUI';

const HOME_QUESTIONS = [
  {
    id: 'home_q1',
    q: '海洋中的大型魚類「鯨鯊」，在臺灣常叫「豆腐鯊」，英文叫「whale shark」。這些名稱屬於哪一種名稱，為何容易造成溝通困擾？',
    options: [
      '學名，因為每種生物可以有多個學名',
      '俗名，因為不同地區或語言可能給同一種生物不同名稱',
      '屬名，因為中文和英文拼法不同',
    ],
    answer: '俗名，因為不同地區或語言可能給同一種生物不同名稱',
    explanation: '同種生物常因地域與語言不同而有多個俗名（課本 P.72 圖 3-6）。',
  },
  {
    id: 'home_q2',
    q: '「中杜鵑」是一種鳥類，「玉山杜鵑」是一種植物，兩者的俗名都叫「杜鵑」。這說明了俗名的什麼缺點？',
    options: [
      '不同種的生物可能擁有相同的俗名，容易產生誤解',
      '俗名可以準確代表兩種生物的親緣關係很近',
      '只要俗名相同，就一定屬於同一界',
    ],
    answer: '不同種的生物可能擁有相同的俗名，容易產生誤解',
    explanation: '異種同名會讓人誤會彼此有關，因此科學家需要國際通用的學名（課本 P.72 圖 3-7）。',
  },
  {
    id: 'home_q3',
    q: '「海馬、鯨魚、海帶」這三種常讓人從名字誤會的海洋生物，哪一種在生物分類上真的屬於「魚類」？',
    options: ['海馬', '鯨魚', '海帶'],
    answer: '海馬',
    explanation: '海馬具鰓蓋與鰭，屬於硬骨魚；鯨魚是哺乳類；海帶（昆布）是原生生物界的藻類。',
  },
];

export default function Stage01Home({ onComplete, onScore }: StageProps) {
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [correctIds, setCorrectIds] = useState<Set<string>>(new Set());
  const [wrongIds, setWrongIds] = useState<Set<string>>(new Set());
  const [attempts, setAttempts] = useState<Record<string, number>>({});

  const whaleShark = getOrganismById('whale_shark');
  const cuckoo = getOrganismById('cuckoo');
  const rhododendron = getOrganismById('rhododendron');

  const allPicked = HOME_QUESTIONS.every((q) => !!selected[q.id]);
  const allCorrect = HOME_QUESTIONS.every((q) => correctIds.has(q.id));

  const handleSubmit = () => {
    if (!allPicked) return;
    const nextCorrect = new Set(correctIds);
    const nextWrong = new Set<string>();
    HOME_QUESTIONS.forEach((q) => {
      if (correctIds.has(q.id)) return;
      const nextAttempt = (attempts[q.id] || 0) + 1;
      if (selected[q.id] === q.answer) {
        nextCorrect.add(q.id);
        onScore(q.id, true, nextAttempt);
      } else {
        nextWrong.add(q.id);
        setAttempts((p) => ({ ...p, [q.id]: nextAttempt }));
        onScore(q.id, false, nextAttempt);
      }
    });
    setCorrectIds(nextCorrect);
    setWrongIds(nextWrong);
    playFeedbackSound(nextWrong.size === 0);
  };

  return (
    <div className="space-y-10">
      {/* Hero Banner */}
      <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200 shadow-sm space-y-6">
        <div className="space-y-3 text-center max-w-2xl mx-auto">
          <p className="text-xs font-black tracking-widest uppercase text-emerald-700">
            114 翰林國一下 CH3（3-2～3-5）互動探索
          </p>
          <h1 className="text-4xl sm:text-5xl font-black text-slate-900">
            形形色色的<span className="text-emerald-700">生物分類</span>
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            地球上已知的生物超過數百萬種。這趟 15 關探索將帶你學會林奈二名法、二分法檢索表，並依構造特徵認識五界生物的奧祕！
          </p>
        </div>

        {/* Visual Hook: Common name confusion */}
        <div className="grid sm:grid-cols-3 gap-4 pt-2">
          {[
            { org: whaleShark, tag: '同種異名（圖 3-6）', caption: '鯨鯊＝豆腐鯊＝Whale shark' },
            { org: cuckoo, tag: '異種同名（圖 3-7）', caption: '中杜鵑（動物界・鳥類）' },
            { org: rhododendron, tag: '異種同名（圖 3-7）', caption: '玉山杜鵑（植物界・被子植物）' },
          ].map(({ org, tag, caption }) => (
            <div key={org.id} className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50">
              <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                <img src={org.image} alt={org.name} className="w-full h-full object-contain" />
              </div>
              <div className="p-3.5 space-y-1">
                <span className="text-[11px] font-black text-emerald-700">{tag}</span>
                <p className="text-sm font-black text-slate-800">{caption}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Required Quiz */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-center gap-2.5">
          <TaskBadge type="required" />
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
            <Compass className="text-emerald-600" size={22} /> 第一站：俗名大混亂破冰挑戰
          </h2>
        </div>

        <div className="space-y-6">
          {HOME_QUESTIONS.map((q, idx) => {
            const isOk = correctIds.has(q.id);
            const isBad = wrongIds.has(q.id);
            return (
              <div key={q.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <p className="font-bold text-slate-900 leading-relaxed">
                  {idx + 1}. {q.q}
                </p>
                <div className="space-y-2">
                  {q.options.map((opt) => {
                    const picked = selected[q.id] === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={isOk}
                        onClick={() => {
                          setSelected((p) => ({ ...p, [q.id]: opt }));
                          setWrongIds((p) => {
                            const next = new Set(p);
                            next.delete(q.id);
                            return next;
                          });
                        }}
                        className={cn(
                          'w-full text-left px-4 py-3 rounded-xl border-2 text-sm font-bold transition-all flex items-center justify-between',
                          picked
                            ? isOk
                              ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                              : isBad
                                ? 'bg-rose-50 border-rose-500 text-rose-800 animate-[shake_0.42s_ease-in-out]'
                                : 'bg-sky-50 border-sky-500 text-sky-900'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
                        )}
                      >
                        <span>{opt}</span>
                        {picked && isOk && <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />}
                        {picked && isBad && <AlertCircle size={18} className="text-rose-500 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
                {isOk && <p className="text-xs font-bold text-emerald-700">✓ {q.explanation}</p>}
                {isBad && <p className="text-xs font-bold text-rose-600">再想想看喔！請修正後重新送出。</p>}
              </div>
            );
          })}
        </div>

        {!allCorrect && (
          <div className="flex justify-end">
            <button
              type="button"
              disabled={!allPicked}
              onClick={handleSubmit}
              className={cn(
                'px-8 py-3 rounded-xl font-black transition-all',
                allPicked ? 'bg-slate-900 text-white hover:bg-slate-800 shadow-md' : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              )}
            >
              送出啟程答案
            </button>
          </div>
        )}
      </div>

      <CompleteButton
        onClick={onComplete}
        isComplete={allCorrect}
        incompleteTasks={allCorrect ? [] : ['答對「俗名大混亂」啟程挑戰全部 3 題']}
        label="開始探索生物分類地圖"
      />
    </div>
  );
}

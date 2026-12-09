import React, { useState } from 'react';
import { BarChart2, ArrowRight, CheckCircle2 } from 'lucide-react';
import { COMPARISON_QUESTIONS } from '../data/questionBank';
import { StageProps } from '../types';
import { cn, playFeedbackSound } from '../lib/utils';
import { CompleteButton, SectionHeader, WarningHintCard } from '../components/SharedUI';

export default function Stage13Comparison({ onComplete, onScore }: StageProps) {
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [correctIds, setCorrectIds] = useState<Set<string>>(new Set());
  const [wrongIds, setWrongIds] = useState<Set<string>>(new Set());
  const [attempts, setAttempts] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const allPicked = COMPARISON_QUESTIONS.every((q) => !!selections[q.id]);
  const allCorrect = COMPARISON_QUESTIONS.every((q) => correctIds.has(q.id));

  const handleSubmit = () => {
    if (!allPicked) return;
    setSubmitted(true);
    const nextCorrect = new Set(correctIds);
    const nextWrong = new Set<string>();

    COMPARISON_QUESTIONS.forEach((q) => {
      if (correctIds.has(q.id)) return;
      const nextAttempt = (attempts[q.id] || 0) + 1;
      if (selections[q.id] === q.answer) {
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
    <div className="space-y-8">
      <SectionHeader
        badge="第 13 關｜跨單元統整"
        title="生物分類超級比一比"
        subtitle="10 道跨界與跨門高頻比較題，全部通過唯一性檢核，一次打通整章脈絡！"
        icon={<BarChart2 size={28} />}
        color="text-purple-700"
        bgColor="bg-purple-50 border-purple-200"
      />

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
        {COMPARISON_QUESTIONS.map((q, idx) => {
          const isOk = correctIds.has(q.id);
          const isBad = wrongIds.has(q.id);
          const failCount = attempts[q.id] || 0;

          return (
            <div
              key={q.id}
              className="p-5 rounded-2xl bg-purple-50/40 border border-purple-100 space-y-3"
            >
              <p className="font-black text-slate-900 leading-snug">
                {idx + 1}. {q.question}
              </p>
              <div className="flex flex-wrap gap-2">
                {q.options.map((opt) => {
                  const picked = selections[q.id] === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={isOk}
                      onClick={() => {
                        setSelections((p) => ({ ...p, [q.id]: opt }));
                        setWrongIds((p) => {
                          const n = new Set(p);
                          n.delete(q.id);
                          return n;
                        });
                      }}
                      className={cn(
                        'px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border-2 transition-all text-left',
                        picked
                          ? isOk
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : isBad
                              ? 'bg-rose-500 border-rose-600 text-white animate-[shake_0.42s_ease-in-out]'
                              : 'bg-purple-600 border-purple-700 text-white shadow-sm'
                          : 'bg-white border-purple-200 text-slate-700 hover:border-purple-400'
                      )}
                    >
                      {opt} {picked && isOk && '✓'}
                    </button>
                  );
                })}
              </div>
              {isOk && (
                <p className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 size={14} /> {q.explanation}
                </p>
              )}
              {isBad && failCount < 2 && <p className="text-xs font-bold text-rose-600">再想一想喔！修正後重新送出。</p>}
              {!isOk && failCount >= 2 && q.hint && <WarningHintCard>{q.hint}</WarningHintCard>}
            </div>
          );
        })}

        {!allCorrect && (
          <div className="flex justify-center pt-4">
            <button
              type="button"
              disabled={!allPicked}
              onClick={handleSubmit}
              className={cn(
                'px-10 py-4 rounded-2xl font-black text-lg flex items-center gap-2 transition-all',
                allPicked
                  ? 'bg-purple-600 text-white hover:bg-purple-700 shadow-lg'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              )}
            >
              <span>{submitted && wrongIds.size > 0 ? '修正後重新送出' : '送出超級比一比'}</span>
              <ArrowRight size={20} />
            </button>
          </div>
        )}
      </div>

      <CompleteButton
        onClick={onComplete}
        isComplete={allCorrect}
        incompleteTasks={allCorrect ? [] : ['答對全部 10 題「生物分類超級比一比」']}
      />
    </div>
  );
}

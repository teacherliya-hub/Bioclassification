import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Trophy, ChevronRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { FINAL_QUESTIONS } from '../data/questionBank';
import { StageProps } from '../types';
import { cn, playFeedbackSound } from '../lib/utils';
import { ScientificText, WarningHintCard } from '../components/SharedUI';

export default function Stage14Final({ onComplete, onScore }: StageProps) {
  const [step, setStep] = useState(0);
  const [attempts, setAttempts] = useState<Record<number, number>>({});
  const [wrongChoices, setWrongChoices] = useState<string[]>([]);
  const [justSolved, setJustSolved] = useState(false);

  const isFinished = step >= FINAL_QUESTIONS.length;

  const handlePick = (opt: string) => {
    if (justSolved || wrongChoices.includes(opt)) return;
    const current = FINAL_QUESTIONS[step];
    const nextAttempt = (attempts[step] || 0) + 1;

    if (opt === current.answer) {
      playFeedbackSound(true);
      onScore(current.id, true, nextAttempt);
      setJustSolved(true);
    } else {
      playFeedbackSound(false);
      setWrongChoices((p) => [...p, opt]);
      setAttempts((p) => ({ ...p, [step]: nextAttempt }));
      onScore(current.id, false, nextAttempt);
    }
  };

  const goNext = () => {
    setJustSolved(false);
    setWrongChoices([]);
    const nextStep = step + 1;
    setStep(nextStep);
    if (nextStep >= FINAL_QUESTIONS.length) {
      confetti({ particleCount: 180, spread: 90, origin: { y: 0.55 } });
    }
  };

  if (isFinished) {
    return (
      <motion.div
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="text-center bg-white p-10 sm:p-12 rounded-3xl shadow-xl border border-amber-200 max-w-2xl mx-auto space-y-6"
      >
        <Trophy size={76} className="mx-auto text-amber-500" />
        <div className="space-y-2">
          <p className="text-xs font-black uppercase tracking-widest text-amber-600">榮譽成就解鎖</p>
          <h1 className="text-4xl font-black text-slate-900">生物分類大師</h1>
          <p className="text-slate-600">
            恭喜完成 10 題會考情境總評量！你已經掌握二名法、檢索表與五界分類核心觀念。
          </p>
        </div>

        <div className="bg-amber-50 p-6 rounded-2xl border-2 border-amber-200 inline-block">
          <p className="text-amber-900 font-black text-2xl">🥇 官方認證生物分類大師 🥇</p>
          <p className="text-xs text-amber-700 mt-1">已可解鎖：上傳積分與兩款 60 秒街機排行榜！</p>
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={onComplete}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-10 py-4 rounded-2xl font-black text-lg shadow-lg transition-all active:scale-95 inline-flex items-center gap-2"
          >
            <span>前往上傳積分（同步解鎖雙排行榜）</span>
            <ChevronRight size={20} />
          </button>
        </div>
      </motion.div>
    );
  }

  const current = FINAL_QUESTIONS[step];
  const failCount = attempts[step] || 0;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex justify-between items-center px-1">
        <div>
          <p className="text-xs font-black text-amber-600 uppercase tracking-widest">第 14 關｜會考情境總評量</p>
          <p className="text-sm font-black text-slate-700">
            進度第 {step + 1} / {FINAL_QUESTIONS.length} 題（出處：{current.source}）
          </p>
        </div>
        <div className="w-32 h-2.5 bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-amber-500 transition-all duration-300"
            style={{ width: `${((step + (justSolved ? 1 : 0)) / FINAL_QUESTIONS.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="bg-white p-7 sm:p-9 rounded-3xl shadow-sm border border-slate-200 space-y-6">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 leading-relaxed">
          <ScientificText text={current.question} />
        </h2>

        <div className="space-y-3">
          {current.options.map((opt, idx) => {
            const isBad = wrongChoices.includes(opt);
            const isCorrectShown = justSolved && opt === current.answer;
            return (
              <button
                key={opt}
                type="button"
                disabled={isBad || justSolved}
                onClick={() => handlePick(opt)}
                className={cn(
                  'w-full text-left px-5 py-4 rounded-2xl border-2 font-bold text-sm sm:text-base transition-all flex items-center gap-3.5',
                  isCorrectShown
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                    : isBad
                      ? 'bg-rose-50 border-rose-200 text-rose-400 cursor-not-allowed'
                      : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-amber-500 hover:bg-amber-50/50'
                )}
              >
                <span
                  className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center font-black text-sm shrink-0',
                    isCorrectShown
                      ? 'bg-emerald-600 text-white'
                      : isBad
                        ? 'bg-rose-200 text-rose-600'
                        : 'bg-white border border-slate-300 text-slate-700'
                  )}
                >
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="flex-1">
                  <ScientificText text={opt} />
                </span>
                {isCorrectShown && <CheckCircle2 className="text-emerald-600 shrink-0" size={20} />}
                {isBad && <AlertCircle className="text-rose-400 shrink-0" size={18} />}
              </button>
            );
          })}
        </div>

        {!justSolved && failCount === 1 && (
          <p className="text-xs font-bold text-rose-600 text-center">
            答錯囉！再想一想（第一次答對 +100 分，第二次答對 +50 分）
          </p>
        )}

        {!justSolved && failCount >= 2 && current.hint && (
          <WarningHintCard>
            <ScientificText text={current.hint} />
          </WarningHintCard>
        )}

        {justSolved && (
          <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-4">
            <p className="text-sm font-bold text-emerald-950 leading-relaxed">
              ✓ <strong>詳解：</strong><ScientificText text={current.explanation} />
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={goNext}
                className="px-7 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm inline-flex items-center gap-1.5"
              >
                <span>{step === FINAL_QUESTIONS.length - 1 ? '查看總評量結果' : '下一題'}</span>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

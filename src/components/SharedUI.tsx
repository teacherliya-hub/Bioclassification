import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Award,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  Info,
  Lock,
  Sparkles,
  X,
} from 'lucide-react';
import { cn, playFeedbackSound } from '../lib/utils';
import { OrganismCard, ScoreHandler } from '../types';

export function SectionHeader({
  badge,
  title,
  subtitle,
  icon,
  color = 'text-emerald-700',
  bgColor = 'bg-emerald-50 border-emerald-200',
}: {
  badge?: string;
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  color?: string;
  bgColor?: string;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-6 border-b border-slate-200/80">
      <div className={cn('w-14 h-14 rounded-2xl border flex items-center justify-center shrink-0 shadow-sm', bgColor, color)}>
        {icon}
      </div>
      <div className="space-y-1">
        {badge && (
          <p className={cn('text-xs font-black tracking-wider uppercase', color)}>
            {badge}
          </p>
        )}
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900">{title}</h1>
        {subtitle && <p className="text-sm sm:text-base text-slate-600">{subtitle}</p>}
      </div>
    </div>
  );
}

export function TaskBadge({ type, label }: { type: 'required' | 'optional'; label?: string }) {
  if (type === 'required') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-black bg-emerald-700 text-white tracking-wide">
        {label || '必做'}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-black bg-amber-100 text-amber-800 border border-amber-300 tracking-wide">
      <Sparkles size={12} /> {label || '選做加分 +50'}
    </span>
  );
}

export function DisclaimerBanner({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-3 p-4 rounded-2xl bg-sky-50 border border-sky-200 text-sky-900 text-sm font-medium leading-relaxed">
      <Info size={18} className="text-sky-600 shrink-0 mt-0.5" />
      <span>{text}</span>
    </div>
  );
}

export function WarningHintCard({ title = '⚠ 別搞混', children }: { title?: string; children: React.ReactNode }) {
  return (
    <div className="mt-4 p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 text-amber-950 text-sm space-y-1.5 shadow-sm">
      <p className="font-black text-amber-800 flex items-center gap-1.5">
        <AlertTriangle size={16} /> {title}
      </p>
      <div className="text-amber-900 leading-relaxed">{children}</div>
    </div>
  );
}

/**
 * Renders inline *italic* segments as Latin scientific names using the `.scientific-name` class.
 */
export function ScientificText({ text }: { text: string }) {
  const parts = text.split(/(\*[^*]+\*)/g);
  return (
    <>
      {parts.map((part, idx) =>
        part.startsWith('*') && part.endsWith('*') && part.length > 2 ? (
          <em key={idx} className="scientific-name">
            {part.slice(1, -1)}
          </em>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        )
      )}
    </>
  );
}

// --- Fill in the Blank Group (matches bioecosystem2 scoring + sound UX) ---

interface BlankInfo {
  qid: string;
  correct: string;
  onCorrect: () => void;
}

interface BlankGroupContextProps {
  answers: Record<string, string>;
  submitted: boolean;
  isCorrect: (qid: string) => boolean;
  isWrong: (qid: string) => boolean;
  setAnswer: (qid: string, val: string) => void;
  registerBlank: (info: BlankInfo) => void;
}

const BlankGroupContext = createContext<BlankGroupContextProps | null>(null);

export function FillInTheBlankGroup({
  children,
  onScore,
  onAllCorrect,
}: {
  children: React.ReactNode;
  onScore?: ScoreHandler;
  onAllCorrect?: () => void;
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [blanks, setBlanks] = useState<Record<string, BlankInfo>>({});
  const [attempts, setAttempts] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [wrongQids, setWrongQids] = useState<Set<string>>(new Set());
  const [correctQids, setCorrectQids] = useState<Set<string>>(new Set());

  const registerBlank = useCallback((info: BlankInfo) => {
    setBlanks((prev) => {
      if (prev[info.qid]) return prev;
      return { ...prev, [info.qid]: info };
    });
  }, []);

  const setAnswer = (qid: string, val: string) => {
    if (correctQids.has(qid)) return;
    setAnswers((prev) => ({ ...prev, [qid]: val }));
    setWrongQids((prev) => {
      const next = new Set(prev);
      next.delete(qid);
      return next;
    });
  };

  const isCorrect = (qid: string) => correctQids.has(qid);
  const isWrong = (qid: string) => wrongQids.has(qid);

  const blankList = Object.values(blanks);
  const allAnswered = blankList.length > 0 && blankList.every((b) => !!answers[b.qid]);
  const isAllCorrect = blankList.length > 0 && blankList.every((b) => correctQids.has(b.qid));

  useEffect(() => {
    if (isAllCorrect) {
      onAllCorrect?.();
    }
  }, [isAllCorrect, onAllCorrect]);

  const handleSubmit = () => {
    if (!allAnswered) return;
    setSubmitted(true);
    const newWrong = new Set<string>();
    const newCorrect = new Set(correctQids);

    blankList.forEach((b) => {
      if (correctQids.has(b.qid)) return;
      const userAns = answers[b.qid];
      const ok = userAns === b.correct;
      const currentAttempt = (attempts[b.qid] || 0) + 1;

      if (ok) {
        newCorrect.add(b.qid);
        onScore?.(b.qid, true, currentAttempt);
        b.onCorrect();
      } else {
        newWrong.add(b.qid);
        setAttempts((prev) => ({ ...prev, [b.qid]: currentAttempt }));
        onScore?.(b.qid, false, currentAttempt);
      }
    });

    setWrongQids(newWrong);
    setCorrectQids(newCorrect);
    playFeedbackSound(newWrong.size === 0);
  };

  return (
    <BlankGroupContext.Provider
      value={{ answers, submitted, isCorrect, isWrong, setAnswer, registerBlank }}
    >
      <div className="space-y-6">
        <div className="space-y-3 text-base sm:text-lg leading-loose text-slate-800">{children}</div>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100">
          <p className="text-sm font-bold text-slate-500">
            {isAllCorrect ? (
              <span className="text-emerald-600 flex items-center gap-1.5">
                <CheckCircle2 size={18} /> 本區填空已全部正確！
              </span>
            ) : (
              <span>
                填答進度：{Object.keys(answers).filter((k) => !!answers[k]).length} / {blankList.length}
                {submitted && wrongQids.size > 0 && (
                  <span className="ml-2 text-rose-600">（紅框處請再檢視後重新送出）</span>
                )}
              </span>
            )}
          </p>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!allAnswered || isAllCorrect}
            className={cn(
              'px-7 py-3 rounded-xl text-sm sm:text-base font-black transition-all active:scale-95 flex items-center gap-2',
              isAllCorrect
                ? 'bg-emerald-600 text-white cursor-default'
                : allAnswered
                  ? 'bg-slate-900 text-white hover:bg-slate-800 shadow-md'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
            )}
          >
            {isAllCorrect ? '已完成全部填空 ✓' : submitted && wrongQids.size > 0 ? '修正後送出' : '送出填空答案'}
          </button>
        </div>
      </div>
    </BlankGroupContext.Provider>
  );
}

export function FillInTheBlank({
  options,
  correct,
  qid,
  onCorrect,
}: {
  options: string[];
  correct: string;
  qid: string;
  onCorrect?: () => void;
}) {
  const ctx = useContext(BlankGroupContext);
  const stableOnCorrect = useCallback(() => {
    onCorrect?.();
  }, [onCorrect]);

  useEffect(() => {
    if (ctx) {
      ctx.registerBlank({ qid, correct, onCorrect: stableOnCorrect });
    }
  }, [ctx, qid, correct, stableOnCorrect]);

  if (!ctx) return null;

  const val = ctx.answers[qid] || '';
  const ok = ctx.isCorrect(qid);
  const bad = ctx.isWrong(qid);

  return (
    <select
      aria-label={`填空題 ${qid}`}
      value={val}
      disabled={ok}
      onChange={(e) => ctx.setAnswer(qid, e.target.value)}
      className={cn(
        'mx-1.5 my-1 px-3 py-1 rounded-lg border-2 font-bold text-sm sm:text-base transition-all outline-none cursor-pointer',
        ok
          ? 'bg-emerald-50 border-emerald-500 text-emerald-800 cursor-default'
          : bad
            ? 'bg-rose-50 border-rose-500 text-rose-700 animate-[shake_0.42s_ease-in-out]'
            : val
              ? 'bg-sky-50 border-sky-400 text-sky-900'
              : 'bg-slate-50 border-slate-300 text-slate-600 hover:border-slate-400'
      )}
    >
      <option value="">請選擇...</option>
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  );
}

// --- Complete Stage Gate Button ---

export function CompleteButton({
  onClick,
  isComplete,
  incompleteTasks,
  label = '完成本關必做，解鎖下一關',
}: {
  onClick: () => void;
  isComplete: boolean;
  incompleteTasks: string[];
  label?: string;
}) {
  return (
    <div className="pt-6 border-t border-slate-200/80 space-y-4">
      {!isComplete && incompleteTasks.length > 0 && (
        <div className="p-5 rounded-2xl bg-slate-100 border border-slate-200 space-y-2">
          <p className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Lock size={14} /> 尚待完成的必做項目（選做加分不影響解鎖）：
          </p>
          <ul className="space-y-1.5">
            {incompleteTasks.map((t, i) => (
              <li key={i} className="text-sm font-bold text-slate-700 flex items-start gap-2">
                <AlertCircle size={16} className="text-amber-600 shrink-0 mt-0.5" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="flex justify-center">
        <button
          type="button"
          onClick={onClick}
          disabled={!isComplete}
          className={cn(
            'px-10 py-4 rounded-2xl font-black text-lg transition-all flex items-center gap-2',
            isComplete
              ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg shadow-emerald-600/20 hover:scale-[1.02] active:scale-95'
              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
          )}
        >
          {isComplete ? <CheckCircle2 size={22} /> : <Lock size={20} />}
          <span>{label}</span>
          {isComplete && <ChevronRight size={20} />}
        </button>
      </div>
    </div>
  );
}

// --- Optional Bonus Section Wrapper ---

export function OptionalBonusBox({
  title,
  completed,
  children,
}: {
  title: string;
  completed?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-amber-50/60 border border-amber-200 rounded-3xl p-6 sm:p-8 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <TaskBadge type="optional" />
          <h3 className="text-lg sm:text-xl font-black text-slate-900">{title}</h3>
        </div>
        {completed && (
          <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
            <Award size={14} /> 已獲得加分 +50
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

// --- Photo Credits Modal (CC Attribution Compliance) ---

export function PhotoCreditsModal({
  open,
  onClose,
  organisms,
}: {
  open: boolean;
  onClose: () => void;
  organisms: OrganismCard[];
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[120] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="圖片出處與創用 CC 授權清單"
    >
      <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[82vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-black text-slate-900">圖片出處與創用 CC 授權清單</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              本站真實生物照片皆取自 Wikimedia Commons（CC0 / CC BY / CC BY-SA / Public Domain），構造與檢索圖為原創向量 SVG。
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-100 text-slate-500"
            aria-label="關閉視窗"
          >
            <X size={20} />
          </button>
        </div>
        <div className="overflow-y-auto p-6 space-y-2.5">
          {organisms.map((org) => (
            <div
              key={org.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs"
            >
              <div>
                <span className="font-black text-slate-800">{org.name}</span>
                <span className="ml-2 scientific-name text-slate-500">{org.scientificName}</span>
                <p className="text-slate-500 mt-0.5">
                  作者：{org.author} ｜ 授權：<span className="font-bold text-emerald-700">{org.license}</span> ｜ 來源：{org.source}
                </p>
              </div>
              <a
                href={org.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sky-600 hover:underline font-bold shrink-0"
              >
                查看來源 <ExternalLink size={12} />
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

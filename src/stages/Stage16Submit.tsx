import React, { useRef, useState } from 'react';
import { Trophy, CheckCircle2, ChevronRight, Loader2, AlertCircle, Settings2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  getOrCreateSubmissionId,
  SubmissionTracker,
  submitToGas,
} from '../lib/submitToGas';
import { cn } from '../lib/utils';
import { SectionHeader } from '../components/SharedUI';

export default function Stage16Submit({
  score,
  onReset,
}: {
  score: number;
  onReset: () => void;
}) {
  const [className, setClassName] = useState(1);
  const [seatNumber, setSeatNumber] = useState(1);
  const [school, setSchool] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submissionTrackerRef = useRef<SubmissionTracker>({
    fingerprint: null,
    submissionId: null,
  });

  const [showGasConfig, setShowGasConfig] = useState(false);
  const [customGasUrl, setCustomGasUrl] = useState(() => localStorage.getItem('GAS_DEPLOY_URL') || '');

  const handleSaveGasUrl = () => {
    localStorage.setItem('GAS_DEPLOY_URL', customGasUrl.trim());
    setShowGasConfig(false);
    setError(null);
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setError(null);
    try {
      const submissionId = getOrCreateSubmissionId(submissionTrackerRef.current, {
        type: 'score',
        className,
        seatNumber,
        school,
        score,
      });
      await submitToGas(
        {
          type: 'score',
          className,
          seatNumber,
          school,
          score,
          submissionId,
        },
        {
          missingUrlMessage:
            '尚未設定 Google Apps Script 部署網址（VITE_GAS_DEPLOY_URL）。老師可於 Vercel 環境變數或下方設定按鈕填入網址。',
        }
      );
      setSubmitted(true);
      confetti({ particleCount: 140, spread: 70, origin: { y: 0.6 } });
    } catch (err: any) {
      setError(err instanceof Error ? err.message : '成績尚未確認儲存，請再試一次；若持續失敗，請告訴老師。');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="max-w-xl mx-auto text-center bg-white p-10 rounded-3xl shadow-xl border border-emerald-200 space-y-6">
        <div className="w-20 h-20 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 size={46} />
        </div>
        <h2 className="text-3xl font-black text-slate-900">探險總積分上傳成功！</h2>
        <p className="text-slate-600 text-lg">
          {school || '本校'} {className} 班 {seatNumber} 號，你的總分 <strong className="text-emerald-700">{score}</strong> 已紀錄至雲端試算表。
        </p>
        <p className="text-xs text-slate-400">接著可以點選上方「生物歸位戰」或「特徵神探」繼續挑戰 60 秒排行榜！</p>
        <button
          type="button"
          onClick={onReset}
          className="bg-slate-900 text-white px-8 py-3.5 rounded-2xl font-black hover:bg-slate-800"
        >
          清除進度重新探索
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto space-y-8">
      <SectionHeader
        badge="第 15 關｜成績結算（開放式 GAS 架構）"
        title="結算與上傳探險積分"
        subtitle="填寫學校、班級與座號即可上傳至老師的 Google 試算表，不收集真實姓名。"
        icon={<Trophy size={28} />}
        color="text-slate-800"
        bgColor="bg-slate-100 border-slate-300"
      />

      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 space-y-6">
        <div className="text-center pb-4 border-b border-slate-100">
          <p className="text-xs font-black uppercase tracking-widest text-slate-400">本次生物分類探險總積分</p>
          <p className="text-6xl font-black text-emerald-700 mt-2 tabular-nums">{score}</p>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <label className="space-y-1.5 text-sm font-black text-slate-700">
              <span>班級 (1–20)</span>
              <select
                value={className}
                onChange={(e) => setClassName(Number(e.target.value))}
                className="w-full p-3.5 rounded-xl bg-slate-50 border-2 border-slate-200 font-bold"
              >
                {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>{n} 班</option>
                ))}
              </select>
            </label>
            <label className="space-y-1.5 text-sm font-black text-slate-700">
              <span>座號 (1–45)</span>
              <select
                value={seatNumber}
                onChange={(e) => setSeatNumber(Number(e.target.value))}
                className="w-full p-3.5 rounded-xl bg-slate-50 border-2 border-slate-200 font-bold"
              >
                {Array.from({ length: 45 }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>{n} 號</option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1.5 text-sm font-black text-slate-700">
            <span>學校</span>
            <input
              type="text"
              value={school}
              onChange={(e) => setSchool(e.target.value)}
              placeholder="例如：前鎮（不用填國中）"
              className="w-full p-3.5 rounded-xl bg-slate-50 border-2 border-slate-200 font-bold"
            />
          </label>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className={cn(
              'w-full py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-2 transition-all',
              isSubmitting
                ? 'bg-slate-200 text-slate-400'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg active:scale-95'
            )}
          >
            {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <ChevronRight size={20} />}
            <span>{isSubmitting ? '上傳中...' : '確認上傳總積分'}</span>
          </button>

          {error && (
            <p className="text-xs text-rose-600 font-bold flex items-start gap-1.5">
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </p>
          )}
        </div>

        {/* Optional local GAS URL helper for teachers testing before Vercel deploy */}
        <div className="pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setShowGasConfig((v) => !v)}
            className="text-xs font-bold text-slate-400 hover:text-slate-600 flex items-center gap-1.5"
          >
            <Settings2 size={14} /> 教師測試用：本機設定 GAS 網址
          </button>
          {showGasConfig && (
            <div className="mt-3 flex gap-2">
              <input
                type="url"
                value={customGasUrl}
                onChange={(e) => setCustomGasUrl(e.target.value)}
                placeholder="貼上 https://script.google.com/macros/s/.../exec"
                className="flex-1 p-2.5 rounded-xl border border-slate-200 text-xs"
              />
              <button
                type="button"
                onClick={handleSaveGasUrl}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-black"
              >
                儲存
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

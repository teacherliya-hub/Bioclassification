import React, { useEffect, useRef, useState } from 'react';
import { Bot, CheckCircle2, AlertCircle, Loader2, Trophy, Send } from 'lucide-react';
import confetti from 'canvas-confetti';
import { AI_CASES } from '../data/aiCases';
import { gradeClassificationReport, GradeResponse } from '../lib/gemini';
import { loadAIDraft, saveAIDraft } from '../lib/storage';
import {
  getOrCreateSubmissionId,
  SubmissionTracker,
  submitToGas,
} from '../lib/submitToGas';
import { StageProps } from '../types';
import { cn } from '../lib/utils';
import { SectionHeader } from '../components/SharedUI';

export default function Stage15AIChallenge({ onComplete, onScore }: StageProps) {
  const [selectedCaseIdx, setSelectedCaseIdx] = useState(0);
  const currentCase = AI_CASES[selectedCaseIdx];

  const [answer, setAnswer] = useState(() => loadAIDraft(AI_CASES[0].id));
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GradeResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Optional record upload to teacher's AI review sheet
  const [school, setSchool] = useState('');
  const [classNum, setClassNum] = useState(1);
  const [seatNum, setSeatNum] = useState(1);
  const [isSavingRecord, setIsSavingRecord] = useState(false);
  const [recordSaved, setRecordSaved] = useState(false);
  const submissionTrackerRef = useRef<SubmissionTracker>({
    fingerprint: null,
    submissionId: null,
  });

  useEffect(() => {
    setAnswer(loadAIDraft(currentCase.id));
    setResult(null);
    setError(null);
    setRecordSaved(false);
  }, [currentCase.id]);

  const handleAnswerChange = (val: string) => {
    setAnswer(val);
    saveAIDraft(currentCase.id, val);
  };

  const handleGrade = async () => {
    if (!answer.trim() || loading) return;
    setLoading(true);
    setError(null);
    try {
      const data = await gradeClassificationReport(currentCase.id, answer);
      setResult(data);
      if (data.score >= 50) {
        onScore('ai_challenge', data.score);
        confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 } });
      }
    } catch (err: any) {
      setError(err.message || '連線失敗，請稍後再試（作答草稿已保留）。');
    } finally {
      setLoading(false);
    }
  };

  const handleUploadAIRecord = async () => {
    if (!result || isSavingRecord) return;
    setIsSavingRecord(true);
    setError(null);
    try {
      const submissionId = getOrCreateSubmissionId(submissionTrackerRef.current, {
        type: 'ai',
        school,
        className: classNum,
        seatNumber: seatNum,
        caseId: currentCase.id,
        answer,
        score: result.score,
        feedback: result.feedback,
      });
      await submitToGas(
        {
          type: 'ai',
          school,
          className: classNum,
          seatNumber: seatNum,
          caseId: currentCase.id,
          answer,
          score: result.score,
          feedback: result.feedback,
          submissionId,
        },
        {
          missingUrlMessage:
            '尚未設定 GAS 部署網址（VITE_GAS_DEPLOY_URL），無法寫入老師覆核試算表。',
        }
      );
      setRecordSaved(true);
    } catch (err: any) {
      setError(err instanceof Error ? err.message : '成績尚未確認儲存，請再試一次；若持續失敗，請告訴老師。');
    } finally {
      setIsSavingRecord(false);
    }
  };

  return (
    <div className="space-y-8">
      <SectionHeader
        badge="第 15 關｜AI 科學家分類鑑定報告"
        title="AI 終極挑戰：分類與學名綜合判讀"
        subtitle="任選一組固定題庫，手寫你的分類推論與理由，由 Gemini AI 老師依 40/30/15/15 規準即時批改！"
        icon={<Bot size={28} />}
        color="text-indigo-700"
        bgColor="bg-indigo-50 border-indigo-200"
      />

      {/* Case Selector */}
      <div className="flex flex-wrap gap-2">
        {AI_CASES.map((c, idx) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setSelectedCaseIdx(idx)}
            className={cn(
              'px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black border-2 transition-all',
              selectedCaseIdx === idx
                ? 'bg-indigo-600 text-white border-indigo-600 shadow'
                : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
            )}
          >
            {c.title.split('｜')[0]}：{c.title.split('｜')[1]}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6 items-start">
        {/* Left: Data Tables */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6">
          <div className="space-y-2.5">
            <h3 className="font-black text-indigo-900 text-base">{currentCase.tableATitle}</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border border-slate-200 rounded-xl overflow-hidden">
                <thead className="bg-indigo-50 text-indigo-950 font-black">
                  <tr>
                    {currentCase.tableAHeaders.map((h) => (
                      <th key={h} className="p-2 text-left whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {currentCase.tableARows.map((row, idx) => (
                    <tr key={idx}>
                      {row.map((cell, ci) => (
                        <td key={ci} className={cn('p-2', ci === 0 ? 'font-black text-indigo-700' : 'text-slate-700')}>
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="font-black text-indigo-900 text-base">{currentCase.tableBTitle}</h3>
            <div className="grid sm:grid-cols-2 gap-2">
              {currentCase.tableBItems.map((item) => (
                <div key={item.label} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-slate-500">{item.label}</span>
                    {item.extra && <span className="text-[11px] font-bold text-indigo-700">{item.extra}</span>}
                  </div>
                  <p className="font-black text-slate-900 text-sm mt-0.5">{item.common}</p>
                  <p className="scientific-name text-indigo-800 text-sm">
                    {item.genus} {item.epithet}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100 text-xs text-indigo-950 space-y-1">
            <p className="font-black">📊 AI 老師評分規準（滿分 100 分）：</p>
            <p>• 甲～丁 4 種生物歸類正確（40 分）＋ 關鍵構造依據完整（30 分）</p>
            <p>• 正確以「屬名」判斷親緣最近（15 分）＋ 破除種小名相同迷思（15 分）</p>
          </div>
        </div>

        {/* Right: Answer Form + AI Result */}
        <div className="space-y-5">
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-black text-slate-900 text-base">題目要求：</h3>
            <p className="text-sm text-slate-700 leading-relaxed font-medium">{currentCase.promptQuestion}</p>

            <textarea
              value={answer}
              onChange={(e) => handleAnswerChange(e.target.value)}
              placeholder={currentCase.placeholder}
              disabled={loading}
              className="w-full h-52 p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 focus:border-indigo-500 outline-none text-sm text-slate-800 leading-relaxed resize-none"
            />
            <p className="text-[11px] text-slate-400">
              ※ 你的作答文字會自動暫存於瀏覽器，即使遇到網路忙碌也不會遺失。
            </p>

            <button
              type="button"
              onClick={handleGrade}
              disabled={loading || !answer.trim()}
              className={cn(
                'w-full py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-2 transition-all',
                loading || !answer.trim()
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg active:scale-95'
              )}
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={20} /> AI 老師閱卷中（含自動重試保護）...
                </>
              ) : (
                <>
                  <CheckCircle2 size={20} /> 交給 AI 老師評分
                </>
              )}
            </button>

            {error && (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-start gap-2">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {result && (
            <div
              className={cn(
                'p-6 rounded-3xl border-2 space-y-4',
                result.score >= 80
                  ? 'bg-emerald-50 border-emerald-400'
                  : result.score >= 60
                    ? 'bg-amber-50 border-amber-400'
                    : 'bg-rose-50 border-rose-400'
              )}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-black text-slate-500 uppercase">AI 老師閱卷分數</p>
                  <p className="text-4xl font-black text-slate-900">{result.score} 分</p>
                </div>
                {result.score >= 80 && <Trophy size={42} className="text-emerald-600" />}
              </div>
              <p className="text-sm font-bold text-slate-800 leading-relaxed bg-white/80 p-4 rounded-2xl">
                「{result.feedback}」
              </p>

              {/* Save original text + AI grade to teacher review sheet */}
              {!recordSaved ? (
                <div className="p-4 rounded-2xl bg-white/90 border border-slate-200 space-y-3">
                  <p className="text-xs font-black text-slate-700">
                    （選填）傳送本次作答與 AI 評語至老師試算表「AI挑戰紀錄」分頁供覆核：
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={school}
                      onChange={(e) => setSchool(e.target.value)}
                      placeholder="學校"
                      className="p-2 rounded-lg border border-slate-200 text-xs font-bold"
                    />
                    <select
                      value={classNum}
                      onChange={(e) => setClassNum(Number(e.target.value))}
                      className="p-2 rounded-lg border border-slate-200 text-xs font-bold"
                    >
                      {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
                        <option key={n} value={n}>{n} 班</option>
                      ))}
                    </select>
                    <select
                      value={seatNum}
                      onChange={(e) => setSeatNum(Number(e.target.value))}
                      className="p-2 rounded-lg border border-slate-200 text-xs font-bold"
                    >
                      {Array.from({ length: 45 }, (_, i) => i + 1).map((n) => (
                        <option key={n} value={n}>{n} 號</option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={handleUploadAIRecord}
                    disabled={isSavingRecord}
                    className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-black flex items-center justify-center gap-1.5 hover:bg-slate-800 disabled:opacity-50"
                  >
                    {isSavingRecord ? <Loader2 className="animate-spin" size={14} /> : <Send size={14} />}
                    {isSavingRecord ? '上傳中...' : '傳送給老師覆核'}
                  </button>
                </div>
              ) : (
                <p className="text-xs font-black text-emerald-700">✓ 已傳送作答與 AI 評語至老師覆核表！</p>
              )}

              {result.score >= 50 && (
                <div className="pt-1 flex justify-end">
                  <button
                    type="button"
                    onClick={onComplete}
                    className="px-6 py-2.5 rounded-xl bg-indigo-600 text-white font-black text-sm hover:bg-indigo-700"
                  >
                    前往上傳總積分 →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

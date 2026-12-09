import React, { useEffect, useState } from 'react';
import { Trophy, Medal, Award, Loader2, RefreshCw, AlertTriangle } from 'lucide-react';
import { getGasDeployUrl } from '../lib/storage';

interface LeaderboardItem {
  time: string;
  className: string | number;
  seatNumber: string | number;
  school: string;
  score: number;
}

export default function Leaderboard({
  type,
  currentScore,
}: {
  type: 'organism' | 'trait';
  currentScore?: number;
}) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<LeaderboardItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  const fetchLeaderboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const scriptURL = getGasDeployUrl();
      if (!scriptURL) {
        throw new Error('尚未設定 Google Apps Script 部署網址（VITE_GAS_DEPLOY_URL）。');
      }
      const urlWithParams = `${scriptURL}${scriptURL.includes('?') ? '&' : '?'}type=${type}`;
      const response = await fetch(urlWithParams, { method: 'GET' });
      if (!response.ok) throw new Error('與 Google 試算表連線失敗');
      const json = await response.json();
      if (json.status === 'success' && Array.isArray(json.data)) {
        setData(json.data);
      } else {
        throw new Error(json.message || '取得排行榜失敗');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, [type]);

  const getRankIcon = (idx: number) => {
    if (idx === 0) return <Trophy className="text-yellow-500 w-5 h-5" />;
    if (idx === 1) return <Medal className="text-slate-400 w-5 h-5" />;
    if (idx === 2) return <Award className="text-amber-700 w-5 h-5" />;
    return <span className="font-black text-slate-400 text-sm">{idx + 1}</span>;
  };

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-3xl p-5 w-full max-w-lg mt-6 text-left">
      <div className="flex items-center justify-between mb-4 border-b border-slate-200 pb-3">
        <h4 className="text-sm sm:text-base font-black text-slate-800 flex items-center gap-2">
          <Trophy className="text-yellow-500 shrink-0" size={18} />
          <span>{type === 'organism' ? '生物歸位戰' : '特徵神探'} 前十名排行榜</span>
        </h4>
        <button
          type="button"
          onClick={fetchLeaderboard}
          disabled={loading}
          className="text-xs font-black text-slate-500 hover:text-emerald-700 flex items-center gap-1 disabled:opacity-50"
        >
          {loading ? <Loader2 className="animate-spin w-3.5 h-3.5" /> : <RefreshCw className="w-3.5 h-3.5" />}
          <span>重新整理</span>
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-10 gap-2 text-slate-400 text-xs font-bold">
          <Loader2 className="animate-spin text-emerald-600 w-7 h-7" />
          <span>載入排行榜最高分...</span>
        </div>
      ) : error ? (
        <div className="p-4 bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl text-xs space-y-1">
          <p className="font-black flex items-center gap-1.5">
            <AlertTriangle size={14} /> 排行榜尚未連線
          </p>
          <p className="text-slate-600">{error}</p>
        </div>
      ) : data.length === 0 ? (
        <div className="text-center py-8 text-slate-400 text-xs font-bold">
          目前尚未有提交紀錄，快來角逐第一名！
        </div>
      ) : (
        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {data.map((item, idx) => {
            const isMatch = currentScore !== undefined && item.score === currentScore;
            return (
              <div
                key={idx}
                className={`flex items-center justify-between p-3 rounded-xl border text-xs sm:text-sm font-black ${
                  idx < 3 ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-100/60 border-transparent text-slate-700'
                } ${isMatch ? 'ring-2 ring-amber-400 bg-amber-50/70' : ''}`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-7 flex justify-center shrink-0">{getRankIcon(idx)}</div>
                  <div className="flex flex-col">
                    <span className="text-slate-800">{item.school || '未填學校'}</span>
                    <span className="text-[11px] text-slate-500 font-bold">
                      {item.className} 班 {item.seatNumber} 號
                    </span>
                  </div>
                </div>
                <span className="text-emerald-700 font-black text-base">{item.score} 分</span>
              </div>
            );
          })}
        </div>
      )}
      <p className="mt-3 text-[11px] text-slate-400">
        ※ 隱私保護：排行榜僅顯示學校、班級與座號，不收集真實姓名。
      </p>
    </div>
  );
}

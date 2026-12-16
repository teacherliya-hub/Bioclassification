import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Clock, Zap, RefreshCw, Send, Loader2, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  ANIMAL_CATEGORY_COLUMNS,
  ANIMAL_ORGANISMS,
  GAME_ORGANISMS,
  MICRO_PLANT_CATEGORY_COLUMNS,
  MICRO_PLANT_ORGANISMS,
} from '../data/organisms';
import { OrganismCard, ScoreHandler } from '../types';
import { cn, playFeedbackSound } from '../lib/utils';
import {
  getOrCreateSubmissionId,
  resetSubmissionTracker,
  SubmissionTracker,
  submitToGas,
} from '../lib/submitToGas';
import Leaderboard from './Leaderboard';

type Mode = 'all' | 'micro-plant' | 'animal';

export default function OrganismChallengeGame({
  onScore,
}: {
  onScore?: ScoreHandler;
}) {
  const [mode, setMode] = useState<Mode>('all');
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'finished'>('idle');
  const [currentOrganism, setCurrentOrganism] = useState<OrganismCard | null>(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [questionTimeLeft, setQuestionTimeLeft] = useState(5);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; text: string } | null>(null);
  const [spawnKey, setSpawnKey] = useState(0);
  const [questionAttempts, setQuestionAttempts] = useState(0);
  const [incorrectSelections, setIncorrectSelections] = useState<string[]>([]);

  const [classNum, setClassNum] = useState(1);
  const [seatNum, setSeatNum] = useState(1);
  const [school, setSchool] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const gameTimerRef = useRef<number | null>(null);
  const qTimerRef = useRef<number | null>(null);
  const spawnTimeRef = useRef<number>(0);
  const roundNonceRef = useRef<number>(0);
  const submissionTrackerRef = useRef<SubmissionTracker>({
    fingerprint: null,
    submissionId: null,
  });

  const pool = useMemo(() => {
    if (mode === 'micro-plant') return MICRO_PLANT_ORGANISMS;
    if (mode === 'animal') return ANIMAL_ORGANISMS;
    return GAME_ORGANISMS;
  }, [mode]);

  const currentColumns = useMemo(() => {
    if (!currentOrganism) return MICRO_PLANT_CATEGORY_COLUMNS;
    return currentOrganism.group === 'micro-plant' ? MICRO_PLANT_CATEGORY_COLUMNS : ANIMAL_CATEGORY_COLUMNS;
  }, [currentOrganism]);

  const clearTimers = () => {
    if (gameTimerRef.current) window.clearInterval(gameTimerRef.current);
    if (qTimerRef.current) window.clearInterval(qTimerRef.current);
  };

  const spawnNext = (customPool?: OrganismCard[]) => {
    const list = customPool || pool;
    const picked = list[Math.floor(Math.random() * list.length)];
    setCurrentOrganism(picked);
    setQuestionAttempts(0);
    setIncorrectSelections([]);
    setSpawnKey((k) => k + 1);
    spawnTimeRef.current = Date.now();
  };

  const endGame = (finalScore: number) => {
    clearTimers();
    setGameState('finished');
    onScore?.('organism_challenge', finalScore);
    confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 } });
  };

  useEffect(() => {
    if (gameState !== 'playing') {
      clearTimers();
      return;
    }
    gameTimerRef.current = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setScore((s) => {
            endGame(s);
            return s;
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    spawnNext();
    return () => clearTimers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState]);

  useEffect(() => {
    if (gameState !== 'playing' || !currentOrganism) return;
    setQuestionTimeLeft(5);
    if (qTimerRef.current) window.clearInterval(qTimerRef.current);
    qTimerRef.current = window.setInterval(() => {
      setQuestionTimeLeft((prev) => {
        if (prev <= 0.1) {
          if (qTimerRef.current) window.clearInterval(qTimerRef.current);
          setScore((s) => Math.max(0, s - 50));
          setFeedback({ isCorrect: false, text: `逾時 -50（正確：${currentOrganism.category}）` });
          setTimeout(() => {
            setFeedback(null);
            spawnNext();
          }, 550);
          return 0;
        }
        return Number((prev - 0.1).toFixed(1));
      });
    }, 100);
    return () => {
      if (qTimerRef.current) window.clearInterval(qTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState, spawnKey]);

  const startGame = () => {
    roundNonceRef.current += 1;
    resetSubmissionTracker(submissionTrackerRef.current);
    setScore(0);
    setTimeLeft(60);
    setSubmitted(false);
    setError(null);
    setFeedback(null);
    setGameState('playing');
  };

  const handleAnswer = (cat: string) => {
    if (!currentOrganism || gameState !== 'playing' || incorrectSelections.includes(cat)) return;
    const nextAttempt = questionAttempts + 1;
    setQuestionAttempts(nextAttempt);

    if (cat === currentOrganism.category) {
      if (qTimerRef.current) window.clearInterval(qTimerRef.current);
      playFeedbackSound(true);
      let pts = 0;
      if (nextAttempt === 1) {
        const elapsed = (Date.now() - spawnTimeRef.current) / 1000;
        const speedBonus = Math.max(0, Math.floor(1350 * (1 - elapsed / 5)));
        pts = 150 + speedBonus;
      } else if (nextAttempt === 2) {
        pts = 100;
      } else if (nextAttempt === 3) {
        pts = 50;
      }
      setScore((s) => s + pts);
      setFeedback({ isCorrect: true, text: `正確！+${pts}` });
      setTimeout(() => {
        setFeedback(null);
        spawnNext();
      }, 600);
    } else {
      playFeedbackSound(false);
      setIncorrectSelections((prev) => [...prev, cat]);
      setScore((s) => Math.max(0, s - 100));
      if (nextAttempt < 3) {
        setFeedback({ isCorrect: false, text: '不對喔，再試一次 (-100)' });
        setTimeout(() => setFeedback(null), 700);
      } else {
        if (qTimerRef.current) window.clearInterval(qTimerRef.current);
        setFeedback({ isCorrect: false, text: `已達 3 次上限（正解：${currentOrganism.category}）` });
        setTimeout(() => {
          setFeedback(null);
          spawnNext();
        }, 900);
      }
    }
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setError(null);
    try {
      const submissionId = getOrCreateSubmissionId(submissionTrackerRef.current, {
        round: roundNonceRef.current,
        type: 'organism',
        className: classNum,
        seatNumber: seatNum,
        school,
        score,
      });
      await submitToGas({
        type: 'organism',
        className: classNum,
        seatNumber: seatNum,
        school,
        score,
        submissionId,
      });
      setSubmitted(true);
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    } catch (err: any) {
      setError(err instanceof Error ? err.message : '成績尚未確認儲存，請再試一次；若持續失敗，請告訴老師。');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200 min-h-[640px] flex flex-col">
        {/* Header */}
        <div className="bg-slate-900 p-5 text-white flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-red-500 rounded-xl">
              <Zap size={22} />
            </div>
            <div>
              <h2 className="text-xl font-black">生物歸位戰（照片速配）</h2>
              <p className="text-xs text-slate-400">每題 5 秒倒數，總計 60 秒衝榜！</p>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-center">
              <p className="text-[10px] text-slate-400 uppercase font-bold">時間</p>
              <p className={cn('text-2xl font-black tabular-nums flex items-center gap-1', timeLeft < 10 ? 'text-red-400 animate-pulse' : 'text-white')}>
                <Clock size={18} /> {timeLeft}s
              </p>
            </div>
            <div className="text-center">
              <p className="text-[10px] text-amber-300 uppercase font-bold">分數</p>
              <p className="text-2xl font-black text-amber-400 tabular-nums flex items-center gap-1">
                <Trophy size={18} /> {score}
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 bg-slate-50 p-6 flex flex-col justify-center">
          {gameState === 'idle' && (
            <div className="max-w-lg mx-auto text-center space-y-6 py-8">
              <h3 className="text-3xl font-black text-slate-900">準備好接受圖鑑極速考驗了嗎？</h3>
              <p className="text-slate-600">
                看到真實生物照片，在 5 秒內點選正確分類群。答越快速度加分越高，答錯會扣 100 分！
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {([
                  ['all', '全章綜合場（39 種）'],
                  ['micro-plant', '微觀與植物場（19 種）'],
                  ['animal', '動物王國場（20 種）'],
                ] as const).map(([m, label]) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={cn(
                      'px-4 py-2 rounded-xl text-sm font-black border-2 transition-all',
                      mode === m
                        ? 'bg-red-500 text-white border-red-600 shadow'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-red-300'
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={startGame}
                className="bg-slate-900 hover:bg-red-600 text-white px-12 py-4 rounded-2xl font-black text-xl shadow-lg transition-all active:scale-95 inline-flex items-center gap-2"
              >
                開始挑戰 <Zap size={20} />
              </button>
              <div className="flex justify-center">
                <Leaderboard type="organism" />
              </div>
            </div>
          )}

          {gameState === 'playing' && currentOrganism && (
            <div className="space-y-5">
              {/* 5s per-question bar */}
              <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className={cn('h-full transition-all duration-100', questionTimeLeft < 1.8 ? 'bg-red-500' : 'bg-emerald-500')}
                  style={{ width: `${(questionTimeLeft / 5) * 100}%` }}
                />
              </div>

              <div className="grid md:grid-cols-2 gap-6 items-center">
                <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3 text-center">
                  <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-slate-100">
                    <img src={currentOrganism.image} alt={currentOrganism.name} className="w-full h-full object-contain" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-slate-900">{currentOrganism.name}</h3>
                    <p className="text-xs scientific-name text-slate-500">{currentOrganism.scientificName}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-black text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg text-center">
                        {currentColumns.leftTitle}
                      </p>
                      <div className="space-y-1.5">
                        {currentColumns.left.map((cat) => {
                          const isBad = incorrectSelections.includes(cat);
                          return (
                            <button
                              key={cat}
                              type="button"
                              disabled={isBad}
                              onClick={() => handleAnswer(cat)}
                              className={cn(
                                'w-full px-3 py-2.5 rounded-xl border-2 font-black text-xs sm:text-sm text-left transition-all active:scale-95',
                                isBad
                                  ? 'bg-rose-50 border-rose-200 text-rose-400 line-through cursor-not-allowed'
                                  : 'bg-white border-slate-200 text-slate-800 hover:border-red-500 hover:bg-red-50'
                              )}
                            >
                              {cat}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-black text-blue-700 bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-lg text-center">
                        {currentColumns.rightTitle}
                      </p>
                      <div className="space-y-1.5">
                        {currentColumns.right.map((cat) => {
                          const isBad = incorrectSelections.includes(cat);
                          return (
                            <button
                              key={cat}
                              type="button"
                              disabled={isBad}
                              onClick={() => handleAnswer(cat)}
                              className={cn(
                                'w-full px-3 py-2.5 rounded-xl border-2 font-black text-xs sm:text-sm text-left transition-all active:scale-95',
                                isBad
                                  ? 'bg-rose-50 border-rose-200 text-rose-400 line-through cursor-not-allowed'
                                  : 'bg-blue-50/40 border-blue-200/80 text-slate-800 hover:border-red-500 hover:bg-red-50'
                              )}
                            >
                              {cat}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                  <AnimatePresence>
                    {feedback && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className={cn(
                          'p-3 rounded-xl font-black text-center text-sm',
                          feedback.isCorrect ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        )}
                      >
                        {feedback.text}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          )}

          {gameState === 'finished' && (
            <div className="flex flex-col items-center text-center space-y-6 py-4">
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-slate-400">時間到</p>
                <h3 className="text-3xl font-black text-slate-900 mt-1">最終得分</h3>
                <p className="text-6xl font-black text-red-600 mt-2">{score}</p>
              </div>

              {!submitted ? (
                <div className="bg-white p-6 rounded-2xl border border-slate-200 w-full max-w-md space-y-4 text-left">
                  <p className="text-sm font-black text-slate-800 text-center">登錄成績挑戰 Top 10 排行榜</p>
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={classNum}
                      onChange={(e) => setClassNum(Number(e.target.value))}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200 font-bold text-sm"
                    >
                      {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
                        <option key={n} value={n}>{n} 班</option>
                      ))}
                    </select>
                    <select
                      value={seatNum}
                      onChange={(e) => setSeatNum(Number(e.target.value))}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200 font-bold text-sm"
                    >
                      {Array.from({ length: 45 }, (_, i) => i + 1).map((n) => (
                        <option key={n} value={n}>{n} 號</option>
                      ))}
                    </select>
                  </div>
                  <input
                    type="text"
                    value={school}
                    onChange={(e) => setSchool(e.target.value)}
                    placeholder="學校簡稱（例：前鎮）"
                    className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 font-bold text-sm"
                  />
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className="w-full py-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
                    {isSubmitting ? '上傳中...' : '送出成績登榜'}
                  </button>
                  {error && <p className="text-xs text-rose-600 font-bold text-center">{error}</p>}
                </div>
              ) : (
                <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-100 text-emerald-800 font-black text-sm">
                  <CheckCircle2 size={18} /> 成績已上傳至雲端排行榜！
                </div>
              )}

              <button
                type="button"
                onClick={startGame}
                className="px-8 py-3 rounded-xl bg-slate-900 text-white font-black inline-flex items-center gap-2 hover:bg-slate-800"
              >
                <RefreshCw size={18} /> 再玩一次
              </button>

              <Leaderboard type="organism" currentScore={score} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

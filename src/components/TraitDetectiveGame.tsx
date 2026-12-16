import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Clock, Target, Zap, RefreshCw, Send, Loader2, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  ANIMAL_TRAIT_OPTIONS,
  MICRO_PLANT_TRAIT_OPTIONS,
  TRAIT_CLUES,
} from '../data/questionBank';
import { ScoreHandler, TraitClue } from '../types';
import { cn, playFeedbackSound } from '../lib/utils';
import {
  getOrCreateSubmissionId,
  resetSubmissionTracker,
  SubmissionTracker,
  submitToGas,
} from '../lib/submitToGas';
import Leaderboard from './Leaderboard';

type Mode = 'all' | 'micro-plant' | 'animal';

export default function TraitDetectiveGame({
  onScore,
}: {
  onScore?: ScoreHandler;
}) {
  const [mode, setMode] = useState<Mode>('all');
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'finished'>('idle');
  const [currentClue, setCurrentClue] = useState<TraitClue | null>(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; text: string } | null>(null);
  const [questionAttempts, setQuestionAttempts] = useState(0);
  const [incorrectSelections, setIncorrectSelections] = useState<string[]>([]);

  const [classNum, setClassNum] = useState(1);
  const [seatNum, setSeatNum] = useState(1);
  const [school, setSchool] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const timerRef = useRef<number | null>(null);
  const spawnTimeRef = useRef<number>(0);
  const roundNonceRef = useRef<number>(0);
  const submissionTrackerRef = useRef<SubmissionTracker>({
    fingerprint: null,
    submissionId: null,
  });

  const cluePool = useMemo(() => {
    if (mode === 'micro-plant') return TRAIT_CLUES.filter((c) => c.pool === 'micro-plant');
    if (mode === 'animal') return TRAIT_CLUES.filter((c) => c.pool === 'animal');
    return TRAIT_CLUES;
  }, [mode]);

  const currentOptions = useMemo(() => {
    if (!currentClue) return MICRO_PLANT_TRAIT_OPTIONS;
    return currentClue.pool === 'micro-plant' ? MICRO_PLANT_TRAIT_OPTIONS : ANIMAL_TRAIT_OPTIONS;
  }, [currentClue]);

  const nextClue = () => {
    const picked = cluePool[Math.floor(Math.random() * cluePool.length)];
    setCurrentClue(picked);
    setQuestionAttempts(0);
    setIncorrectSelections([]);
    spawnTimeRef.current = Date.now();
  };

  useEffect(() => {
    if (gameState !== 'playing') {
      if (timerRef.current) window.clearInterval(timerRef.current);
      return;
    }
    timerRef.current = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) window.clearInterval(timerRef.current);
          setGameState('finished');
          setScore((s) => {
            onScore?.('trait_challenge', s);
            return s;
          });
          confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 } });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    nextClue();
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState]);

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

  const handleAnswer = (choice: string) => {
    if (!currentClue || gameState !== 'playing' || incorrectSelections.includes(choice)) return;
    const nextAttempt = questionAttempts + 1;
    setQuestionAttempts(nextAttempt);

    if (choice === currentClue.answer) {
      playFeedbackSound(true);
      let pts = 0;
      if (nextAttempt === 1) {
        const elapsed = (Date.now() - spawnTimeRef.current) / 1000;
        const speedBonus = Math.max(0, Math.floor(800 * (1 - elapsed / 12)));
        pts = 200 + speedBonus;
      } else if (nextAttempt === 2) {
        pts = 120;
      } else if (nextAttempt === 3) {
        pts = 60;
      }
      setScore((s) => s + pts);
      setFeedback({ isCorrect: true, text: `正確！+${pts}` });
      setTimeout(() => {
        setFeedback(null);
        nextClue();
      }, 650);
    } else {
      playFeedbackSound(false);
      setIncorrectSelections((prev) => [...prev, choice]);
      setScore((s) => Math.max(0, s - 150));
      if (nextAttempt < 3) {
        setFeedback({ isCorrect: false, text: '不對喔，再想一下 (-150)' });
        setTimeout(() => setFeedback(null), 700);
      } else {
        setFeedback({ isCorrect: false, text: `已達 3 次上限（正解：${currentClue.answer}）` });
        setTimeout(() => {
          setFeedback(null);
          nextClue();
        }, 1000);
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
        type: 'trait',
        className: classNum,
        seatNumber: seatNum,
        school,
        score,
      });
      await submitToGas({
        type: 'trait',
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
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200 min-h-[620px] flex flex-col">
        {/* Header */}
        <div className="bg-slate-900 p-5 text-white flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-orange-500 rounded-xl">
              <Target size={22} />
            </div>
            <div>
              <h2 className="text-xl font-black">特徵神探（線索速配）</h2>
              <p className="text-xs text-slate-400">26 道唯一性檢核線索，60 秒衝榜！</p>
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

        {/* Content */}
        <div className="flex-1 bg-slate-50 p-6 flex flex-col justify-center">
          {gameState === 'idle' && (
            <div className="max-w-lg mx-auto text-center space-y-6 py-8">
              <h3 className="text-3xl font-black text-slate-900">根據構造與生理線索，神速破案！</h3>
              <p className="text-slate-600">
                每一道線索皆已排除例外混淆。速度越快加分越高，答錯扣 150 分！
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {([
                  ['all', '全章綜合場（26 題）'],
                  ['micro-plant', '微觀與植物場（14 題）'],
                  ['animal', '動物王國場（12 題）'],
                ] as const).map(([m, label]) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={cn(
                      'px-4 py-2 rounded-xl text-sm font-black border-2 transition-all',
                      mode === m
                        ? 'bg-orange-500 text-white border-orange-600 shadow'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-orange-300'
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={startGame}
                className="bg-slate-900 hover:bg-orange-600 text-white px-12 py-4 rounded-2xl font-black text-xl shadow-lg transition-all active:scale-95 inline-flex items-center gap-2"
              >
                開始破案 <Zap size={20} />
              </button>
              <div className="flex justify-center">
                <Leaderboard type="trait" />
              </div>
            </div>
          )}

          {gameState === 'playing' && currentClue && (
            <div className="space-y-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentClue.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  className="bg-white rounded-3xl p-8 border border-slate-200 text-center space-y-4 shadow-sm"
                >
                  <span className="inline-block px-3.5 py-1 rounded-full text-xs font-black bg-orange-100 text-orange-800">
                    {currentClue.type}（{currentClue.pool === 'micro-plant' ? '微觀與植物' : '動物王國'}）
                  </span>
                  <p className="text-xl sm:text-2xl font-black text-slate-900 leading-relaxed max-w-2xl mx-auto">
                    {currentClue.text}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {currentOptions.map((opt) => {
                  const isBad = incorrectSelections.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={isBad}
                      onClick={() => handleAnswer(opt)}
                      className={cn(
                        'px-4 py-3.5 rounded-xl border-2 font-black text-sm transition-all active:scale-95',
                        isBad
                          ? 'bg-rose-50 border-rose-200 text-rose-400 line-through cursor-not-allowed'
                          : 'bg-white border-slate-200 text-slate-800 hover:border-orange-500 hover:bg-orange-50'
                      )}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {feedback && (
                <div
                  className={cn(
                    'p-3 rounded-xl font-black text-center text-sm',
                    feedback.isCorrect ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                  )}
                >
                  {feedback.text}
                </div>
              )}
            </div>
          )}

          {gameState === 'finished' && (
            <div className="flex flex-col items-center text-center space-y-6 py-4">
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-slate-400">時間到</p>
                <h3 className="text-3xl font-black text-slate-900 mt-1">最終得分</h3>
                <p className="text-6xl font-black text-orange-600 mt-2">{score}</p>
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
                    className="w-full py-3.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-black flex items-center justify-center gap-2 disabled:opacity-50"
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

              <Leaderboard type="trait" currentScore={score} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

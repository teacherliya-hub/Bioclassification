import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, CheckCircle2, Images, PawPrint, Sparkles } from 'lucide-react';
import { OrganismCard, StageProps } from '../types';
import { cn, playFeedbackSound, shuffleArray } from '../lib/utils';
import { CompleteButton, SectionHeader } from './SharedUI';

export interface CategoryColumns {
  leftTitle: string;
  left: string[];
  rightTitle: string;
  right: string[];
}

export default function ImageMatchRelay({
  title,
  subtitle,
  badge,
  iconType,
  organisms,
  categories,
  optionColumns,
  accentColor,
  qidPrefix,
  onComplete,
  onScore,
}: StageProps & {
  title: string;
  subtitle: string;
  badge: string;
  iconType: 'micro-plant' | 'animal';
  organisms: OrganismCard[];
  categories: string[];
  optionColumns?: CategoryColumns;
  accentColor: string;
  qidPrefix: string;
}) {
  const [queue, setQueue] = useState<OrganismCard[]>(() => shuffleArray(organisms));
  const [clearedCount, setClearedCount] = useState(0);
  const [attemptsMap, setAttemptsMap] = useState<Record<string, number>>({});
  const [drawSeed, setDrawSeed] = useState(0);

  // Spec 0-3: On wrong answer, show correct category + 1-sentence reason (3s or click "我知道了"), then push card to tail
  const [wrongReview, setWrongReview] = useState<{
    card: OrganismCard;
    picked: string;
    countdown: number;
  } | null>(null);
  const [correctToast, setCorrectToast] = useState<string | null>(null);

  const currentCard = queue[0] || null;
  const isFinished = queue.length === 0;

  // Fallback shuffled options only when optionColumns is not specified
  const displayedOptions = useMemo(() => {
    if (optionColumns) return categories;
    return shuffleArray(categories);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categories, optionColumns, drawSeed, currentCard?.id]);

  const dismissWrongAndRequeue = (card: OrganismCard) => {
    setWrongReview(null);
    setQueue((prev) => {
      if (prev.length <= 1) return prev;
      return [...prev.slice(1), card];
    });
    setDrawSeed((s) => s + 1);
  };

  const handleSelect = (choice: string) => {
    if (!currentCard || wrongReview || correctToast) return;
    const prevAttempts = attemptsMap[currentCard.id] || 0;
    const nextAttempt = prevAttempts + 1;

    if (choice === currentCard.category) {
      playFeedbackSound(true);
      onScore(`${qidPrefix}_${currentCard.id}`, true, nextAttempt);
      setCorrectToast(`答對了！${currentCard.name} 屬於「${currentCard.category}」`);
      setTimeout(() => {
        setCorrectToast(null);
        setClearedCount((c) => c + 1);
        setQueue((prev) => prev.slice(1));
        setDrawSeed((s) => s + 1);
      }, 650);
    } else {
      playFeedbackSound(false);
      setAttemptsMap((prev) => ({ ...prev, [currentCard.id]: nextAttempt }));
      onScore(`${qidPrefix}_${currentCard.id}`, false, nextAttempt);
      const cardSnap = currentCard;
      setWrongReview({ card: cardSnap, picked: choice, countdown: 3 });

      let remaining = 3;
      const timer = window.setInterval(() => {
        remaining -= 1;
        if (remaining <= 0) {
          window.clearInterval(timer);
          setWrongReview((cur) => {
            if (cur && cur.card.id === cardSnap.id) {
              setQueue((prev) => (prev.length <= 1 ? prev : [...prev.slice(1), cardSnap]));
              setDrawSeed((s) => s + 1);
              return null;
            }
            return cur;
          });
        } else {
          setWrongReview((cur) => (cur ? { ...cur, countdown: remaining } : null));
        }
      }, 1000);
    }
  };

  return (
    <div className="space-y-8">
      <SectionHeader
        badge={badge}
        title={title}
        subtitle={subtitle}
        icon={iconType === 'micro-plant' ? <Images size={28} /> : <PawPrint size={28} />}
        color={accentColor}
        bgColor={iconType === 'micro-plant' ? 'bg-teal-50 border-teal-200' : 'bg-rose-50 border-rose-200'}
      />

      {isFinished ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-3xl p-10 text-center border border-emerald-200 shadow-sm space-y-4"
        >
          <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
            <Sparkles size={34} />
          </div>
          <h2 className="text-3xl font-black text-slate-900">本區圖鑑全部辨識完成！</h2>
          <p className="text-slate-600 max-w-md mx-auto">
            你已經成功把全部 {organisms.length} 種生物送回正確的分類群，記住這些特徵就能輕鬆應對會考與段考！
          </p>
        </motion.div>
      ) : (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          {/* Progress header */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-black text-slate-700">
              已完成 <span className="text-emerald-700">{clearedCount}</span> / {organisms.length} 種（剩餘 {queue.length} 題）
            </span>
            <div className="w-48 h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${(clearedCount / organisms.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Card + Options */}
          {currentCard && (
            <div className="grid md:grid-cols-2 gap-6 items-start">
              <div className="space-y-3">
                <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 relative">
                  <img
                    src={currentCard.image}
                    alt={currentCard.name}
                    className="w-full h-full object-contain"
                  />
                  <div className="absolute bottom-2 right-2 bg-slate-900/75 text-white text-[10px] px-2.5 py-1 rounded-full backdrop-blur-sm">
                    {currentCard.license} · {currentCard.author}
                  </div>
                </div>
                <div className="flex items-baseline justify-between px-1">
                  <div>
                    <h3 className="text-2xl font-black text-slate-900">{currentCard.name}</h3>
                    <p className="text-xs scientific-name text-slate-500">{currentCard.scientificName}</p>
                  </div>
                  <span className="text-xs font-bold text-slate-400">課本 {currentCard.textbookRef}</span>
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-sm font-black text-slate-600">
                  {optionColumns
                    ? `請依課本順序點選正確分類（左側：${optionColumns.leftTitle}；右側：${optionColumns.rightTitle}）：`
                    : '請點選牠所屬的正確分類（每次重抽會重新排列選項）：'}
                </p>

                {optionColumns ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
                    <div className="space-y-2">
                      <p className="text-xs font-black text-slate-500 bg-slate-100 px-3 py-1.5 rounded-lg text-center">
                        {optionColumns.leftTitle}
                      </p>
                      <div className="space-y-2">
                        {optionColumns.left.map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            disabled={!!wrongReview || !!correctToast}
                            onClick={() => handleSelect(cat)}
                            className={cn(
                              'w-full px-3.5 py-3 rounded-xl border-2 text-left font-bold text-sm transition-all active:scale-95',
                              'bg-slate-50 border-slate-200 text-slate-800 hover:border-emerald-500 hover:bg-emerald-50/70 disabled:opacity-50'
                            )}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <p className="text-xs font-black text-blue-700 bg-blue-50 border border-blue-100 px-3 py-1.5 rounded-lg text-center">
                        {optionColumns.rightTitle}
                      </p>
                      <div className="space-y-2">
                        {optionColumns.right.map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            disabled={!!wrongReview || !!correctToast}
                            onClick={() => handleSelect(cat)}
                            className={cn(
                              'w-full px-3.5 py-3 rounded-xl border-2 text-left font-bold text-sm transition-all active:scale-95',
                              'bg-blue-50/40 border-blue-200/80 text-slate-800 hover:border-blue-500 hover:bg-blue-50 disabled:opacity-50'
                            )}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {displayedOptions.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        disabled={!!wrongReview || !!correctToast}
                        onClick={() => handleSelect(cat)}
                        className={cn(
                          'px-4 py-3.5 rounded-xl border-2 text-left font-bold text-sm transition-all active:scale-95',
                          'bg-slate-50 border-slate-200 text-slate-800 hover:border-emerald-500 hover:bg-emerald-50/70 disabled:opacity-50'
                        )}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}

                <AnimatePresence mode="wait">
                  {correctToast && (
                    <motion.div
                      key="ok"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 font-bold text-sm flex items-center gap-2"
                    >
                      <CheckCircle2 className="text-emerald-600 shrink-0" size={18} />
                      <span>{correctToast}</span>
                    </motion.div>
                  )}

                  {wrongReview && (
                    <motion.div
                      key="wrong"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="p-4 rounded-2xl bg-rose-50 border-2 border-rose-300 text-rose-950 space-y-2.5"
                    >
                      <div className="flex items-start gap-2">
                        <AlertCircle className="text-rose-600 shrink-0 mt-0.5" size={18} />
                        <div className="text-sm space-y-1">
                          <p className="font-black text-rose-800">
                            選成「{wrongReview.picked}」囉！正確分類是「{wrongReview.card.category}」
                          </p>
                          <p className="text-slate-700 leading-relaxed">{wrongReview.card.reason}</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-xs text-rose-700 font-bold">
                          此卡將排到佇列尾端重新練習（{wrongReview.countdown} 秒後自動繼續）
                        </span>
                        <button
                          type="button"
                          onClick={() => dismissWrongAndRequeue(wrongReview.card)}
                          className="px-4 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-black hover:bg-rose-700"
                        >
                          我知道了
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          )}
        </div>
      )}

      <CompleteButton
        onClick={onComplete}
        isComplete={isFinished}
        incompleteTasks={isFinished ? [] : [`完成全部圖鑑辨識配對（尚餘 ${queue.length} 種生物）`]}
      />
    </div>
  );
}

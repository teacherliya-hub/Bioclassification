import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Compass,
  FileText,
  GitBranch,
  Layers,
  Microscope,
  Sparkles,
  Sprout,
  Flower2,
  Images,
  Bug,
  Fish,
  PawPrint,
  BarChart2,
  Trophy,
  Bot,
  CheckCircle2,
  Zap,
  Target,
  Lock,
  Unlock,
  RotateCcw,
  BookOpen,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { STAGE_TABS, StageId, ScoreHandler } from './types';
import { cn } from './lib/utils';
import { clearProgress, loadProgress, saveProgress } from './lib/storage';
import {
  ALL_ORGANISMS,
  ANIMAL_CATEGORIES,
  ANIMAL_ORGANISMS,
  MICRO_PLANT_CATEGORIES,
  MICRO_PLANT_ORGANISMS,
} from './data/organisms';
import { PhotoCreditsModal } from './components/SharedUI';
import ImageMatchRelay from './components/ImageMatchRelay';
import OrganismChallengeGame from './components/OrganismChallengeGame';
import TraitDetectiveGame from './components/TraitDetectiveGame';
import Stage01Home from './stages/Stage01Home';
import Stage02Taxonomy from './stages/Stage02Taxonomy';
import Stage03Dichotomous from './stages/Stage03Dichotomous';
import Stage04FiveKingdoms from './stages/Stage04FiveKingdoms';
import Stage05MoneraProtista from './stages/Stage05MoneraProtista';
import Stage06Fungi from './stages/Stage06Fungi';
import Stage07SporePlants from './stages/Stage07SporePlants';
import Stage08SeedPlants from './stages/Stage08SeedPlants';
import Stage10Invertebrates from './stages/Stage10Invertebrates';
import Stage11Vertebrates from './stages/Stage11Vertebrates';
import Stage13Comparison from './stages/Stage13Comparison';
import Stage14Final from './stages/Stage14Final';
import Stage15AIChallenge from './stages/Stage15AIChallenge';
import Stage16Submit from './stages/Stage16Submit';

const ICON_MAP: Record<string, React.ComponentType<{ size?: number }>> = {
  Compass,
  FileText,
  GitBranch,
  Layers,
  Microscope,
  Sparkles,
  Sprout,
  Flower2,
  Images,
  Bug,
  Fish,
  PawPrint,
  BarChart2,
  Trophy,
  Bot,
  CheckCircle2,
  Zap,
  Target,
};

export default function App() {
  const initial = loadProgress();
  const [activeTab, setActiveTab] = useState<StageId>(initial.activeTab);
  const [unlockedTabs, setUnlockedTabs] = useState<StageId[]>(initial.unlockedTabs);
  const [completedTabs, setCompletedTabs] = useState<StageId[]>(initial.completedTabs);
  const [explorerScore, setExplorerScore] = useState<number>(initial.explorerScore);
  const [scoredIds, setScoredIds] = useState<Set<string>>(() => new Set(initial.scoredIds));
  const [attempts, setAttempts] = useState<Record<string, number>>(initial.attempts);
  const [bestScores, setBestScores] = useState<Record<string, number>>(initial.bestScores);

  const [teacherMode, setTeacherMode] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [showUnlockToast, setShowUnlockToast] = useState<StageId | null>(null);
  const [creditsOpen, setCreditsOpen] = useState(false);

  // Persist progress automatically so students can continue across 3-4 class periods
  useEffect(() => {
    saveProgress({
      activeTab,
      unlockedTabs,
      completedTabs,
      explorerScore,
      scoredIds: Array.from(scoredIds),
      attempts,
      bestScores,
    });
  }, [activeTab, unlockedTabs, completedTabs, explorerScore, scoredIds, attempts, bestScores]);

  const handleScore: ScoreHandler = (questionId, result, componentAttempts) => {
    if (
      scoredIds.has(questionId) &&
      questionId !== 'ai_challenge' &&
      questionId !== 'organism_challenge' &&
      questionId !== 'trait_challenge'
    ) {
      return;
    }

    if (typeof result === 'number') {
      if (questionId === 'ai_challenge') {
        const prevBest = bestScores[questionId] || 0;
        if (result > prevBest) {
          setExplorerScore((s) => s - prevBest + result);
          setBestScores((p) => ({ ...p, [questionId]: result }));
        }
        setScoredIds((p) => new Set(p).add(questionId));
        return;
      }
      if (questionId === 'organism_challenge' || questionId === 'trait_challenge') {
        const prevBest = bestScores[questionId] || 0;
        if (result > prevBest) {
          setBestScores((p) => ({ ...p, [questionId]: result }));
        }
        setScoredIds((p) => new Set(p).add(questionId));
        return;
      }
      // Bonus optional (+50)
      setExplorerScore((s) => s + result);
      setScoredIds((p) => new Set(p).add(questionId));
      return;
    }

    if (result) {
      const priorFails =
        componentAttempts !== undefined ? Math.max(0, componentAttempts - 1) : attempts[questionId] || 0;
      const pts = priorFails === 0 ? 100 : priorFails === 1 ? 50 : 0;
      setExplorerScore((s) => s + pts);
      setScoredIds((p) => new Set(p).add(questionId));
    } else if (componentAttempts === undefined) {
      setAttempts((p) => ({ ...p, [questionId]: (p[questionId] || 0) + 1 }));
    }
  };

  const unlockNext = (currentId: StageId) => {
    if (!completedTabs.includes(currentId)) {
      setCompletedTabs((p) => [...p, currentId]);
    }

    // Completing Stage 14 (final) unlocks all 4 endgame tabs at once!
    if (currentId === 'final') {
      const endgame: StageId[] = ['ai-challenge', 'submit', 'organism-challenge', 'trait-challenge'];
      const toAdd = endgame.filter((id) => !unlockedTabs.includes(id));
      if (toAdd.length > 0) {
        setUnlockedTabs((p) => [...p, ...toAdd]);
      }
      triggerUnlockToast('ai-challenge');
      setActiveTab('ai-challenge');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const idx = STAGE_TABS.findIndex((t) => t.id === currentId);
    if (idx >= 0 && idx < STAGE_TABS.length - 1) {
      const nextId = STAGE_TABS[idx + 1].id;
      if (!unlockedTabs.includes(nextId)) {
        setUnlockedTabs((p) => [...p, nextId]);
        triggerUnlockToast(nextId);
      }
      setActiveTab(nextId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const triggerUnlockToast = (id: StageId) => {
    setShowUnlockToast(id);
    confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 }, colors: ['#059669', '#0284c7', '#f59e0b'] });
    window.setTimeout(() => setShowUnlockToast(null), 2800);
  };

  const handleResetProgress = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      window.setTimeout(() => setConfirmReset(false), 4000);
      return;
    }
    setConfirmReset(false);
    clearProgress();
    setActiveTab('home');
    setUnlockedTabs(['home']);
    setCompletedTabs([]);
    setExplorerScore(0);
    setScoredIds(new Set());
    setAttempts({});
    setBestScores({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleTeacherMode = () => {
    setTeacherMode((prev) => !prev);
  };

  const progressPct = Math.round((completedTabs.length / 15) * 100);

  const renderCurrentStage = () => {
    switch (activeTab) {
      case 'home':
        return <Stage01Home onComplete={() => unlockNext('home')} onScore={handleScore} />;
      case 'taxonomy':
        return <Stage02Taxonomy onComplete={() => unlockNext('taxonomy')} onScore={handleScore} />;
      case 'dichotomous':
        return <Stage03Dichotomous onComplete={() => unlockNext('dichotomous')} onScore={handleScore} />;
      case 'five-kingdoms':
        return <Stage04FiveKingdoms onComplete={() => unlockNext('five-kingdoms')} onScore={handleScore} />;
      case 'monera-protista':
        return <Stage05MoneraProtista onComplete={() => unlockNext('monera-protista')} onScore={handleScore} />;
      case 'fungi':
        return <Stage06Fungi onComplete={() => unlockNext('fungi')} onScore={handleScore} />;
      case 'spore-plants':
        return <Stage07SporePlants onComplete={() => unlockNext('spore-plants')} onScore={handleScore} />;
      case 'seed-plants':
        return <Stage08SeedPlants onComplete={() => unlockNext('seed-plants')} onScore={handleScore} />;
      case 'relay-micro-plant':
        return (
          <ImageMatchRelay
            badge="第 9 關｜中繼站一（防亂猜錯題重練）"
            title="微觀世界與植物圖鑑挑戰"
            subtitle="辨識 19 種病毒、原核、原生、真菌與植物代表。答錯會顯示原因並退回佇列尾端重新洗牌選項！"
            iconType="micro-plant"
            organisms={MICRO_PLANT_ORGANISMS}
            categories={MICRO_PLANT_CATEGORIES}
            accentColor="text-teal-700"
            qidPrefix="relay1"
            onComplete={() => unlockNext('relay-micro-plant')}
            onScore={handleScore}
          />
        );
      case 'invertebrates':
        return <Stage10Invertebrates onComplete={() => unlockNext('invertebrates')} onScore={handleScore} />;
      case 'vertebrates':
        return <Stage11Vertebrates onComplete={() => unlockNext('vertebrates')} onScore={handleScore} />;
      case 'relay-animals':
        return (
          <ImageMatchRelay
            badge="第 12 關｜中繼站二（防亂猜錯題重練）"
            title="動物王國圖鑑挑戰"
            subtitle="辨識 20 種無脊椎與脊椎代表動物（含衣魚、蟻蛛、海馬、山椒魚、企鵝、鴨嘴獸等易錯明星）！"
            iconType="animal"
            organisms={ANIMAL_ORGANISMS}
            categories={ANIMAL_CATEGORIES}
            accentColor="text-rose-700"
            qidPrefix="relay2"
            onComplete={() => unlockNext('relay-animals')}
            onScore={handleScore}
          />
        );
      case 'comparison':
        return <Stage13Comparison onComplete={() => unlockNext('comparison')} onScore={handleScore} />;
      case 'final':
        return <Stage14Final onComplete={() => unlockNext('final')} onScore={handleScore} />;
      case 'ai-challenge':
        return <Stage15AIChallenge onComplete={() => setActiveTab('submit')} onScore={handleScore} />;
      case 'submit':
        return <Stage16Submit score={explorerScore} onReset={handleResetProgress} />;
      case 'organism-challenge':
        return <OrganismChallengeGame onScore={handleScore} />;
      case 'trait-challenge':
        return <TraitDetectiveGame onScore={handleScore} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f8f5] text-slate-900">
      {/* Top thin progress bar */}
      <div className="fixed top-0 left-0 w-full h-1 bg-slate-200 z-[70]">
        <motion.div
          className="h-full bg-emerald-600"
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(100, progressPct)}%` }}
        />
      </div>

      {/* Sticky Navigation Bar */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200">
        <nav className="max-w-7xl mx-auto px-3 py-2 flex items-center gap-1 overflow-x-auto nav-scroll">
          {STAGE_TABS.map((tab) => {
            const isUnlocked = teacherMode || unlockedTabs.includes(tab.id);
            const isActive = activeTab === tab.id;
            const isDone = completedTabs.includes(tab.id);
            const Icon = ICON_MAP[tab.icon] || Compass;

            return (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                type="button"
                disabled={!isUnlocked}
                onClick={() => isUnlocked && setActiveTab(tab.id)}
                className={cn(
                  'flex flex-col items-center px-2.5 py-1.5 rounded-xl transition-all relative shrink-0',
                  isActive
                    ? 'bg-slate-100 text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:bg-slate-50',
                  !isUnlocked && 'opacity-40 cursor-not-allowed'
                )}
              >
                <div
                  className={cn(
                    'p-1.5 rounded-full mb-0.5 transition-colors relative',
                    isActive ? `${tab.color} text-white` : isDone ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                  )}
                >
                  {isUnlocked ? <Icon size={16} /> : <Lock size={15} />}
                </div>
                <span className="text-[11px] font-bold whitespace-nowrap">{tab.label}</span>
                {isActive && (
                  <motion.div
                    layoutId="activeTabUnderline"
                    className="absolute -bottom-1 left-2 right-2 h-0.5 bg-emerald-600 rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8 pb-28">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
          >
            {renderCurrentStage()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer with CC Photo Credits + Teacher Demo Toggle + Progress Reset */}
      <footer className="border-t border-slate-200 bg-white/80 py-5 px-4 text-xs text-slate-500">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-medium">
            國一下「生物分類」16 關互動學習網 ｜ 對齊 114 翰林 CH3（3-2～3-5）與 116 會考達 B 講義
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setCreditsOpen(true)}
              className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline"
            >
              <BookOpen size={14} /> 圖片出處與 CC 授權清單（{ALL_ORGANISMS.length} 張）
            </button>
            <button
              type="button"
              onClick={toggleTeacherMode}
              className={cn(
                'inline-flex items-center gap-1 font-bold px-2.5 py-1 rounded-lg border transition-all',
                teacherMode
                  ? 'bg-amber-100 border-amber-300 text-amber-900'
                  : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-700'
              )}
            >
              {teacherMode ? <Unlock size={13} /> : <Lock size={13} />}
              {teacherMode ? '教師演示中（全解鎖）' : '教師演示模式'}
            </button>
            <button
              type="button"
              onClick={handleResetProgress}
              className={cn(
                'inline-flex items-center gap-1 font-bold transition-colors',
                confirmReset ? 'text-rose-600 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200' : 'text-slate-400 hover:text-rose-600'
              )}
            >
              <RotateCcw size={13} /> {confirmReset ? '再點一次確認清除' : '清除進度'}
            </button>
          </div>
        </div>
      </footer>

      {/* Unlock Toast */}
      <AnimatePresence>
        {showUnlockToast && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -20 }}
            className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[100] bg-emerald-700 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3"
          >
            <CheckCircle2 size={24} className="shrink-0" />
            <div>
              <p className="font-black text-sm">闖關成功！解鎖下一關</p>
              <p className="text-xs opacity-90">
                已開放：{STAGE_TABS.find((t) => t.id === showUnlockToast)?.shortTitle}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Progress & Score Card */}
      <div className="fixed bottom-4 right-4 z-50">
        <div className="bg-white/95 backdrop-blur-md p-3 rounded-2xl shadow-xl border border-slate-200 flex sm:flex-col items-center sm:items-stretch gap-3 sm:gap-2">
          <div className="flex items-center gap-2.5 pr-3 sm:pr-0 sm:pb-2 border-r sm:border-r-0 sm:border-b border-slate-100">
            <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <Trophy size={16} />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-black uppercase">探險進度</p>
              <p className="text-xs font-black text-slate-800">{Math.min(100, progressPct)}% 完成</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <Zap size={16} />
            </div>
            <div>
              <p className="text-[10px] text-amber-700 font-black uppercase">探險積分</p>
              <p className="text-sm font-black text-slate-900 tabular-nums">{explorerScore}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Photo Credits Modal */}
      <PhotoCreditsModal open={creditsOpen} onClose={() => setCreditsOpen(false)} organisms={ALL_ORGANISMS} />
    </div>
  );
}

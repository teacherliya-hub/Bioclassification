import { StageId } from '../types';

const STORAGE_KEY = 'bioclassification_v2_progress';
const AI_DRAFT_KEY = 'bioclassification_v2_ai_draft';

export interface SavedProgress {
  activeTab: StageId;
  unlockedTabs: StageId[];
  completedTabs: StageId[];
  explorerScore: number;
  scoredIds: string[];
  attempts: Record<string, number>;
  bestScores: Record<string, number>;
}

const DEFAULT_PROGRESS: SavedProgress = {
  activeTab: 'home',
  unlockedTabs: ['home'],
  completedTabs: [],
  explorerScore: 0,
  scoredIds: [],
  attempts: {},
  bestScores: {},
};

export function loadProgress(): SavedProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    const rawActive = parsed.activeTab || 'home';
    const activeTab: StageId = rawActive === 'ai-challenge' ? 'submit' : rawActive;
    const rawUnlocked = Array.isArray(parsed.unlockedTabs) && parsed.unlockedTabs.length > 0 ? parsed.unlockedTabs : ['home' as StageId];
    const unlockedTabs = rawUnlocked.filter((id) => id !== 'ai-challenge');
    if (unlockedTabs.length === 0) unlockedTabs.push('home');
    const completedTabs = (Array.isArray(parsed.completedTabs) ? parsed.completedTabs : []).filter(
      (id) => id !== 'ai-challenge'
    );
    return {
      activeTab,
      unlockedTabs,
      completedTabs,
      explorerScore: typeof parsed.explorerScore === 'number' ? parsed.explorerScore : 0,
      scoredIds: Array.isArray(parsed.scoredIds) ? parsed.scoredIds : [],
      attempts: parsed.attempts && typeof parsed.attempts === 'object' ? parsed.attempts : {},
      bestScores: parsed.bestScores && typeof parsed.bestScores === 'object' ? parsed.bestScores : {},
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: SavedProgress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearProgress() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(AI_DRAFT_KEY);
  } catch {
    // Ignore
  }
}

export function saveAIDraft(caseId: string, text: string) {
  try {
    const raw = localStorage.getItem(AI_DRAFT_KEY);
    const map = raw ? JSON.parse(raw) : {};
    map[caseId] = text;
    localStorage.setItem(AI_DRAFT_KEY, JSON.stringify(map));
  } catch {
    // Ignore
  }
}

export function loadAIDraft(caseId: string): string {
  try {
    const raw = localStorage.getItem(AI_DRAFT_KEY);
    if (!raw) return '';
    const map = JSON.parse(raw);
    return typeof map[caseId] === 'string' ? map[caseId] : '';
  } catch {
    return '';
  }
}

export function getGasDeployUrl(): string {
  return (
    (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_GAS_DEPLOY_URL ||
    localStorage.getItem('GAS_DEPLOY_URL') ||
    ''
  );
}

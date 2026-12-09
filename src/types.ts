export type StageId =
  | 'home'
  | 'taxonomy'
  | 'dichotomous'
  | 'five-kingdoms'
  | 'monera-protista'
  | 'fungi'
  | 'spore-plants'
  | 'seed-plants'
  | 'relay-micro-plant'
  | 'invertebrates'
  | 'vertebrates'
  | 'relay-animals'
  | 'comparison'
  | 'final'
  | 'ai-challenge'
  | 'submit'
  | 'organism-challenge'
  | 'trait-challenge';

export interface StageTab {
  id: StageId;
  stageNum: number;
  label: string;
  shortTitle: string;
  icon: string;
  color: string;
  textColor: string;
  phase: '法則' | '微觀' | '植物' | '動物' | '終局';
}

export const STAGE_TABS: StageTab[] = [
  { id: 'home', stageNum: 1, label: '1.啟程', shortTitle: '俗名大混亂', icon: 'Compass', color: 'bg-slate-600', textColor: 'text-slate-700', phase: '法則' },
  { id: 'taxonomy', stageNum: 2, label: '2.分類與學名', shortTitle: '分類階層與學名急診室', icon: 'FileText', color: 'bg-indigo-600', textColor: 'text-indigo-700', phase: '法則' },
  { id: 'dichotomous', stageNum: 3, label: '3.檢索表', shortTitle: '二分法檢索表解謎', icon: 'GitBranch', color: 'bg-violet-600', textColor: 'text-violet-700', phase: '法則' },
  { id: 'five-kingdoms', stageNum: 4, label: '4.五界總覽', shortTitle: '五界總覽與界外神祕客', icon: 'Layers', color: 'bg-sky-600', textColor: 'text-sky-700', phase: '法則' },
  { id: 'monera-protista', stageNum: 5, label: '5.原核原生', shortTitle: '原核與原生生物界', icon: 'Microscope', color: 'bg-cyan-600', textColor: 'text-cyan-700', phase: '微觀' },
  { id: 'fungi', stageNum: 6, label: '6.真菌界', shortTitle: '真菌界', icon: 'Sparkles', color: 'bg-amber-600', textColor: 'text-amber-700', phase: '微觀' },
  { id: 'spore-plants', stageNum: 7, label: '7.孢子植物', shortTitle: '蘚苔與蕨類植物', icon: 'Sprout', color: 'bg-emerald-600', textColor: 'text-emerald-700', phase: '植物' },
  { id: 'seed-plants', stageNum: 8, label: '8.種子植物', shortTitle: '裸子與被子植物', icon: 'Flower2', color: 'bg-green-600', textColor: 'text-green-700', phase: '植物' },
  { id: 'relay-micro-plant', stageNum: 9, label: '9.微觀植物圖鑑', shortTitle: '中繼站一：微觀與植物圖鑑', icon: 'Images', color: 'bg-teal-600', textColor: 'text-teal-700', phase: '植物' },
  { id: 'invertebrates', stageNum: 10, label: '10.無脊椎動物', shortTitle: '無脊椎動物六大門', icon: 'Bug', color: 'bg-orange-600', textColor: 'text-orange-700', phase: '動物' },
  { id: 'vertebrates', stageNum: 11, label: '11.脊椎動物', shortTitle: '脊椎動物五大綱', icon: 'Fish', color: 'bg-blue-600', textColor: 'text-blue-700', phase: '動物' },
  { id: 'relay-animals', stageNum: 12, label: '12.動物圖鑑', shortTitle: '中繼站二：動物王國圖鑑', icon: 'PawPrint', color: 'bg-rose-600', textColor: 'text-rose-700', phase: '動物' },
  { id: 'comparison', stageNum: 13, label: '13.超級比一比', shortTitle: '生物分類超級比一比', icon: 'BarChart2', color: 'bg-purple-600', textColor: 'text-purple-700', phase: '終局' },
  { id: 'final', stageNum: 14, label: '14.總評量', shortTitle: '會考情境總評量', icon: 'Trophy', color: 'bg-yellow-500', textColor: 'text-yellow-700', phase: '終局' },
  { id: 'ai-challenge', stageNum: 15, label: '15.AI挑戰', shortTitle: 'AI 科學家鑑定報告', icon: 'Bot', color: 'bg-indigo-600', textColor: 'text-indigo-700', phase: '終局' },
  { id: 'submit', stageNum: 16, label: '16.上傳積分', shortTitle: '結算與上傳積分', icon: 'CheckCircle2', color: 'bg-slate-800', textColor: 'text-slate-800', phase: '終局' },
  { id: 'organism-challenge', stageNum: 16, label: '生物歸位戰', shortTitle: '60秒限時照片速配', icon: 'Zap', color: 'bg-red-500', textColor: 'text-red-600', phase: '終局' },
  { id: 'trait-challenge', stageNum: 16, label: '特徵神探', shortTitle: '60秒限時線索速配', icon: 'Target', color: 'bg-orange-500', textColor: 'text-orange-600', phase: '終局' },
];

export type ScoreHandler = (
  questionId: string,
  result: boolean | number,
  componentAttempts?: number
) => void;

export interface StageProps {
  onComplete: () => void;
  onScore: ScoreHandler;
  isCompleted?: boolean;
}

export interface AuditedQuestion {
  id: string;
  question: string;
  options: string[];
  answer: string;
  explanation: string;
  hint?: string;
  source: string;
  uniquenessChecked: boolean;
  possibleConfusion: string;
}

export interface OrganismCard {
  id: string;
  name: string;
  scientificName: string;
  category: string;
  group: 'micro-plant' | 'animal' | 'extra';
  reason: string;
  textbookRef: string;
  image: string;
  author: string;
  license: string;
  source: string;
  url: string;
}

export interface TraitClue {
  id: string;
  type: '構造線索' | '生理線索' | '應用線索';
  text: string;
  answer: string;
  pool: 'micro-plant' | 'animal';
  source: string;
  uniquenessChecked: boolean;
  possibleConfusion: string;
}

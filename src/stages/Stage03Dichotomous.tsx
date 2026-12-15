import React, { useState } from 'react';
import { GitBranch, CheckCircle2, AlertCircle, RotateCcw } from 'lucide-react';
import { StageProps } from '../types';
import { cn, playFeedbackSound } from '../lib/utils';
import {
  CompleteButton,
  DisclaimerBanner,
  FillInTheBlank,
  FillInTheBlankGroup,
  SectionHeader,
  TaskBadge,
} from '../components/SharedUI';
import { EXPERIMENT_3_1_INSECTS, InsectId, InsectSVG } from '../components/OriginalSVGs';

type Dir = 'L' | 'R';

interface TreeNode {
  question: string;
  left: { dir: 'L'; label: string; next: TreeNode | InsectId };
  right: { dir: 'R'; label: string; next: TreeNode | InsectId };
}

const KEY_TREE: TreeNode = {
  question: '第 1 層分類：觀察這隻昆蟲的背部，有斑紋嗎？',
  left: {
    dir: 'L',
    label: '背上有斑紋',
    next: {
      question: '第 2 層分類：背上的斑紋是圓形點點嗎？',
      left: { dir: 'L', label: '圓斑紋', next: 'C' },
      right: {
        dir: 'R',
        label: '非圓斑紋（斜條紋）',
        next: {
          question: '第 3 層分類：觀察步足，步足上有細毛嗎？',
          left: { dir: 'L', label: '步足有毛', next: 'B' },
          right: { dir: 'R', label: '步足無毛', next: 'D' },
        },
      },
    },
  },
  right: {
    dir: 'R',
    label: '背上無斑紋',
    next: {
      question: '第 2 層分類：觀察步足，步足上有細毛嗎？',
      left: { dir: 'L', label: '步足有毛', next: 'A' },
      right: {
        dir: 'R',
        label: '步足無毛',
        next: {
          question: '第 3 層分類：觀察頭部觸角，觸角上有細毛嗎？',
          left: { dir: 'L', label: '觸角無毛', next: 'F' },
          right: { dir: 'R', label: '觸角有毛', next: 'E' },
        },
      },
    },
  },
};

const INSECT_ORDER: InsectId[] = ['C', 'B', 'D', 'A', 'F', 'E'];

const INSECT_PATHS: Record<InsectId, string> = {
  C: 'LL',
  B: 'LRL',
  D: 'LRR',
  A: 'RL',
  F: 'RRL',
  E: 'RRR',
};

interface DiagramNode {
  path: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  parentPath: string;
  leafId?: InsectId;
}

const DIAGRAM_NODES: DiagramNode[] = [
  // Layer 1
  { path: 'L', label: '背上有斑紋', x: 140, y: 80, w: 112, h: 32, parentPath: '' },
  { path: 'R', label: '背上無斑紋', x: 140, y: 236, w: 112, h: 32, parentPath: '' },
  // Layer 2
  { path: 'LL', label: '圓斑紋', x: 294, y: 26, w: 136, h: 32, parentPath: 'L', leafId: 'C' },
  { path: 'LR', label: '非圓斑紋（斜條紋）', x: 294, y: 108, w: 136, h: 32, parentPath: 'L' },
  { path: 'RL', label: '步足有毛', x: 294, y: 190, w: 136, h: 32, parentPath: 'R', leafId: 'A' },
  { path: 'RR', label: '步足無毛', x: 294, y: 272, w: 136, h: 32, parentPath: 'R' },
  // Layer 3
  { path: 'LRL', label: '步足有毛', x: 472, y: 80, w: 104, h: 32, parentPath: 'LR', leafId: 'B' },
  { path: 'LRR', label: '步足無毛', x: 472, y: 136, w: 104, h: 32, parentPath: 'LR', leafId: 'D' },
  { path: 'RRL', label: '觸角無毛', x: 472, y: 244, w: 104, h: 32, parentPath: 'RR', leafId: 'F' },
  { path: 'RRR', label: '觸角有毛', x: 472, y: 300, w: 104, h: 32, parentPath: 'RR', leafId: 'E' },
];

const LEAF_NODES: { id: InsectId; path: string; y: number }[] = [
  { id: 'C', path: 'LL', y: 26 },
  { id: 'B', path: 'LRL', y: 80 },
  { id: 'D', path: 'LRR', y: 136 },
  { id: 'A', path: 'RL', y: 190 },
  { id: 'F', path: 'RRL', y: 244 },
  { id: 'E', path: 'RRR', y: 300 },
];

const ROOT_BOX = { x: 12, y: 156, w: 90, h: 36 };

function getNodeByPath(path: string): { x: number; y: number; w: number; h: number } {
  if (path === '') return ROOT_BOX;
  return DIAGRAM_NODES.find((n) => n.path === path) || ROOT_BOX;
}

function InteractiveKeyDiagram({
  currentPath,
  wrongPath,
  solvedInsects,
  reviewInsect,
  allSolved,
  onPickBranch,
  onSelectReview,
}: {
  currentPath: string;
  wrongPath: string | null;
  solvedInsects: Set<InsectId>;
  reviewInsect: InsectId | null;
  allSolved: boolean;
  onPickBranch: (dir: Dir) => void;
  onSelectReview: (id: InsectId) => void;
}) {
  const activeFullPath = allSolved ? (reviewInsect ? INSECT_PATHS[reviewInsect] : '') : currentPath;
  const candidateLeft = !allSolved ? `${currentPath}L` : '';
  const candidateRight = !allSolved ? `${currentPath}R` : '';

  const isOnActivePath = (path: string) => {
    if (!activeFullPath) return false;
    return activeFullPath.startsWith(path);
  };

  const isOnWrongPath = (path: string) => {
    if (!wrongPath) return false;
    return wrongPath.startsWith(path);
  };

  const isInSubtree = (path: string) => {
    if (allSolved) {
      if (!reviewInsect) return true;
      return INSECT_PATHS[reviewInsect].startsWith(path);
    }
    if (!currentPath) return true;
    return path.startsWith(currentPath) || currentPath.startsWith(path);
  };

  return (
    <div className="bg-slate-50/90 rounded-2xl p-3 sm:p-4 border border-violet-200/80 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <p className="text-xs font-black text-violet-800">
          🌿 實驗 3-1 完整二分叉檢索表（{allSolved ? '點選下方昆蟲或右側結果即可回放分類路徑' : '操作選項時即時高亮路徑，也可直接點擊紫框分支'}）
        </p>
        <div className="flex items-center gap-3 text-[11px] font-bold text-slate-500">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-violet-600 inline-block" /> 目前路徑
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" /> 已鑑定
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <svg viewBox="0 0 742 346" className="w-full min-w-[620px] h-auto select-none" role="img" aria-label="實驗 3-1 完整互動二分叉檢索表">
          <rect x="0" y="0" width="742" height="346" rx="12" fill="#ffffff" />

          {/* Column layer headers */}
          <text x="57" y="16" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#94a3b8">起點</text>
          <text x="196" y="16" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#94a3b8">第 1 層：背部斑紋</text>
          <text x="362" y="16" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#94a3b8">第 2 層：斑紋形狀／步足</text>
          <text x="524" y="16" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#94a3b8">第 3 層：步足／觸角</text>
          <text x="680" y="16" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#94a3b8">鑑定結果</text>

          {/* Edges between decision nodes */}
          {DIAGRAM_NODES.map((n) => {
            const parent = getNodeByPath(n.parentPath);
            const x1 = parent.x + parent.w;
            const y1 = parent.y + parent.h / 2;
            const x2 = n.x;
            const y2 = n.y + n.h / 2;
            const midX = (x1 + x2) / 2;
            const onActive = isOnActivePath(n.path);
            const onWrong = isOnWrongPath(n.path);
            const isCand = n.path === candidateLeft || n.path === candidateRight;
            const visible = isInSubtree(n.path) || onWrong;

            let stroke = '#cbd5e1';
            let strokeWidth = 2;
            if (onWrong) {
              stroke = '#e11d48';
              strokeWidth = 3;
            } else if (onActive) {
              stroke = allSolved ? '#059669' : '#7c3aed';
              strokeWidth = 3.2;
            } else if (isCand) {
              stroke = '#8b5cf6';
              strokeWidth = 2.4;
            }

            return (
              <path
                key={`edge-${n.path}`}
                d={`M ${x1} ${y1} H ${midX} V ${y2} H ${x2}`}
                fill="none"
                stroke={stroke}
                strokeWidth={strokeWidth}
                strokeDasharray={isCand && !onActive ? '5 3' : undefined}
                opacity={visible ? 1 : 0.28}
              />
            );
          })}

          {/* Edges from terminal decision nodes to leaf boxes */}
          {LEAF_NODES.map((leaf) => {
            const src = getNodeByPath(leaf.path);
            const x1 = src.x + src.w;
            const y1 = src.y + src.h / 2;
            const x2 = 626;
            const onActive = activeFullPath === leaf.path;
            const onWrong = wrongPath === leaf.path;
            const isCand = leaf.path === candidateLeft || leaf.path === candidateRight;
            const visible = isInSubtree(leaf.path) || onWrong;

            let stroke = '#cbd5e1';
            let strokeWidth = 2;
            if (onWrong) {
              stroke = '#e11d48';
              strokeWidth = 3;
            } else if (onActive) {
              stroke = allSolved ? '#059669' : '#7c3aed';
              strokeWidth = 3.2;
            } else if (isCand) {
              stroke = '#8b5cf6';
              strokeWidth = 2.2;
            }

            return (
              <line
                key={`leaf-edge-${leaf.id}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y1}
                stroke={stroke}
                strokeWidth={strokeWidth}
                strokeDasharray={isCand && !onActive ? '5 3' : undefined}
                opacity={visible ? 1 : 0.28}
              />
            );
          })}

          {/* Root node */}
          <rect
            x={ROOT_BOX.x}
            y={ROOT_BOX.y}
            width={ROOT_BOX.w}
            height={ROOT_BOX.h}
            rx="10"
            fill={allSolved ? '#059669' : '#5b21b6'}
          />
          <text x={ROOT_BOX.x + ROOT_BOX.w / 2} y={ROOT_BOX.y + 16} textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#ffffff">
            6 隻昆蟲
          </text>
          <text x={ROOT_BOX.x + ROOT_BOX.w / 2} y={ROOT_BOX.y + 30} textAnchor="middle" fontSize="10" fontWeight="700" fill="#e2e8f0">
            樣本 A～F
          </text>

          {/* Decision nodes */}
          {DIAGRAM_NODES.map((n) => {
            const onActive = isOnActivePath(n.path);
            const onWrong = isOnWrongPath(n.path);
            const isCand = n.path === candidateLeft || n.path === candidateRight;
            const visible = isInSubtree(n.path) || onWrong;
            const dir = n.path.slice(-1) as Dir;

            let fill = '#f8fafc';
            let stroke = '#cbd5e1';
            let textFill = '#334155';
            let sw = 1.6;

            if (onWrong) {
              fill = '#fff1f2';
              stroke = '#e11d48';
              textFill = '#be123c';
              sw = 2.4;
            } else if (onActive) {
              fill = allSolved ? '#059669' : '#7c3aed';
              stroke = allSolved ? '#047857' : '#6d28d9';
              textFill = '#ffffff';
              sw = 2.2;
            } else if (isCand) {
              fill = '#f5f3ff';
              stroke = '#7c3aed';
              textFill = '#5b21b6';
              sw = 2.2;
            }

            return (
              <g
                key={`node-${n.path}`}
                opacity={visible ? 1 : 0.3}
                className={isCand ? 'cursor-pointer' : undefined}
                onClick={isCand ? () => onPickBranch(dir) : undefined}
              >
                <rect x={n.x} y={n.y} width={n.w} height={n.h} rx="8" fill={fill} stroke={stroke} strokeWidth={sw} />
                <text
                  x={n.x + n.w / 2}
                  y={n.y + 20}
                  textAnchor="middle"
                  fontSize="11.5"
                  fontWeight="800"
                  fill={textFill}
                >
                  {n.label}
                </text>
              </g>
            );
          })}

          {/* Leaf result nodes (A-F) */}
          {LEAF_NODES.map((leaf) => {
            const solved = solvedInsects.has(leaf.id);
            const onActive = activeFullPath === leaf.path;
            const onWrong = wrongPath === leaf.path;
            const isReview = allSolved && reviewInsect === leaf.id;
            const visible = isInSubtree(leaf.path) || onWrong || solved;

            let fill = '#f8fafc';
            let stroke = '#cbd5e1';
            let textFill = '#475569';
            let sw = 1.8;

            if (onWrong) {
              fill = '#ffe4e6';
              stroke = '#e11d48';
              textFill = '#be123c';
              sw = 2.5;
            } else if (isReview || (allSolved && onActive)) {
              fill = '#059669';
              stroke = '#047857';
              textFill = '#ffffff';
              sw = 2.5;
            } else if (solved) {
              fill = '#ecfdf5';
              stroke = '#10b981';
              textFill = '#047857';
              sw = 2;
            }

            return (
              <g
                key={`leaf-${leaf.id}`}
                opacity={visible ? 1 : 0.35}
                className={allSolved ? 'cursor-pointer' : undefined}
                onClick={allSolved ? () => onSelectReview(leaf.id) : undefined}
              >
                <rect x="626" y={leaf.y} width="104" height="32" rx="10" fill={fill} stroke={stroke} strokeWidth={sw} />
                <text
                  x="678"
                  y={leaf.y + 20}
                  textAnchor="middle"
                  fontSize="12.5"
                  fontWeight="900"
                  fill={textFill}
                >
                  {solved ? `✓ 昆蟲 ${leaf.id}` : `昆蟲 ${leaf.id}`}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

const TRAIT_CHOICES = [
  { id: 't1', label: '背上有無斑紋', valid: true },
  { id: 't2', label: '看起來可不可愛', valid: false },
  { id: 't3', label: '步足有無細毛', valid: true },
  { id: 't4', label: '我喜不喜歡這隻昆蟲', valid: false },
  { id: 't5', label: '觸角有無細毛', valid: true },
  { id: 't6', label: '感覺很大隻或很小隻', valid: false },
];

export default function Stage03Dichotomous({ onComplete, onScore }: StageProps) {
  const [blanksDone, setBlanksDone] = useState(false);

  // Interactive Dichotomous Key state
  const [currentIdx, setCurrentIdx] = useState(0);
  const [node, setNode] = useState<TreeNode>(KEY_TREE);
  const [trail, setTrail] = useState<string[]>([]);
  const [pathDirs, setPathDirs] = useState<Dir[]>([]);
  const [wrongPath, setWrongPath] = useState<string | null>(null);
  const [solvedInsects, setSolvedInsects] = useState<Set<InsectId>>(new Set());
  const [keyError, setKeyError] = useState<string | null>(null);
  const [reviewInsect, setReviewInsect] = useState<InsectId | null>('C');

  // Trait filter state
  const [pickedTraits, setPickedTraits] = useState<Set<string>>(new Set());
  const [traitDone, setTraitDone] = useState(false);
  const [traitErr, setTraitErr] = useState(false);

  const activeInsect = INSECT_ORDER[currentIdx];
  const allInsectsSolved = solvedInsects.size === INSECT_ORDER.length;
  const currentPath = pathDirs.join('');

  const resetCurrentWalk = () => {
    setNode(KEY_TREE);
    setTrail([]);
    setPathDirs([]);
    setKeyError(null);
    setWrongPath(null);
  };

  const chooseBranch = (branch: { dir: Dir; label: string; next: TreeNode | InsectId }) => {
    setKeyError(null);
    setWrongPath(null);
    const nextTrail = [...trail, branch.label];
    const nextDirs = [...pathDirs, branch.dir];
    if (typeof branch.next === 'string') {
      if (branch.next === activeInsect) {
        playFeedbackSound(true);
        const nextSolved = new Set(solvedInsects).add(activeInsect);
        setSolvedInsects(nextSolved);
        onScore(`s3_insect_${activeInsect}`, true, 1);
        setTrail([]);
        setPathDirs([]);
        setNode(KEY_TREE);
        if (nextSolved.size === INSECT_ORDER.length) {
          setReviewInsect(activeInsect);
        } else {
          // Jump to next unsolved insect
          const nextUnsolvedIdx = INSECT_ORDER.findIndex((id, i) => i > currentIdx && !nextSolved.has(id));
          if (nextUnsolvedIdx >= 0) {
            setCurrentIdx(nextUnsolvedIdx);
          } else {
            const firstUnsolvedIdx = INSECT_ORDER.findIndex((id) => !nextSolved.has(id));
            if (firstUnsolvedIdx >= 0) setCurrentIdx(firstUnsolvedIdx);
          }
        }
      } else {
        playFeedbackSound(false);
        onScore(`s3_insect_${activeInsect}`, false);
        setWrongPath(nextDirs.join(''));
        setKeyError(`剛才走的紅線路徑會鑑定成「昆蟲 ${branch.next}」，請再仔細觀察左側樣本的斑紋、步足毛與觸角毛，重新選擇！`);
        setTrail([]);
        setPathDirs([]);
        setNode(KEY_TREE);
      }
    } else {
      setTrail(nextTrail);
      setPathDirs(nextDirs);
      setNode(branch.next);
    }
  };

  const handleDiagramPick = (dir: Dir) => {
    chooseBranch(dir === 'L' ? node.left : node.right);
  };

  const checkTraits = () => {
    const validIds = TRAIT_CHOICES.filter((t) => t.valid).map((t) => t.id);
    const ok = pickedTraits.size === validIds.length && validIds.every((id) => pickedTraits.has(id));
    if (ok) {
      playFeedbackSound(true);
      setTraitDone(true);
      setTraitErr(false);
      onScore('s3_objective_traits', true, 1);
    } else {
      playFeedbackSound(false);
      setTraitErr(true);
      onScore('s3_objective_traits', false);
    }
  };

  const allComplete = blanksDone && allInsectsSolved && traitDone;
  const incompleteTasks: string[] = [];
  if (!blanksDone) incompleteTasks.push('完成二分法檢索表課文填空（3 格）');
  if (!allInsectsSolved) incompleteTasks.push(`完成實驗 3-1 互動檢索表全部 6 隻昆蟲鑑定（已完成 ${solvedInsects.size}/6）`);
  if (!traitDone) incompleteTasks.push('挑選出 3 項適合用來製作檢索表的客觀特徵');

  return (
    <div className="space-y-8">
      <SectionHeader
        badge="第 3 關｜實驗 3-1 檢索表的認識與應用（P.77–79、P.113）"
        title="二分法檢索表解謎"
        subtitle="動手操作課本小華的二分叉檢索表，體驗科學家如何用客觀構造特徵鑑定生物。"
        icon={<GitBranch size={28} />}
        color="text-violet-700"
        bgColor="bg-violet-50 border-violet-200"
      />

      <DisclaimerBanner text="📌 檢索表是幫助我們「辨認」生物的工具。同一群生物可以設計出不同的檢索表，分歧的先後順序不代表演化順序。" />

      {/* Required 1: Blanks */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5">
          <TaskBadge type="required" label="必做 1" />
          <h2 className="text-xl font-black text-slate-900">檢索表核心原則填空</h2>
        </div>
        <FillInTheBlankGroup onScore={onScore} onAllCorrect={() => setBlanksDone(true)}>
          <p>
            1. 簡易二分叉檢索表是依據生物的
            <FillInTheBlank qid="s3_b1" options={['棲息國家', '可愛程度', '形態與構造特徵']} correct="形態與構造特徵" />
            ，每次將一群生物分成兩群。
          </p>
          <p>
            2. 使用不同的分類依據，所製作出來的檢索表
            <FillInTheBlank qid="s3_b2" options={['一定完全相同', '可能會不一樣', '必定有一個錯誤']} correct="可能會不一樣" />
            。
          </p>
          <p>
            3. 若製作檢索表時收集的樣本種類不足，未掌握足夠的生物特徵，可能導致新樣本
            <FillInTheBlank qid="s3_b3" options={['無法檢索出正確結果', '自動改變分類地位', '變成同一物種']} correct="無法檢索出正確結果" />
            。
          </p>
        </FillInTheBlankGroup>
      </div>

      {/* Required 2: Interactive Dichotomous Tree */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <TaskBadge type="required" label="必做 2" />
            <h2 className="text-xl font-black text-slate-900">實驗 3-1 互動二分叉檢索表（原創 SVG 樣本 A～F）</h2>
          </div>
          <div className="flex gap-1.5">
            {INSECT_ORDER.map((id, idx) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  if (allInsectsSolved) {
                    setReviewInsect(id);
                  } else {
                    setCurrentIdx(idx);
                    resetCurrentWalk();
                  }
                }}
                className={cn(
                  'w-8 h-8 rounded-lg font-black text-xs border transition-all',
                  allInsectsSolved && reviewInsect === id
                    ? 'bg-emerald-700 text-white border-emerald-700 ring-2 ring-emerald-300'
                    : solvedInsects.has(id)
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : currentIdx === idx
                        ? 'bg-violet-600 text-white border-violet-600'
                        : 'bg-slate-50 text-slate-500 border-slate-200'
                )}
              >
                {allInsectsSolved ? id : solvedInsects.has(id) ? '✓' : idx + 1}
              </button>
            ))}
          </div>
        </div>

        {/* Full Interactive Dichotomous Key Diagram (always visible and synced live!) */}
        <InteractiveKeyDiagram
          currentPath={currentPath}
          wrongPath={wrongPath}
          solvedInsects={solvedInsects}
          reviewInsect={reviewInsect}
          allSolved={allInsectsSolved}
          onPickBranch={handleDiagramPick}
          onSelectReview={(id) => setReviewInsect(id)}
        />

        {allInsectsSolved ? (
          <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
            <p className="text-lg font-black text-emerald-800 flex items-center justify-center gap-2">
              <CheckCircle2 size={22} /> 太棒了！你已透過二分叉檢索表成功鑑定出全部 6 隻昆蟲（A～F）！
            </p>
            <p className="text-xs font-bold text-emerald-700">
              點選下方任一隻昆蟲卡片，即可在上方完整檢索表中高亮回放牠的分類路徑：
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 pt-1">
              {(['A', 'B', 'C', 'D', 'E', 'F'] as InsectId[]).map((id) => {
                const selected = reviewInsect === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setReviewInsect(id)}
                    className={cn(
                      'bg-white rounded-xl p-2 border-2 text-center transition-all flex flex-col items-center',
                      selected
                        ? 'border-emerald-600 ring-2 ring-emerald-200 shadow-sm'
                        : 'border-emerald-100 hover:border-emerald-400'
                    )}
                  >
                    <InsectSVG id={id} size={74} />
                    <p className="text-xs font-black text-slate-800">昆蟲 {id}</p>
                    <p className="text-[10px] text-slate-500 leading-tight mt-0.5">
                      {EXPERIMENT_3_1_INSECTS[id].path.join(' → ')}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6 items-center">
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 flex flex-col items-center space-y-3">
              <span className="text-xs font-black text-violet-700 bg-violet-100 px-3 py-1 rounded-full">
                待鑑定未知樣本 #{currentIdx + 1}（目標：對照上方檢索表找出它是 A～F 中的哪一隻）
              </span>
              <InsectSVG id={activeInsect} size={185} />
              <p className="text-xs text-slate-500 text-center">
                提示：仔細觀察「背部斑紋」「步足上有無細毛」「觸角上有無細毛」
              </p>
            </div>

            <div className="space-y-4">
              {trail.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-black text-violet-700">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span>已選路徑：</span>
                    {trail.map((step, i) => (
                      <span key={i} className="px-2.5 py-1 rounded-md bg-violet-100">{step}</span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={resetCurrentWalk}
                    className="inline-flex items-center gap-1 text-slate-500 hover:text-violet-700 font-bold"
                  >
                    <RotateCcw size={13} /> 重選此隻
                  </button>
                </div>
              )}

              <div className="p-5 rounded-2xl bg-violet-50 border border-violet-200 space-y-4">
                <p className="font-black text-slate-900">{node.question}</p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => chooseBranch(node.left)}
                    className="p-4 rounded-xl bg-white border-2 border-violet-300 hover:border-violet-600 hover:bg-violet-600 hover:text-white font-black text-sm transition-all active:scale-95"
                  >
                    {node.left.label}
                  </button>
                  <button
                    type="button"
                    onClick={() => chooseBranch(node.right)}
                    className="p-4 rounded-xl bg-white border-2 border-violet-300 hover:border-violet-600 hover:bg-violet-600 hover:text-white font-black text-sm transition-all active:scale-95"
                  >
                    {node.right.label}
                  </button>
                </div>
              </div>

              {keyError && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-start gap-2">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <span>{keyError}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Required 3: Objective Trait Selection */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5">
          <TaskBadge type="required" label="必做 3" />
          <h2 className="text-xl font-black text-slate-900">客觀分類依據篩選（6 選 3）</h2>
        </div>
        <p className="text-sm text-slate-600">
          請勾選出 <strong>3 項適合</strong>用來製作檢索表的「客觀構造特徵」（剔除主觀感受或無客觀標準的條件）：
        </p>
        <div className="grid sm:grid-cols-3 gap-3">
          {TRAIT_CHOICES.map((t) => {
            const on = pickedTraits.has(t.id);
            return (
              <button
                key={t.id}
                type="button"
                disabled={traitDone}
                onClick={() => {
                  setTraitErr(false);
                  setPickedTraits((prev) => {
                    const next = new Set(prev);
                    if (next.has(t.id)) next.delete(t.id);
                    else next.add(t.id);
                    return next;
                  });
                }}
                className={cn(
                  'p-4 rounded-xl border-2 text-sm font-bold text-left transition-all',
                  traitDone && t.valid
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                    : on
                      ? 'bg-violet-50 border-violet-500 text-violet-900'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-400'
                )}
              >
                {on ? '☑ ' : '☐ '}
                {t.label}
              </button>
            );
          })}
        </div>
        {!traitDone ? (
          <div className="flex items-center justify-between gap-4">
            {traitErr ? (
              <p className="text-xs font-bold text-rose-600">
                有混到主觀條件或漏選喔！請只勾選「背上有無斑紋、步足有無細毛、觸角有無細毛」。
              </p>
            ) : (
              <span className="text-xs text-slate-400 font-bold">已勾選 {pickedTraits.size} 項</span>
            )}
            <button
              type="button"
              onClick={checkTraits}
              className="px-6 py-2.5 rounded-xl bg-slate-900 text-white font-black text-sm hover:bg-slate-800"
            >
              確認篩選結果
            </button>
          </div>
        ) : (
          <p className="text-xs font-black text-emerald-700">✓ 正確！檢索表必須選用客觀、可重複觀察的形態與構造特徵。</p>
        )}
      </div>

      <CompleteButton onClick={onComplete} isComplete={allComplete} incompleteTasks={incompleteTasks} />
    </div>
  );
}

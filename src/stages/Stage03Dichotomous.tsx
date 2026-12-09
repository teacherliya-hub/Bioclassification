import React, { useState } from 'react';
import { GitBranch, CheckCircle2, AlertCircle } from 'lucide-react';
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

interface TreeNode {
  question: string;
  left: { label: string; next: TreeNode | InsectId };
  right: { label: string; next: TreeNode | InsectId };
}

const KEY_TREE: TreeNode = {
  question: '第 1 層分類：觀察這隻昆蟲的背部，有斑紋嗎？',
  left: {
    label: '背上有斑紋',
    next: {
      question: '第 2 層分類：背上的斑紋是圓形點點嗎？',
      left: { label: '圓斑紋', next: 'C' },
      right: {
        label: '非圓斑紋（斜條紋）',
        next: {
          question: '第 3 層分類：觀察步足，步足上有細毛嗎？',
          left: { label: '步足有毛', next: 'B' },
          right: { label: '步足無毛', next: 'D' },
        },
      },
    },
  },
  right: {
    label: '背上無斑紋',
    next: {
      question: '第 2 層分類：觀察步足，步足上有細毛嗎？',
      left: { label: '步足有毛', next: 'A' },
      right: {
        label: '步足無毛',
        next: {
          question: '第 3 層分類：觀察頭部觸角，觸角上有細毛嗎？',
          left: { label: '觸角無毛', next: 'F' },
          right: { label: '觸角有毛', next: 'E' },
        },
      },
    },
  },
};

const INSECT_ORDER: InsectId[] = ['C', 'B', 'D', 'A', 'F', 'E'];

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
  const [solvedInsects, setSolvedInsects] = useState<Set<InsectId>>(new Set());
  const [keyError, setKeyError] = useState<string | null>(null);

  // Trait filter state
  const [pickedTraits, setPickedTraits] = useState<Set<string>>(new Set());
  const [traitDone, setTraitDone] = useState(false);
  const [traitErr, setTraitErr] = useState(false);

  const activeInsect = INSECT_ORDER[currentIdx];
  const allInsectsSolved = solvedInsects.size === INSECT_ORDER.length;

  const chooseBranch = (branch: { label: string; next: TreeNode | InsectId }) => {
    setKeyError(null);
    const nextTrail = [...trail, branch.label];
    if (typeof branch.next === 'string') {
      if (branch.next === activeInsect) {
        playFeedbackSound(true);
        const nextSolved = new Set(solvedInsects).add(activeInsect);
        setSolvedInsects(nextSolved);
        onScore(`s3_insect_${activeInsect}`, true, 1);
        setTrail([]);
        setNode(KEY_TREE);
        if (currentIdx < INSECT_ORDER.length - 1) {
          setCurrentIdx(currentIdx + 1);
        }
      } else {
        playFeedbackSound(false);
        onScore(`s3_insect_${activeInsect}`, false);
        setKeyError(`這條路徑會鑑定成昆蟲 ${branch.next}，請再仔細觀察左側樣本的斑紋、步足毛與觸角毛，重新選擇！`);
        setTrail([]);
        setNode(KEY_TREE);
      }
    } else {
      setTrail(nextTrail);
      setNode(branch.next);
    }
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
                  setCurrentIdx(idx);
                  setNode(KEY_TREE);
                  setTrail([]);
                  setKeyError(null);
                }}
                className={cn(
                  'w-8 h-8 rounded-lg font-black text-xs border transition-all',
                  solvedInsects.has(id)
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : currentIdx === idx
                      ? 'bg-violet-600 text-white border-violet-600'
                      : 'bg-slate-50 text-slate-500 border-slate-200'
                )}
              >
                {solvedInsects.has(id) ? '✓' : idx + 1}
              </button>
            ))}
          </div>
        </div>

        {allInsectsSolved ? (
          <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
            <p className="text-lg font-black text-emerald-800 flex items-center justify-center gap-2">
              <CheckCircle2 size={22} /> 太棒了！你已透過二分叉檢索表成功鑑定出全部 6 隻昆蟲（A～F）！
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-3">
              {(['A', 'B', 'C', 'D', 'E', 'F'] as InsectId[]).map((id) => (
                <div key={id} className="bg-white rounded-xl p-2 border border-emerald-100 text-center">
                  <InsectSVG id={id} size={74} />
                  <p className="text-xs font-black text-slate-800">昆蟲 {id}</p>
                  <p className="text-[10px] text-slate-500">{EXPERIMENT_3_1_INSECTS[id].path.join(' → ')}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6 items-center">
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 flex flex-col items-center space-y-3">
              <span className="text-xs font-black text-violet-700 bg-violet-100 px-3 py-1 rounded-full">
                待鑑定未知樣本 #{currentIdx + 1}（目標：找出它是 A～F 中的哪一隻）
              </span>
              <InsectSVG id={activeInsect} size={185} />
              <p className="text-xs text-slate-500 text-center">
                提示：仔細觀察「背部斑紋」「步足上有無細毛」「觸角上有無細毛」
              </p>
            </div>

            <div className="space-y-4">
              {trail.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 text-xs font-black text-violet-700">
                  <span>已選路徑：</span>
                  {trail.map((step, i) => (
                    <span key={i} className="px-2.5 py-1 rounded-md bg-violet-100">{step}</span>
                  ))}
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

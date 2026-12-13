import React, { useState } from 'react';
import { Sparkles, CheckCircle2 } from 'lucide-react';
import { StageProps } from '../types';
import { cn, playFeedbackSound } from '../lib/utils';
import {
  CompleteButton,
  FillInTheBlank,
  FillInTheBlankGroup,
  SectionHeader,
  TaskBadge,
} from '../components/SharedUI';
import { FungiComparisonSVG } from '../components/OriginalSVGs';

const FUNGI_ROWS = [
  { id: 'f_yeast', name: '酵母菌', cellCount: '單細胞', shape: '橢圓形（無菌絲）', repro: '出芽生殖（部分分裂）', use: '釀酒與製作麵包' },
  { id: 'f_mold', name: '黴菌（黑黴菌、青黴菌）', cellCount: '多細胞', shape: '多為絲狀（有菌絲）', repro: '孢子繁殖', use: '青黴菌可提煉盤尼西林' },
  { id: 'f_mushroom', name: '蕈類（香菇、靈芝、毒蠅傘）', cellCount: '多細胞', shape: '生殖構造多為傘狀（有菌絲）', repro: '孢子繁殖', use: '食用（香菇木耳）、保健（靈芝）或有毒（毒蠅傘）' },
];

const IMPOSTORS = [
  { id: 'imp_yeast', name: '酵母菌', answer: '真菌界', note: '單細胞真核真菌，無菌絲' },
  { id: 'imp_pen', name: '青黴菌', answer: '真菌界', note: '多細胞絲狀真菌，有菌絲' },
  { id: 'imp_lacto', name: '乳酸桿菌', answer: '原核生物界', note: '缺乏核膜（無細胞核）的細菌' },
  { id: 'imp_slime', name: '黏菌', answer: '原生生物界', note: '原生生物界的原生菌類' },
];

export default function Stage06Fungi({ onComplete, onScore }: StageProps) {
  const [blanksDone, setBlanksDone] = useState(false);

  // Required 2: P.85 comparison table
  const [tableAns, setTableAns] = useState<Record<string, string>>({});
  const [tableDone, setTableDone] = useState(false);
  const [tableErr, setTableErr] = useState(false);

  // Required 3: Impostor sorter
  const [impAns, setImpAns] = useState<Record<string, string>>({});
  const [impDone, setImpDone] = useState(false);
  const [impErr, setImpErr] = useState(false);

  const tableKeys = [
    { key: 'yeast_cell', expected: '單細胞' },
    { key: 'yeast_repro', expected: '出芽生殖（部分分裂）' },
    { key: 'mold_cell', expected: '多細胞' },
    { key: 'mold_repro', expected: '孢子繁殖' },
    { key: 'mush_cell', expected: '多細胞' },
    { key: 'mush_repro', expected: '孢子繁殖' },
  ];

  const checkTable = () => {
    const ok = tableKeys.every((k) => tableAns[k.key] === k.expected);
    if (ok) {
      playFeedbackSound(true);
      setTableDone(true);
      setTableErr(false);
      onScore('s6_p85_table', true, 1);
    } else {
      playFeedbackSound(false);
      setTableErr(true);
      onScore('s6_p85_table', false);
    }
  };

  const checkImpostors = () => {
    const ok = IMPOSTORS.every((i) => impAns[i.id] === i.answer);
    if (ok) {
      playFeedbackSound(true);
      setImpDone(true);
      setImpErr(false);
      onScore('s6_impostors', true, 1);
    } else {
      playFeedbackSound(false);
      setImpErr(true);
      onScore('s6_impostors', false);
    }
  };

  const allComplete = blanksDone && tableDone && impDone;
  const incompleteTasks: string[] = [];
  if (!blanksDone) incompleteTasks.push('完成真菌界課文填空（4 格）');
  if (!tableDone) incompleteTasks.push('完成課本 P.85 三類真菌比較表（6 格全對）');
  if (!impDone) incompleteTasks.push('完成「抓出偽裝者」4 種名稱含「菌」的生物歸類');

  return (
    <div className="space-y-8">
      <SectionHeader
        badge="第 6 關｜3-3 真菌界（P.84–85）"
        title="真菌界"
        subtitle="認識具有細胞壁、缺乏葉綠體、從外界吸收養分的真菌家族（酵母菌、黴菌與蕈類）。"
        icon={<Sparkles size={28} />}
        color="text-amber-700"
        bgColor="bg-amber-50 border-amber-200"
      />

      {/* Required 1: Blanks */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5">
          <TaskBadge type="required" label="必做 1" />
          <h2 className="text-xl font-black text-slate-900">課文重點填空</h2>
        </div>
        <FillInTheBlankGroup onScore={onScore} onAllCorrect={() => setBlanksDone(true)}>
          <p>
            1. 真菌界生物皆為真核生物，具有
            <FillInTheBlank qid="s6_b1" options={['葉綠體', '細胞壁', '偽足']} correct="細胞壁" />
            ，但缺乏
            <FillInTheBlank qid="s6_b2" options={['細胞核', '細胞膜', '葉綠體']} correct="葉綠體" />
            ，無法自行光合作用，須從外界吸收養分。
          </p>
          <p>
            2. 黴菌與蕈類為多細胞真菌，由
            <FillInTheBlank qid="s6_b3" options={['菌絲', '維管束', '纖毛']} correct="菌絲" />
            構成，主要以孢子繁殖。
          </p>
          <p>
            3. 酵母菌為單細胞真菌，不具菌絲，主要行
            <FillInTheBlank qid="s6_b4" options={['孢子繁殖', '出芽生殖', '種子繁殖']} correct="出芽生殖" />
            （也有些種類行分裂生殖），無氧時可分解醣類產生酒精與二氧化碳，常用於釀酒及製作麵包。
          </p>
        </FillInTheBlankGroup>
      </div>

      {/* Required 2: P.85 comparison table */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5">
          <TaskBadge type="required" label="必做 2" />
          <h2 className="text-xl font-black text-slate-900">課本 P.85 隨堂筆記：三類真菌比一比</h2>
        </div>
        <p className="text-sm text-slate-600">
          三類真菌都「<strong>有細胞壁、無葉綠體</strong>」。先觀察下方構造對照圖，再完成下表的單／多細胞與主要生殖方式比較：
        </p>

        <FungiComparisonSVG />

        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-slate-200 rounded-2xl overflow-hidden">
            <thead className="bg-amber-50 text-amber-950 font-black">
              <tr>
                <th className="p-3 text-left">真菌類別</th>
                <th className="p-3 text-left">單／多細胞</th>
                <th className="p-3 text-left">外形</th>
                <th className="p-3 text-left">主要生殖方式</th>
                <th className="p-3 text-left">生活關係</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {FUNGI_ROWS.map((row, idx) => {
                const prefix = idx === 0 ? 'yeast' : idx === 1 ? 'mold' : 'mush';
                return (
                  <tr key={row.id}>
                    <td className="p-3 font-black text-slate-900">{row.name}</td>
                    <td className="p-3">
                      <select
                        value={tableAns[`${prefix}_cell`] || ''}
                        disabled={tableDone}
                        onChange={(e) => {
                          setTableAns((p) => ({ ...p, [`${prefix}_cell`]: e.target.value }));
                          setTableErr(false);
                        }}
                        className="p-2 rounded-lg border-2 border-slate-200 font-bold text-xs"
                      >
                        <option value="">請選擇</option>
                        <option value="單細胞">單細胞</option>
                        <option value="多細胞">多細胞</option>
                      </select>
                    </td>
                    <td className="p-3 text-slate-600 text-xs font-medium">{row.shape}</td>
                    <td className="p-3">
                      <select
                        value={tableAns[`${prefix}_repro`] || ''}
                        disabled={tableDone}
                        onChange={(e) => {
                          setTableAns((p) => ({ ...p, [`${prefix}_repro`]: e.target.value }));
                          setTableErr(false);
                        }}
                        className="p-2 rounded-lg border-2 border-slate-200 font-bold text-xs"
                      >
                        <option value="">請選擇</option>
                        <option value="出芽生殖（部分分裂）">出芽生殖（部分分裂）</option>
                        <option value="孢子繁殖">孢子繁殖</option>
                      </select>
                    </td>
                    <td className="p-3 text-slate-600 text-xs">{row.use}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {!tableDone ? (
          <div className="flex items-center justify-between gap-4">
            {tableErr ? (
              <p className="text-xs font-bold text-rose-600">再檢查一下：只有酵母菌是單細胞且主要行出芽生殖喔！</p>
            ) : <span />}
            <button
              type="button"
              disabled={!tableKeys.every((k) => !!tableAns[k.key])}
              onClick={checkTable}
              className="px-7 py-3 rounded-xl bg-amber-600 text-white font-black text-sm hover:bg-amber-700 disabled:bg-slate-200 disabled:text-slate-400"
            >
              送出比較表
            </button>
          </div>
        ) : (
          <p className="text-xs font-black text-emerald-700 flex items-center gap-1.5">
            <CheckCircle2 size={16} /> 課本 P.85 比較表完全正確！
          </p>
        )}
      </div>

      {/* Required 3: Impostors */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5">
          <TaskBadge type="required" label="必做 3" />
          <h2 className="text-xl font-black text-slate-900">抓出偽裝者：名字都有「菌」，但屬於同一界嗎？</h2>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          {IMPOSTORS.map((item) => (
            <div
              key={item.id}
              className={cn(
                'p-4 rounded-2xl border-2 flex items-center justify-between gap-3',
                impDone ? 'bg-emerald-50 border-emerald-300' : 'bg-slate-50 border-slate-200'
              )}
            >
              <div>
                <p className="font-black text-slate-900">{item.name}</p>
                {impDone && <p className="text-xs text-emerald-700 font-medium">{item.note}</p>}
              </div>
              <select
                value={impAns[item.id] || ''}
                disabled={impDone}
                onChange={(e) => {
                  setImpAns((p) => ({ ...p, [item.id]: e.target.value }));
                  setImpErr(false);
                }}
                className="p-2.5 rounded-xl bg-white border-2 border-slate-200 font-bold text-sm"
              >
                <option value="">選擇界別</option>
                <option value="原核生物界">原核生物界</option>
                <option value="原生生物界">原生生物界</option>
                <option value="真菌界">真菌界</option>
              </select>
            </div>
          ))}
        </div>
        {!impDone ? (
          <div className="flex items-center justify-between gap-4">
            {impErr ? (
              <p className="text-xs font-bold text-rose-600">提示：乳酸桿菌無細胞核屬原核；黏菌屬於原生生物界喔！</p>
            ) : <span />}
            <button
              type="button"
              disabled={!IMPOSTORS.every((i) => !!impAns[i.id])}
              onClick={checkImpostors}
              className="px-7 py-3 rounded-xl bg-slate-900 text-white font-black text-sm hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400"
            >
              確認歸類結果
            </button>
          </div>
        ) : (
          <p className="text-xs font-black text-emerald-700 flex items-center gap-1.5">
            <CheckCircle2 size={16} /> 太棒了！以後看到「菌」字就不會亂猜了！
          </p>
        )}
      </div>

      <CompleteButton onClick={onComplete} isComplete={allComplete} incompleteTasks={incompleteTasks} />
    </div>
  );
}

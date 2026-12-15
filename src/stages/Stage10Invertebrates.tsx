import React, { useState } from 'react';
import { Bug, CheckCircle2 } from 'lucide-react';
import { StageProps } from '../types';
import { getOrganismById } from '../data/organisms';
import { cn, playFeedbackSound } from '../lib/utils';
import {
  CompleteButton,
  FillInTheBlank,
  FillInTheBlankGroup,
  OptionalBonusBox,
  SectionHeader,
  TaskBadge,
} from '../components/SharedUI';
import { ArthropodAnatomySVG } from '../components/OriginalSVGs';

const MARINE_IMPOSTORS = [
  { id: 'jellyfish', name: '水母', answer: '刺絲胞動物門', note: '觸手具有刺絲胞，無脊椎骨' },
  { id: 'cuttlefish', name: '烏賊', answer: '軟體動物門', note: '身體柔軟，殼藏在背面皮膚下（內殼）' },
  { id: 'octopus', name: '章魚', answer: '軟體動物門', note: '身體柔軟，外殼已退化' },
  { id: 'starfish', name: '海星', answer: '棘皮動物門', note: '表面有棘、具管足，生活於海中' },
  { id: 'sea_cucumber', name: '海參', answer: '棘皮動物門', note: '棘已退化成皮膚裡的小骨片，仍具管足' },
];

const INSECT_DETECTIVE_ITEMS = [
  { id: 'ant', name: '螞蟻', traits: '身體分頭胸腹 3 部分，具 3 對步足', answer: '昆蟲' },
  { id: 'myrmarachne', name: '蟻蛛', traits: '外形像螞蟻，但身體分頭胸部與腹、具 4 對步足', answer: '蛛形類（蜘蛛）' },
  { id: 'silverfish', name: '衣魚', traits: '沒有翅膀，但身體分頭胸腹 3 部分、具 3 對步足', answer: '昆蟲' },
  { id: 'butterfly', name: '蝴蝶', traits: '具翅膀，頭胸腹 3 部分、3 對步足', answer: '昆蟲' },
  { id: 'spider', name: '蜘蛛', traits: '頭胸部與腹部 2 部分，4 對步足', answer: '蛛形類（蜘蛛）' },
  { id: 'crayfish', name: '螯蝦', traits: '頭胸部與腹部，5 對步足（第 1 對膨大為螯足）', answer: '甲殼類' },
];

export default function Stage10Invertebrates({ onComplete, onScore }: StageProps) {
  const [blanksDone, setBlanksDone] = useState(false);

  // Required 2: Marine non-fish impostors
  const [impAns, setImpAns] = useState<Record<string, string>>({});
  const [impDone, setImpDone] = useState(false);
  const [impErr, setImpErr] = useState(false);

  // Optional Bonus: Insect Detective (moved to optional per teacher's review!)
  const [detAns, setDetAns] = useState<Record<string, string>>({});
  const [detDone, setDetDone] = useState(false);
  const [detErr, setDetErr] = useState(false);

  const checkImpostors = () => {
    const ok = MARINE_IMPOSTORS.every((m) => impAns[m.id] === m.answer);
    if (ok) {
      playFeedbackSound(true);
      setImpDone(true);
      setImpErr(false);
      onScore('s10_marine_impostors', true, 1);
    } else {
      playFeedbackSound(false);
      setImpErr(true);
      onScore('s10_marine_impostors', false);
    }
  };

  const checkDetective = () => {
    const ok = INSECT_DETECTIVE_ITEMS.every((item) => detAns[item.id] === item.answer);
    if (ok) {
      playFeedbackSound(true);
      setDetDone(true);
      setDetErr(false);
      onScore('s10_opt_insect_detective', 50);
    } else {
      playFeedbackSound(false);
      setDetErr(true);
    }
  };

  const allComplete = blanksDone && impDone;
  const incompleteTasks: string[] = [];
  if (!blanksDone) incompleteTasks.push('完成無脊椎動物六大門課文填空（6 格）');
  if (!impDone) incompleteTasks.push('完成「清除名不符實的外來者」5 種海洋無脊椎動物歸類');

  return (
    <div className="space-y-8">
      <SectionHeader
        badge="第 10 關｜3-5 動物界・無脊椎動物（P.97–102）"
        title="無脊椎動物六大門"
        subtitle="認識刺絲胞、扁形、軟體、環節、節肢、棘皮六大門的核心構造，破除海洋俗名陷阱。"
        icon={<Bug size={28} />}
        color="text-orange-700"
        bgColor="bg-orange-50 border-orange-200"
      />

      {/* Required 1: Blanks */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5">
          <TaskBadge type="required" label="必做 1" />
          <h2 className="text-xl font-black text-slate-900">六大門構造特徵填空</h2>
        </div>
        <FillInTheBlankGroup onScore={onScore} onAllCorrect={() => setBlanksDone(true)}>
          <p>
            1. 刺絲胞動物（水螅、水母、珊瑚蟲、海葵）皆生活在水中，口周圍的觸手具有
            <FillInTheBlank qid="s10_b1" options={['管足', '刺絲胞', '外骨骼']} correct="刺絲胞" />
            ，可協助防禦與捕食。
          </p>
          <p>
            2. 扁形動物（渦蟲、中華肝吸蟲）身體扁平，以
            <FillInTheBlank qid="s10_b2" options={['維管束', '循環系統', '擴散作用']} correct="擴散作用" />
            運送氣體與養分；環節動物（水蛭、蚯蚓）則身體
            <FillInTheBlank qid="s10_b3" options={['分節', '有硬殼', '有棘']} correct="分節" />
            、細長柔軟且體節相似。
          </p>
          <p>
            3. 節肢動物是動物界種類最多的一門，體表具
            <FillInTheBlank qid="s10_b4" options={['內骨骼', '刺絲胞', '外骨骼']} correct="外骨骼" />
            防失水，發育成長時必須
            <FillInTheBlank qid="s10_b5" options={['蛻皮', '出芽', '斷裂']} correct="蛻皮" />
            ；棘皮動物生活於海中，具棘與
            <FillInTheBlank qid="s10_b6" options={['偽足', '管足', '纖毛']} correct="管足" />
            。
          </p>
        </FillInTheBlankGroup>
      </div>

      {/* Required 2: Marine Non-fish Impostors */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5">
          <TaskBadge type="required" label="必做 2" />
          <h2 className="text-xl font-black text-slate-900">清除名不符實的外來者（牠們都不是魚類！）</h2>
        </div>
        <p className="text-sm text-slate-600">
          以下 5 種動物生活在海裡，名字常帶有「魚」或「海」，但牠們都<strong>沒有脊椎骨</strong>。請把牠們歸回正確的動物門：
        </p>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {MARINE_IMPOSTORS.map((m) => {
            const org = getOrganismById(m.id);
            return (
              <div
                key={m.id}
                className={cn(
                  'rounded-2xl overflow-hidden border-2 bg-slate-50 flex flex-col',
                  impDone ? 'border-emerald-400 bg-emerald-50/40' : 'border-slate-200'
                )}
              >
                <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                  <img src={org.image} alt={m.name} className="w-full h-full object-contain" />
                </div>
                <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="font-black text-slate-900">{m.name}</p>
                    {impDone && <p className="text-xs text-emerald-700 font-medium mt-0.5">{m.note}</p>}
                  </div>
                  <select
                    value={impAns[m.id] || ''}
                    disabled={impDone}
                    onChange={(e) => {
                      setImpAns((p) => ({ ...p, [m.id]: e.target.value }));
                      setImpErr(false);
                    }}
                    className="w-full p-2.5 rounded-xl bg-white border-2 border-slate-200 font-bold text-xs"
                  >
                    <option value="">選擇所屬動物門...</option>
                    {['刺絲胞動物門', '軟體動物門', '棘皮動物門', '扁形動物門'].map((o) => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}
        </div>

        {!impDone ? (
          <div className="flex items-center justify-between gap-4">
            {impErr ? (
              <p className="text-xs font-bold text-rose-600">
                提示：烏賊（內殼）與章魚（殼退化）屬軟體動物門；海星與海參（棘退化為小骨片）屬棘皮動物門！
              </p>
            ) : <span />}
            <button
              type="button"
              disabled={!MARINE_IMPOSTORS.every((m) => !!impAns[m.id])}
              onClick={checkImpostors}
              className="px-7 py-3 rounded-xl bg-orange-600 text-white font-black text-sm hover:bg-orange-700 disabled:bg-slate-200 disabled:text-slate-400 shrink-0"
            >
              確認歸位
            </button>
          </div>
        ) : (
          <p className="text-xs font-black text-emerald-700 flex items-center gap-1.5">
            <CheckCircle2 size={16} /> 全部歸位完成！記得：烏賊有內殼、章魚的殼退化、海參的棘退化，但都屬於無脊椎動物。
          </p>
        )}
      </div>

      {/* Optional Bonus: Insect Detective (per teacher's review!) */}
      <OptionalBonusBox title="昆蟲偵探社：螞蟻 vs 蟻蛛（P.101–102）" completed={detDone}>
        <ArthropodAnatomySVG />
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm bg-white rounded-2xl overflow-hidden border border-amber-200">
            <thead className="bg-amber-100/80 text-amber-950 font-black">
              <tr>
                <th className="p-2.5 text-left">節肢動物類群</th>
                <th className="p-2.5 text-left">身體分區</th>
                <th className="p-2.5 text-left">步足對數</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-amber-100">
              <tr><td className="p-2.5 font-bold">昆蟲（螞蟻、蝴蝶、衣魚）</td><td className="p-2.5">頭、胸、腹 3 部分</td><td className="p-2.5 font-bold">3 對</td></tr>
              <tr><td className="p-2.5 font-bold">蛛形類（蜘蛛、蟻蛛）</td><td className="p-2.5">頭胸部、腹部 2 部分</td><td className="p-2.5 font-bold">4 對</td></tr>
              <tr><td className="p-2.5 font-bold">甲殼類（螯蝦、螃蟹）</td><td className="p-2.5">頭胸部、腹部</td><td className="p-2.5 font-bold">大多 5 對</td></tr>
            </tbody>
          </table>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {INSECT_DETECTIVE_ITEMS.map((item) => {
            const org = getOrganismById(item.id);
            return (
              <div key={item.id} className="bg-white rounded-2xl overflow-hidden border border-amber-200 flex flex-col">
                <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                  <img src={org.image} alt={item.name} className="w-full h-full object-contain" />
                </div>
                <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="font-black text-slate-900 text-sm">{item.name}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{item.traits}</p>
                  </div>
                  <select
                    value={detAns[item.id] || ''}
                    disabled={detDone}
                    onChange={(e) => {
                      setDetAns((p) => ({ ...p, [item.id]: e.target.value }));
                      setDetErr(false);
                    }}
                    className="w-full p-2 rounded-lg border-2 border-slate-200 font-bold text-xs"
                  >
                    <option value="">選擇類群...</option>
                    <option value="昆蟲">昆蟲</option>
                    <option value="蛛形類（蜘蛛）">蛛形類（蜘蛛）</option>
                    <option value="甲殼類">甲殼類</option>
                  </select>
                </div>
              </div>
            );
          })}
        </div>

        {!detDone && (
          <div className="flex items-center justify-between gap-4">
            {detErr ? (
              <p className="text-xs font-bold text-rose-600">提示：蟻蛛有 4 對步足是蜘蛛；衣魚雖無翅但有 3 對步足仍是昆蟲！</p>
            ) : <span />}
            <button
              type="button"
              disabled={!INSECT_DETECTIVE_ITEMS.every((i) => !!detAns[i.id])}
              onClick={checkDetective}
              className="px-6 py-2.5 rounded-xl bg-amber-600 text-white font-black text-xs sm:text-sm hover:bg-amber-700 disabled:bg-slate-200 disabled:text-slate-400"
            >
              送出偵探鑑定（加分 +50）
            </button>
          </div>
        )}
      </OptionalBonusBox>

      <CompleteButton onClick={onComplete} isComplete={allComplete} incompleteTasks={incompleteTasks} />
    </div>
  );
}

import React, { useState } from 'react';
import { Fish, CheckCircle2 } from 'lucide-react';
import { StageProps } from '../types';
import { getOrganismById } from '../data/organisms';
import { cn, playFeedbackSound } from '../lib/utils';
import {
  CompleteButton,
  DisclaimerBanner,
  FillInTheBlank,
  FillInTheBlankGroup,
  OptionalBonusBox,
  SectionHeader,
  TaskBadge,
} from '../components/SharedUI';

const VERTEBRATE_TABLE = [
  { group: '魚類', surface: '大多具鱗片', breath: '鰓', fert: '大多體外受精', repro: '大多卵生', temp: '外溫' },
  { group: '兩生類', surface: '皮膚薄而溼潤', breath: '幼體用鰓；成體用肺和皮膚', fert: '大多體外受精', repro: '卵生', temp: '外溫' },
  { group: '爬蟲類', surface: '鱗片或骨板', breath: '肺', fert: '體內受精', repro: '大多卵生（卵具外殼）', temp: '外溫' },
  { group: '鳥類', surface: '羽毛', breath: '肺（有氣囊輔助）', fert: '體內受精', repro: '卵生（卵具硬殼）', temp: '內溫' },
  { group: '哺乳類', surface: '毛髮', breath: '肺', fert: '體內受精', repro: '大多胎生', temp: '內溫' },
];

const SPECIES_QUICK_MATCH = [
  { id: 'sp1', name: '樹蛙', clue: '皮膚薄而溼潤、體外受精', answer: '兩生類' },
  { id: 'sp2', name: '海馬', clue: '用鰓呼吸、具鰭與鰓蓋', answer: '魚類' },
  { id: 'sp3', name: '企鵝', clue: '不會飛，但體表覆有羽毛、內溫、卵生', answer: '鳥類' },
  { id: 'sp4', name: '鴨嘴獸', clue: '少數卵生，但具毛髮且用乳汁哺育幼體', answer: '哺乳類' },
  { id: 'sp5', name: '袋鼠', clue: '胎盤較不發達的有袋類，幼體於育兒袋發育', answer: '哺乳類' },
];

const MARINE_MAMMALS = [
  { label: '照片 A', id: 'seal', clue: '前肢呈鰭狀、無發達犬齒、無外耳殼', answer: '斑海豹' },
  { label: '照片 B', id: 'sea_lion', clue: '前肢呈鰭狀、無發達犬齒、有外耳殼', answer: '紐西蘭海獅' },
  { label: '照片 C', id: 'walrus', clue: '前肢呈鰭狀、有兩隻發達的長犬齒', answer: '海象' },
  { label: '照片 D', id: 'manatee', clue: '前肢呈槳狀（海牛目）', answer: '西印度海牛' },
];

const HABITAT_CASES = [
  {
    id: 'hab1',
    animal: '檔案 1：樹蛙（兩生類）',
    structure: '已知構造：皮膚薄而溼潤可協助呼吸；多在水中或潮溼處產卵，卵沒有硬殼。',
    q: '根據上述構造，為什麼樹蛙多生活在潮溼的環境？',
    options: [
      '皮膚須保持溼潤且無殼卵容易乾燥失水，因此受限於潮溼環境',
      '因為樹蛙為了學習游泳而長出溼潤皮膚',
    ],
    answer: '皮膚須保持溼潤且無殼卵容易乾燥失水，因此受限於潮溼環境',
  },
  {
    id: 'hab2',
    animal: '檔案 2：蜥蜴（爬蟲類）',
    structure: '已知構造：體表具鱗片減少水分散失；行體內受精；卵具有外殼保護。',
    q: '根據上述構造，為什麼蜥蜴能在較乾燥的陸地生活與繁殖？',
    options: [
      '鱗片可減少水分散失，體內受精不須外界的水，卵殼保護胚胎不易乾掉',
      '因為蜥蜴比兩生類高等、進化等級比較高',
    ],
    answer: '鱗片可減少水分散失，體內受精不須外界的水，卵殼保護胚胎不易乾掉',
  },
  {
    id: 'hab3',
    animal: '檔案 3：鳥類',
    structure: '已知構造：骨骼中空質輕、肺延伸出氣囊、前肢為翅膀、體表覆有羽毛。',
    q: '根據上述構造，這些特徵如何協助鳥類飛行？',
    options: [
      '中空骨骼使身體較輕、氣囊協助呼吸、翅膀與羽毛可產生飛行所需的升力',
      '因為鳥類為了飛上天空而努力拍打翅膀才長出羽毛',
    ],
    answer: '中空骨骼使身體較輕、氣囊協助呼吸、翅膀與羽毛可產生飛行所需的升力',
  },
];

const EXCEPTION_QUIZ = [
  {
    id: 'ex1',
    q: '課本 P.112 註明魚類「大多」為體外受精，其實課本介紹的軟骨魚（如鯊魚、魟魚）大多行哪種受精方式？',
    options: ['體內受精', '體外受精'],
    answer: '體內受精',
    note: '軟骨魚（鯊魚、魟魚）行體內受精，卵生與胎生皆有；兩生類中的蠑螈也多為體內受精，這正是分類表必須加「大多」的原因！',
  },
  {
    id: 'ex2',
    q: '山椒魚與鯨魚都生活於水域或潮溼環境，牠們分別屬於哪一綱？',
    options: ['山椒魚→兩生類；鯨魚→哺乳類', '山椒魚→魚類；鯨魚→魚類'],
    answer: '山椒魚→兩生類；鯨魚→哺乳類',
    note: '鯨魚具有適合水中生活的流線體型與鰭狀前肢，但用肺呼吸且胎生哺乳，屬於哺乳類（絕非「退化」）。',
  },
];

export default function Stage11Vertebrates({ onComplete, onScore }: StageProps) {
  const [blanksDone, setBlanksDone] = useState(false);

  // Required 2: Species quick match
  const [spAns, setSpAns] = useState<Record<string, string>>({});
  const [spDone, setSpDone] = useState(false);
  const [spErr, setSpErr] = useState(false);

  // Required 3: Marine mammals dichotomous key (P.109 Activity 3-2)
  const [mmAns, setMmAns] = useState<Record<string, string>>({});
  const [mmHairQ, setMmHairQ] = useState('');
  const [mmDone, setMmDone] = useState(false);
  const [mmErr, setMmErr] = useState(false);

  // Optional 4: Habitat diagnosis (+50)
  const [habOk, setHabOk] = useState<Set<string>>(new Set());
  const [habAwarded, setHabAwarded] = useState(false);

  // Optional 5: Exceptions (+50)
  const [exOk, setExOk] = useState<Set<string>>(new Set());
  const [exAwarded, setExAwarded] = useState(false);

  const checkSpecies = () => {
    const ok = SPECIES_QUICK_MATCH.every((s) => spAns[s.id] === s.answer);
    if (ok) {
      playFeedbackSound(true);
      setSpDone(true);
      setSpErr(false);
      onScore('s11_species_match', true, 1);
    } else {
      playFeedbackSound(false);
      setSpErr(true);
      onScore('s11_species_match', false);
    }
  };

  const checkMarineMammals = () => {
    const okCards = MARINE_MAMMALS.every((m) => mmAns[m.id] === m.answer);
    const okHair = mmHairQ === '是，4 種皆屬哺乳類，體表具有毛髮';
    if (okCards && okHair) {
      playFeedbackSound(true);
      setMmDone(true);
      setMmErr(false);
      onScore('s11_marine_mammals', true, 1);
    } else {
      playFeedbackSound(false);
      setMmErr(true);
      onScore('s11_marine_mammals', false);
    }
  };

  const pickHab = (id: string, choice: string, answer: string) => {
    if (habOk.has(id)) return;
    if (choice === answer) {
      playFeedbackSound(true);
      const next = new Set(habOk).add(id);
      setHabOk(next);
      if (next.size === HABITAT_CASES.length && !habAwarded) {
        setHabAwarded(true);
        onScore('s11_opt_habitat', 50);
      }
    } else {
      playFeedbackSound(false);
    }
  };

  const pickEx = (id: string, choice: string, answer: string) => {
    if (exOk.has(id)) return;
    if (choice === answer) {
      playFeedbackSound(true);
      const next = new Set(exOk).add(id);
      setExOk(next);
      if (next.size === EXCEPTION_QUIZ.length && !exAwarded) {
        setExAwarded(true);
        onScore('s11_opt_exceptions', 50);
      }
    } else {
      playFeedbackSound(false);
    }
  };

  const allComplete = blanksDone && spDone && mmDone;
  const incompleteTasks: string[] = [];
  if (!blanksDone) incompleteTasks.push('完成脊椎動物五大綱課文填空（6 格）');
  if (!spDone) incompleteTasks.push('完成五大綱指定物種快配（5 題全對）');
  if (!mmDone) incompleteTasks.push('完成課本探討活動 3-2「海洋哺乳動物分類挑戰」（4 張照片＋想一想）');

  return (
    <div className="space-y-8">
      <SectionHeader
        badge="第 11 關｜3-5 動物界・脊索動物門脊椎動物（P.103–109、P.112）"
        title="脊椎動物五大綱"
        subtitle="以平行並列的構造與生理特徵認識魚類、兩生類、爬蟲類、鳥類與哺乳類。"
        icon={<Fish size={28} />}
        color="text-blue-700"
        bgColor="bg-blue-50 border-blue-200"
      />

      {/* Required 1: Blanks */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5">
          <TaskBadge type="required" label="必做 1" />
          <h2 className="text-xl font-black text-slate-900">五大綱核心特徵填空</h2>
        </div>
        <FillInTheBlankGroup onScore={onScore} onAllCorrect={() => setBlanksDone(true)}>
          <p>
            1. 魚類用鰓呼吸、具鰭協助運動：軟骨魚（鯊魚、魟魚）具有
            <FillInTheBlank qid="s11_b1" options={['鰓蓋', '鰓裂', '氣囊']} correct="鰓裂" />
            ；硬骨魚（蝶魚、海馬、彈塗魚）鰓外側大多有
            <FillInTheBlank qid="s11_b2" options={['鰓蓋', '骨板', '羽毛']} correct="鰓蓋" />
            保護。
          </p>
          <p>
            2. 兩生類幼體用鰓呼吸，成體用肺與
            <FillInTheBlank qid="s11_b3" options={['皮膚', '鱗片', '鰓蓋']} correct="皮膚" />
            呼吸，大多行體外受精；爬蟲類體表具有
            <FillInTheBlank qid="s11_b4" options={['羽毛', '鱗片或骨板', '黏液']} correct="鱗片或骨板" />
            減少水分散失，行體內受精且卵具外殼。
          </p>
          <p>
            3. 鳥類體表覆有
            <FillInTheBlank qid="s11_b5" options={['羽毛', '毛髮', '骨板']} correct="羽毛" />
            （現生鳥類特有構造），骨骼中空並具氣囊協助飛行，眼睛有瞬膜保護
            <span className="text-xs text-slate-500">（註：瞬膜非鳥類特有，爬蟲類、鯊魚與部分哺乳類也有）</span>。
          </p>
          <p>
            4. 哺乳類體表多具毛髮，且具有
            <FillInTheBlank qid="s11_b6" options={['乳腺', '氣囊', '鰓蓋']} correct="乳腺" />
            可分泌乳汁哺育幼體，大多為胎生（鴨嘴獸與針鼴為少數卵生哺乳類）。
          </p>
        </FillInTheBlankGroup>
      </div>

      {/* Required 2: Parallel 5-class summary table + Species Quick Match */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-center gap-2.5">
          <TaskBadge type="required" label="必做 2" />
          <h2 className="text-xl font-black text-slate-900">五大綱平行特徵表（對齊課本 P.112）與物種快配</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm border border-slate-200 rounded-2xl overflow-hidden">
            <thead className="bg-blue-50 text-blue-950 font-black">
              <tr>
                <th className="p-3 text-left">綱別（平行並列）</th>
                <th className="p-3 text-left">體表構造</th>
                <th className="p-3 text-left">呼吸器官</th>
                <th className="p-3 text-left">受精方式*</th>
                <th className="p-3 text-left">生殖方式*</th>
                <th className="p-3 text-left">體溫</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {VERTEBRATE_TABLE.map((row) => (
                <tr key={row.group}>
                  <td className="p-3 font-black text-slate-900 whitespace-nowrap">{row.group}</td>
                  <td className="p-3 text-slate-700">{row.surface}</td>
                  <td className="p-3 text-slate-700">{row.breath}</td>
                  <td className="p-3 font-bold text-blue-800">{row.fert}</td>
                  <td className="p-3 font-bold text-slate-700">{row.repro}</td>
                  <td className="p-3 font-bold text-slate-700">{row.temp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          * 依課本 P.112 註腳，表格為大部分物種之情形（故保留「大多」限定詞，少數例外詳見下方選做加分區）。五大綱為各自適應不同棲地的平行分類群，無高低之分。
        </p>

        <div className="space-y-3">
          <h3 className="font-black text-slate-800 text-base">指定物種歸綱快配（5 題，答案唯一）：</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            {SPECIES_QUICK_MATCH.map((s) => (
              <div
                key={s.id}
                className={cn(
                  'p-4 rounded-2xl border-2 flex items-center justify-between gap-3',
                  spDone ? 'bg-emerald-50 border-emerald-300' : 'bg-slate-50 border-slate-200'
                )}
              >
                <div>
                  <p className="font-black text-slate-900">{s.name}</p>
                  <p className="text-xs text-slate-500">{s.clue}</p>
                </div>
                <select
                  value={spAns[s.id] || ''}
                  disabled={spDone}
                  onChange={(e) => {
                    setSpAns((p) => ({ ...p, [s.id]: e.target.value }));
                    setSpErr(false);
                  }}
                  className="p-2 rounded-xl bg-white border-2 border-slate-200 font-bold text-xs shrink-0"
                >
                  <option value="">選擇綱別</option>
                  {['魚類', '兩生類', '爬蟲類', '鳥類', '哺乳類'].map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
          {!spDone ? (
            <div className="flex items-center justify-between gap-4">
              {spErr ? (
                <p className="text-xs font-bold text-rose-600">再檢查一下：海馬屬魚類、企鵝有羽毛屬鳥類、鴨嘴獸與袋鼠屬哺乳類喔！</p>
              ) : <span />}
              <button
                type="button"
                disabled={!SPECIES_QUICK_MATCH.every((s) => !!spAns[s.id])}
                onClick={checkSpecies}
                className="px-7 py-2.5 rounded-xl bg-blue-700 text-white font-black text-sm hover:bg-blue-800 disabled:bg-slate-200 disabled:text-slate-400"
              >
                確認 5 題配對
              </button>
            </div>
          ) : (
            <p className="text-xs font-black text-emerald-700 flex items-center gap-1.5">
              <CheckCircle2 size={15} /> 指定物種歸綱全部正確！
            </p>
          )}
        </div>
      </div>

      {/* Required 3: Activity 3-2 Marine Mammals Dichotomous Key (retained as Required per teacher's decision!) */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-center gap-2.5">
          <TaskBadge type="required" label="必做 3" />
          <h2 className="text-xl font-black text-slate-900">課本探討活動 3-2：海洋哺乳動物分類挑戰（P.109、P.115）</h2>
        </div>

        <DisclaimerBanner text="📌 下方阿翰的二分叉檢索表為辨認這 4 種海洋哺乳類的工具，分歧順序不代表演化順序。" />

        <div className="p-5 rounded-2xl bg-sky-50 border border-sky-200 text-xs sm:text-sm space-y-1.5 font-bold text-sky-950">
          <p className="font-black text-sky-800">🔎 阿翰的二分叉檢索表（課本 P.109）：</p>
          <p>• <strong>前肢呈槳狀</strong> → <span className="text-emerald-700">西印度海牛</span></p>
          <p>• <strong>前肢呈鰭狀</strong> → 有發達的犬齒 → <span className="text-emerald-700">海象</span></p>
          <p>• <strong>前肢呈鰭狀</strong> → 無發達的犬齒 → 有外耳殼 → <span className="text-emerald-700">紐西蘭海獅</span></p>
          <p>• <strong>前肢呈鰭狀</strong> → 無發達的犬齒 → 無外耳殼 → <span className="text-emerald-700">斑海豹</span></p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {MARINE_MAMMALS.map((m) => {
            const org = getOrganismById(m.id);
            return (
              <div
                key={m.id}
                className={cn(
                  'rounded-2xl overflow-hidden border-2 bg-slate-50 flex flex-col',
                  mmDone ? 'border-emerald-400 bg-emerald-50/40' : 'border-slate-200'
                )}
              >
                <div className="aspect-[4/3] bg-slate-100 overflow-hidden relative">
                  <img src={org.image} alt={m.label} className="w-full h-full object-contain" />
                  <span className="absolute top-2 left-2 bg-slate-900/80 text-white text-xs font-black px-2.5 py-0.5 rounded-lg">
                    {m.label}
                  </span>
                </div>
                <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                  <p className="text-xs text-slate-600 font-bold leading-relaxed">特徵：{m.clue}</p>
                  <select
                    value={mmAns[m.id] || ''}
                    disabled={mmDone}
                    onChange={(e) => {
                      setMmAns((p) => ({ ...p, [m.id]: e.target.value }));
                      setMmErr(false);
                    }}
                    className="w-full p-2 rounded-lg bg-white border-2 border-slate-200 font-bold text-xs"
                  >
                    <option value="">對照檢索表選擇...</option>
                    {['斑海豹', '紐西蘭海獅', '海象', '西印度海牛'].map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
          <p className="text-sm font-black text-slate-900">想一想（P.109）：「體毛」是否為這 4 種海洋動物的共同特徵？</p>
          <div className="flex flex-wrap gap-2">
            {[
              '是，4 種皆屬哺乳類，體表具有毛髮',
              '不是，生活在海裡的動物都沒有毛髮',
            ].map((opt) => (
              <button
                key={opt}
                type="button"
                disabled={mmDone}
                onClick={() => {
                  setMmHairQ(opt);
                  setMmErr(false);
                }}
                className={cn(
                  'px-4 py-2.5 rounded-xl border-2 text-xs sm:text-sm font-bold transition-all',
                  mmHairQ === opt
                    ? 'bg-blue-50 border-blue-500 text-blue-900'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300'
                )}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {!mmDone ? (
          <div className="flex items-center justify-between gap-4">
            {mmErr ? (
              <p className="text-xs font-bold text-rose-600">再對照一次檢索表：槳狀＝海牛、長犬齒＝海象、有外耳殼＝海獅、無外耳殼＝海豹；且四者皆具毛髮！</p>
            ) : <span />}
            <button
              type="button"
              disabled={!MARINE_MAMMALS.every((m) => !!mmAns[m.id]) || !mmHairQ}
              onClick={checkMarineMammals}
              className="px-7 py-3 rounded-xl bg-slate-900 text-white font-black text-sm hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 shrink-0"
            >
              確認海洋哺乳動物鑑定
            </button>
          </div>
        ) : (
          <p className="text-xs font-black text-emerald-700 flex items-center gap-1.5">
            <CheckCircle2 size={16} /> 探討活動 3-2 全部答對！（補充 P.115：海豹、海獅、海象皆屬食肉目；海牛屬海牛目。）
          </p>
        )}
      </div>

      {/* Optional 4: Structure -> Habitat Diagnosis (Zero Teleology!) */}
      <OptionalBonusBox title="構造與棲地條件診斷室（已知構造 → 推論環境條件）" completed={habAwarded}>
        <div className="space-y-4">
          {HABITAT_CASES.map((h) => {
            const ok = habOk.has(h.id);
            return (
              <div key={h.id} className="p-4 rounded-2xl bg-white border border-amber-200 space-y-2.5">
                <p className="text-xs font-black text-amber-800">{h.animal}</p>
                <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg">{h.structure}</p>
                <p className="font-bold text-slate-900 text-sm">{h.q}</p>
                <div className="space-y-2">
                  {h.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      disabled={ok}
                      onClick={() => pickHab(h.id, opt, h.answer)}
                      className={cn(
                        'w-full text-left px-4 py-2.5 rounded-xl border-2 text-xs sm:text-sm font-bold transition-all',
                        ok && opt === h.answer
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-amber-400'
                      )}
                    >
                      {opt} {ok && opt === h.answer && '✓'}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </OptionalBonusBox>

      {/* Optional 5: Real-world Exceptions */}
      <OptionalBonusBox title="進階例外與迷思挑戰（軟骨魚、蠑螈、山椒魚與鯨魚）" completed={exAwarded}>
        <div className="space-y-4">
          {EXCEPTION_QUIZ.map((ex) => {
            const ok = exOk.has(ex.id);
            return (
              <div key={ex.id} className="p-4 rounded-2xl bg-white border border-amber-200 space-y-2.5">
                <p className="font-bold text-slate-900 text-sm">{ex.q}</p>
                <div className="grid sm:grid-cols-2 gap-2">
                  {ex.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      disabled={ok}
                      onClick={() => pickEx(ex.id, opt, ex.answer)}
                      className={cn(
                        'text-left px-4 py-2.5 rounded-xl border-2 text-xs sm:text-sm font-bold transition-all',
                        ok && opt === ex.answer
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-amber-400'
                      )}
                    >
                      {opt} {ok && opt === ex.answer && '✓'}
                    </button>
                  ))}
                </div>
                {ok && <p className="text-xs font-medium text-emerald-800">💡 {ex.note}</p>}
              </div>
            );
          })}
        </div>
      </OptionalBonusBox>

      <CompleteButton onClick={onComplete} isComplete={allComplete} incompleteTasks={incompleteTasks} />
    </div>
  );
}

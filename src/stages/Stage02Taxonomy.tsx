import React, { useState } from 'react';
import { FileText, CheckCircle2, AlertCircle, RotateCcw } from 'lucide-react';
import { StageProps } from '../types';
import { cn, playFeedbackSound } from '../lib/utils';
import {
  CompleteButton,
  FillInTheBlank,
  FillInTheBlankGroup,
  ScientificText,
  SectionHeader,
  TaskBadge,
  WarningHintCard,
} from '../components/SharedUI';
import { TaxonomyHierarchySVG } from '../components/OriginalSVGs';
import { getOrganismById } from '../data/organisms';

const FIG_3_11_ANIMALS = [
  { id: 'gray_wolf', badge: '基準物種（犬屬・灰狼種）' },
  { id: 'coyote', badge: '與灰狼同「屬」' },
  { id: 'red_fox', badge: '與灰狼同「科」' },
  { id: 'brown_bear', badge: '與灰狼同「目」' },
  { id: 'orca', badge: '與灰狼同「綱」' },
  { id: 'asian_toad', badge: '與灰狼同「門」' },
];

const MYTH_CARDS = [
  {
    id: 's2_myth_1',
    q: 'Q1：斑馬和驢可以交配生出斑馬驢，為什麼牠們在生物分類上仍屬於「不同種」？（圖 3-10）',
    options: [
      '因為斑馬和驢的毛色花紋不同',
      '同種的條件是自然狀況下能交配且後代具生殖能力；斑馬驢通常無法生育，因此斑馬和驢不同種',
      '因為斑馬生活在草原、驢不是',
    ],
    answer: '同種的條件是自然狀況下能交配且後代具生殖能力；斑馬驢通常無法生育，因此斑馬和驢不同種',
  },
  {
    id: 's2_myth_2',
    q: 'Q2：臘腸狗和哈士奇外觀體型差很多，為什麼仍是「同一種」？（P.74 探究提問）',
    options: [
      '牠們能自然交配並產下具生殖能力的後代，外形差異是人類長期選育品種造成',
      '因為牠們都有四隻腳和尾巴',
      '因為牠們的中文俗名裡都有「狗」字',
    ],
    answer: '牠們能自然交配並產下具生殖能力的後代，外形差異是人類長期選育品種造成',
  },
];

const HIERARCHY_CORRECT = ['界', '門', '綱', '目', '科', '屬', '種'];
const HIERARCHY_SHUFFLED = ['科', '界', '屬', '目', '種', '門', '綱'];

const ER_TASK_A = [
  {
    id: 's2_era_1',
    caseLabel: '印刷圖鑑寫作：macaca Cyclopis',
    q: '這筆臺灣獼猴學名哪裡寫錯了？',
    options: [
      '兩個字都應該全部大寫',
      '屬名首字應大寫、種小名應全小寫，且印刷應使用斜體',
      '應該改用中文書寫才算學名',
    ],
    answer: '屬名首字應大寫、種小名應全小寫，且印刷應使用斜體',
  },
  {
    id: 's2_era_2',
    caseLabel: '筆記本手寫：Homo sapiens（未畫底線）',
    q: '同學在筆記本「手寫」智人學名時漏掉了什麼規範？',
    options: [
      '不需要改，手寫本來就不用特別標記',
      '手寫時應在屬名與種小名下方畫底線',
      '手寫時第二個字首字也要大寫',
    ],
    answer: '手寫時應在屬名與種小名下方畫底線',
  },
  {
    id: 's2_era_3',
    caseLabel: '【113 會考達 B 題】杜鵑花科（Ericaceae）的金毛杜鵑學名為 *Rhododendron oldhamii*',
    q: '若想依學名搜尋與金毛杜鵑「同屬但不同種」的植物，應查詢哪一項？',
    options: [
      '學名第一個字為 Ericaceae 的植物',
      '學名第二個字為 *oldhamii* 的植物',
      '學名第一個字為 *Rhododendron* 的植物（且第二字不同）',
      '學名完全為 *Rhododendron oldhamii* 的植物',
    ],
    answer: '學名第一個字為 *Rhododendron* 的植物（且第二字不同）',
    hint: 'Ericaceae 是「科名」，不是學名的一部分！找同屬不同種要看學名的第一個字（屬名）。',
  },
  {
    id: 's2_era_4',
    caseLabel: '下列四種印刷寫法，哪一個完全符合林奈二名法規範？',
    q: '請點選正確的印刷格式：',
    options: ['*Homo Sapiens*（斜體）', 'Homo sapiens（正體）', '*Homo sapiens*（斜體）', '*homo sapiens*（斜體）'],
    answer: '*Homo sapiens*（斜體）',
  },
];

const ER_TASK_B = [
  {
    id: 's2_erb_1',
    q: '（課本 P.73 探究提問）已知 4 種生物學名：中白鷺（*Ardea intermedia*）、山月桃（*Alpinia intermedia*）、蒼鷺（*Ardea cinerea*）、灰甲澤蟹（*Geothelphusa cinerea*）。哪兩種生物親緣關係最接近？',
    options: [
      '中白鷺與山月桃（因種小名皆為 *intermedia*）',
      '中白鷺與蒼鷺（因屬名皆為 *Ardea*）',
      '蒼鷺與灰甲澤蟹（因種小名皆為 *cinerea*）',
    ],
    answer: '中白鷺與蒼鷺（因屬名皆為 *Ardea*）',
  },
  {
    id: 's2_erb_2',
    q: '（課本圖 3-9）臺灣金線蓮（*Anoectochilus formosanus*）與臺灣朱雀（*Carpodacus formosanus*）學名皆含 *formosanus*，何者正確？',
    options: [
      '兩者同種且同屬',
      '兩者種小名相同，因此親緣關係非常接近',
      '*formosanus* 只是描述產地（臺灣的）的種小名，屬名不同無法判斷親緣接近',
    ],
    answer: '*formosanus* 只是描述產地（臺灣的）的種小名，屬名不同無法判斷親緣接近',
  },
  {
    id: 's2_erb_3',
    q: '（112 會考達 B 題改編）依據下方四種植物資料表，下列哪一項敘述「無法從表中確定」？',
    hasTable: true,
    options: [
      'Lil-2 和 Lil-3 為同科且同屬的植物',
      'Lil-2 和 Myr-6 為同目的植物',
      'Lil-2 和 Lil-1 為同科但不同屬的植物',
      'Lil-2 和 Myr-6 為不同屬的植物',
    ],
    answer: 'Lil-2 和 Myr-6 為同目的植物',
  },
];

export default function Stage02Taxonomy({ onComplete, onScore }: StageProps) {
  const [blanksDone, setBlanksDone] = useState(false);

  // Required 1: Myth cards (P.74 Fig 3-10)
  const [mythCorrect, setMythCorrect] = useState<Set<string>>(new Set());
  const [mythWrong, setMythWrong] = useState<Record<string, number>>({});

  // Required 2: 7-level hierarchy funnel (Fig 3-11)
  const [pickedLevels, setPickedLevels] = useState<string[]>([]);
  const [hierarchyOrderOk, setHierarchyOrderOk] = useState(false);
  const [hierarchyOrderWrong, setHierarchyOrderWrong] = useState(false);
  const [wolfClosest, setWolfClosest] = useState('');
  const [wolfFarthest, setWolfFarthest] = useState('');
  const [wolfOk, setWolfOk] = useState(false);
  const [wolfWrong, setWolfWrong] = useState(false);

  // Required 3: Scientific Name ER (Task A + Task B)
  const [erACorrect, setErACorrect] = useState<Set<string>>(new Set());
  const [erAWrong, setErAWrong] = useState<Record<string, number>>({});
  const [erBCorrect, setErBCorrect] = useState<Set<string>>(new Set());
  const [erBWrong, setErBWrong] = useState<Record<string, number>>({});

  const pickQuestion = (
    qid: string,
    choice: string,
    answer: string,
    correctSet: Set<string>,
    setCorrect: React.Dispatch<React.SetStateAction<Set<string>>>,
    wrongMap: Record<string, number>,
    setWrong: React.Dispatch<React.SetStateAction<Record<string, number>>>
  ) => {
    if (correctSet.has(qid)) return;
    const nextAttempt = (wrongMap[qid] || 0) + 1;
    if (choice === answer) {
      playFeedbackSound(true);
      setCorrect((p) => new Set(p).add(qid));
      onScore(qid, true, nextAttempt);
    } else {
      playFeedbackSound(false);
      setWrong((p) => ({ ...p, [qid]: nextAttempt }));
      onScore(qid, false, nextAttempt);
    }
  };

  const handlePickLevel = (lv: string) => {
    if (hierarchyOrderOk || pickedLevels.includes(lv)) return;
    const next = [...pickedLevels, lv];
    setPickedLevels(next);
    setHierarchyOrderWrong(false);
    if (next.length === 7) {
      const ok = next.every((v, i) => v === HIERARCHY_CORRECT[i]);
      if (ok) {
        playFeedbackSound(true);
        setHierarchyOrderOk(true);
        onScore('s2_hierarchy_order', true, 1);
      } else {
        playFeedbackSound(false);
        setHierarchyOrderWrong(true);
        onScore('s2_hierarchy_order', false);
      }
    }
  };

  const checkWolf = () => {
    if (!wolfClosest || !wolfFarthest) return;
    if (wolfClosest === '郊狼' && wolfFarthest === '虎鯨') {
      playFeedbackSound(true);
      setWolfOk(true);
      setWolfWrong(false);
      onScore('s2_wolf_kinship', true, 1);
    } else {
      playFeedbackSound(false);
      setWolfWrong(true);
      onScore('s2_wolf_kinship', false);
    }
  };

  const isMythDone = mythCorrect.size === MYTH_CARDS.length;
  const isFunnelDone = hierarchyOrderOk && wolfOk;
  const isERDone = erACorrect.size === ER_TASK_A.length && erBCorrect.size === ER_TASK_B.length;
  const allComplete = blanksDone && isMythDone && isFunnelDone && isERDone;

  const incompleteTasks: string[] = [];
  if (!blanksDone) incompleteTasks.push('完成課文互動填空（4 格）');
  if (!isMythDone) incompleteTasks.push('完成必做 1「觀念複習：迷思破除卡」（2 題）');
  if (!isFunnelDone) incompleteTasks.push('完成必做 2「觀念複習：七大階層漏斗排序與親緣判斷」');
  if (!isERDone) incompleteTasks.push('完成必做 3「學名急診室」任務 A 與任務 B（共 7 題）');

  return (
    <div className="space-y-8">
      <SectionHeader
        badge="第 2 關｜3-2 生物的命名與分類（P.73–75）"
        title="分類階層與學名急診室"
        subtitle="先釐清「種」的定義與七大階層，再當急診室醫師修正錯誤學名與判斷親緣關係！"
        icon={<FileText size={28} />}
        color="text-indigo-700"
        bgColor="bg-indigo-50 border-indigo-200"
      />

      {/* Fill in the blanks */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5">
          <TaskBadge type="required" label="必做｜課文填空" />
          <h2 className="text-xl font-black text-slate-900">核心概念建立</h2>
        </div>
        <FillInTheBlankGroup onScore={onScore} onAllCorrect={() => setBlanksDone(true)}>
          <p>
            1. 現代科學家採用瑞典科學家林奈提出的
            <FillInTheBlank qid="s2_b1" options={['三名法', '二名法', '俗名法']} correct="二名法" />
            為生物命名，此國際通用的名稱稱為學名。
          </p>
          <p>
            2. 學名主要由兩個拉丁文組成：第一個字為
            <FillInTheBlank qid="s2_b2" options={['科名', '屬名', '種小名']} correct="屬名" />
            （第一個字母大寫）；第二個字為
            <FillInTheBlank qid="s2_b3" options={['屬名', '種小名', '綱名']} correct="種小名" />
            （全部小寫）。印刷時用斜體，手寫時在下方畫底線。
          </p>
          <p>
            3. 一般來說，同種的雌雄個體在自然狀況下交配，可以產生
            <FillInTheBlank qid="s2_b4" options={['外形完全相同', '體型更大', '具有生殖能力']} correct="具有生殖能力" />
            的後代。
          </p>
        </FillInTheBlankGroup>
      </div>

      {/* Required 1: Myth cards (moved before ER per teacher's review) */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5">
          <TaskBadge type="required" label="必做 1｜觀念複習" />
          <h2 className="text-xl font-black text-slate-900">迷思破除卡：什麼才算「同一種」？（P.74 圖 3-10）</h2>
        </div>

        {/* CC real photos for Fig 3-10 (Zebra × Donkey → Zonkey) */}
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { orgId: 'zebra', tag: '親代 1', note: '' },
            { orgId: 'donkey', tag: '× 親代 2', note: '' },
            { orgId: 'zonkey', tag: '→ 雜交後代', note: '通常無生殖能力' },
          ].map(({ orgId, tag, note }) => {
            const org = getOrganismById(orgId);
            const isHybrid = orgId === 'zonkey';
            return (
              <div
                key={orgId}
                className={cn(
                  'rounded-2xl overflow-hidden border flex flex-col',
                  isHybrid ? 'border-amber-300 bg-amber-50/60' : 'border-slate-200 bg-slate-50'
                )}
              >
                <div className="aspect-[4/3] w-full bg-slate-100 overflow-hidden relative">
                  <img
                    src={org.image}
                    alt={org.name}
                    className="w-full h-full object-contain"
                  />
                  <span
                    className={cn(
                      'absolute top-2 left-2 text-[11px] font-black px-2 py-0.5 rounded-md',
                      isHybrid ? 'bg-amber-600 text-white' : 'bg-slate-800/80 text-white'
                    )}
                  >
                    {tag}
                  </span>
                </div>
                <div className="p-3 space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-black text-slate-900 text-sm">{org.name}</p>
                    {note && (
                      <span className="text-[10px] font-black text-rose-700 bg-rose-100 px-1.5 py-0.5 rounded">
                        {note}
                      </span>
                    )}
                  </div>
                  <p className="text-xs scientific-name text-slate-500">{org.scientificName}</p>
                  <p className="text-[11px] text-slate-500">
                    {org.textbookRef}｜{org.license}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="space-y-4">
          {MYTH_CARDS.map((card) => {
            const ok = mythCorrect.has(card.id);
            const fails = mythWrong[card.id] || 0;
            return (
              <div key={card.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <p className="font-bold text-slate-900">{card.q}</p>
                <div className="space-y-2">
                  {card.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      disabled={ok}
                      onClick={() => pickQuestion(card.id, opt, card.answer, mythCorrect, setMythCorrect, mythWrong, setMythWrong)}
                      className={cn(
                        'w-full text-left px-4 py-3 rounded-xl border-2 text-sm font-bold transition-all',
                        ok && opt === card.answer
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-400'
                      )}
                    >
                      {opt} {ok && opt === card.answer && '✓'}
                    </button>
                  ))}
                </div>
                {fails > 0 && !ok && (
                  <p className="text-xs font-bold text-rose-600">再看一次「同種」的兩個條件：自然交配 ＋ 後代具生殖能力！</p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Required 2: 7-level hierarchy funnel (moved before ER per teacher's review) */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-center gap-2.5">
          <TaskBadge type="required" label="必做 2｜觀念複習" />
          <h2 className="text-xl font-black text-slate-900">七大階層漏斗與親緣遠近（P.75 圖 3-11）</h2>
        </div>

        {/* 2a Ordering */}
        <div className="p-5 rounded-2xl bg-indigo-50/60 border border-indigo-200 space-y-4">
          <div className="flex items-center justify-between">
            <p className="font-bold text-slate-900 text-sm sm:text-base">
              步驟 A：請依序點選 7 個分類階層，由「最高（包含生物種類最多）」排到「最低（親緣最近）」：
            </p>
            {!hierarchyOrderOk && pickedLevels.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setPickedLevels([]);
                  setHierarchyOrderWrong(false);
                }}
                className="text-xs font-black text-indigo-700 flex items-center gap-1 hover:underline shrink-0"
              >
                <RotateCcw size={13} /> 重排
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {HIERARCHY_SHUFFLED.map((lv) => {
              const used = pickedLevels.includes(lv);
              return (
                <button
                  key={lv}
                  type="button"
                  disabled={used || hierarchyOrderOk}
                  onClick={() => handlePickLevel(lv)}
                  className={cn(
                    'px-5 py-2.5 rounded-xl font-black text-base border-2 transition-all',
                    used
                      ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-default'
                      : 'bg-white border-indigo-300 text-indigo-800 hover:bg-indigo-600 hover:text-white active:scale-95'
                  )}
                >
                  {lv}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 min-h-[44px] p-3 rounded-xl bg-white border border-indigo-100">
            {pickedLevels.length === 0 ? (
              <span className="text-xs text-slate-400 font-bold">點選上方按鈕依序填入...</span>
            ) : (
              pickedLevels.map((lv, idx) => (
                <React.Fragment key={lv}>
                  <span className={cn('px-3 py-1 rounded-lg font-black text-sm', hierarchyOrderOk ? 'bg-emerald-600 text-white' : 'bg-indigo-600 text-white')}>
                    {lv}
                  </span>
                  {idx < pickedLevels.length - 1 && <span className="text-slate-400 font-black">→</span>}
                </React.Fragment>
              ))
            )}
          </div>
          {hierarchyOrderOk && (
            <p className="text-xs font-black text-emerald-700 flex items-center gap-1">
              <CheckCircle2 size={15} /> 完全正確！階層越高種類越多、親緣越遠；階層越低種類越少、親緣越近。
            </p>
          )}
          {hierarchyOrderWrong && (
            <p className="text-xs font-black text-rose-600 flex items-center gap-1">
              <AlertCircle size={15} /> 順序不太對喔！點右上角「重排」再試一次（口訣：界門綱目科屬種）。
            </p>
          )}
        </div>

        {/* 2b Kinship + Original SVG + 6 CC Photos */}
        <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
          <p className="font-bold text-slate-900 text-sm sm:text-base">
            步驟 B：請觀察下方分類階層圖解與物種照片（對齊課本圖 3-11），判斷與灰狼親緣<strong>最近</strong>與<strong>最遠</strong>的動物各是誰？
          </p>

          <TaxonomyHierarchySVG />

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {FIG_3_11_ANIMALS.map((item) => {
              const org = getOrganismById(item.id);
              return (
                <div key={item.id} className="rounded-xl overflow-hidden bg-white border border-slate-200 flex flex-col">
                  <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                    <img src={org.image} alt={org.name} className="w-full h-full object-contain" />
                  </div>
                  <div className="p-2 text-center space-y-0.5">
                    <p className="font-black text-slate-900 text-xs">{org.name}</p>
                    <p className="text-[10px] font-bold text-indigo-700 leading-tight">{item.badge}</p>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="space-y-1.5 text-sm font-bold text-slate-700">
              <span>與灰狼親緣最近：</span>
              <select
                value={wolfClosest}
                disabled={wolfOk}
                onChange={(e) => setWolfClosest(e.target.value)}
                className="w-full p-3 rounded-xl bg-white border-2 border-slate-200 font-bold"
              >
                <option value="">請選擇...</option>
                {['郊狼', '赤狐', '棕熊', '虎鯨'].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1.5 text-sm font-bold text-slate-700">
              <span>與灰狼親緣最遠：</span>
              <select
                value={wolfFarthest}
                disabled={wolfOk}
                onChange={(e) => setWolfFarthest(e.target.value)}
                className="w-full p-3 rounded-xl bg-white border-2 border-slate-200 font-bold"
              >
                <option value="">請選擇...</option>
                {['郊狼', '赤狐', '棕熊', '虎鯨'].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </label>
          </div>
          {!wolfOk ? (
            <button
              type="button"
              onClick={checkWolf}
              disabled={!wolfClosest || !wolfFarthest}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 text-white font-black text-sm hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400"
            >
              確認親緣判斷
            </button>
          ) : (
            <p className="text-xs font-black text-emerald-700">
              ✓ 正確！同「屬」（郊狼）的共同階層最低，親緣最近；僅同「綱」（虎鯨）親緣最遠。
            </p>
          )}
          {wolfWrong && <p className="text-xs font-bold text-rose-600">再對照看看「屬 → 科 → 目 → 綱」哪個階層最低、哪個最高喔！</p>}
        </div>
      </div>

      {/* Required 3: Scientific Name ER (Task A + Task B) */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-center gap-2.5">
          <TaskBadge type="required" label="必做 3｜實戰應用" />
          <h2 className="text-xl font-black text-slate-900">學名急診室（任務 A 格式找碴 ＋ 任務 B 親緣判定）</h2>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 text-slate-100 text-sm space-y-1">
          <p className="font-black text-amber-300">📋 學名書寫規範速查：</p>
          <p>
            • 第一字<strong>屬名</strong>首字大寫，第二字<strong>種小名</strong>全部小寫（科名不是學名一部分）。
          </p>
          <p>
            • 印刷體用 <span className="scientific-name text-emerald-300">Homo sapiens</span>（斜體）；手寫時在學名下方<span className="handwritten-name text-amber-200 ml-1">Homo sapiens</span>（畫底線）。
          </p>
        </div>

        {/* Task A */}
        <div className="space-y-4">
          <h3 className="font-black text-indigo-800 text-lg">任務 A：找碴修格式（4 題）</h3>
          {ER_TASK_A.map((item, i) => {
            const ok = erACorrect.has(item.id);
            const fails = erAWrong[item.id] || 0;
            return (
              <div key={item.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <p className="text-xs font-black text-indigo-600">
                  <ScientificText text={item.caseLabel} />
                </p>
                <p className="font-bold text-slate-900">
                  A{i + 1}. <ScientificText text={item.q} />
                </p>
                <div className="grid sm:grid-cols-2 gap-2">
                  {item.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      disabled={ok}
                      onClick={() => pickQuestion(item.id, opt, item.answer, erACorrect, setErACorrect, erAWrong, setErAWrong)}
                      className={cn(
                        'text-left px-4 py-3 rounded-xl border-2 text-sm font-bold transition-all',
                        ok && opt === item.answer
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-400'
                      )}
                    >
                      <ScientificText text={opt} /> {ok && opt === item.answer && '✓'}
                    </button>
                  ))}
                </div>
                {fails >= 2 && !ok && (
                  <WarningHintCard>
                    {item.hint || '記得確認：屬名首字大寫、種小名全小寫；印刷用斜體、手寫畫底線！'}
                  </WarningHintCard>
                )}
                {fails === 1 && !ok && <p className="text-xs font-bold text-rose-600">再仔細檢查一次格式規範喔！</p>}
              </div>
            );
          })}
        </div>

        {/* Task B */}
        <div className="space-y-4 pt-4 border-t border-slate-200">
          <h3 className="font-black text-indigo-800 text-lg">任務 B：親緣關係判定（3 題）</h3>
          {ER_TASK_B.map((item, i) => {
            const ok = erBCorrect.has(item.id);
            const fails = erBWrong[item.id] || 0;
            return (
              <div key={item.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <p className="font-bold text-slate-900 leading-relaxed">
                  B{i + 1}. <ScientificText text={item.q} />
                </p>
                {item.hasTable && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm bg-white rounded-xl overflow-hidden border border-slate-200">
                      <thead className="bg-slate-100 text-slate-700">
                        <tr>
                          <th className="p-2.5 text-left">代號</th>
                          <th className="p-2.5 text-left">科名</th>
                          <th className="p-2.5 text-left">學名</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        <tr><td className="p-2.5 font-bold">Lil-1</td><td className="p-2.5">百合科</td><td className="p-2.5"><span className="scientific-name">Tricyrtis formosana</span>（臺灣油點草）</td></tr>
                        <tr><td className="p-2.5 font-bold">Lil-2</td><td className="p-2.5">百合科</td><td className="p-2.5"><span className="scientific-name">Lilium formosanum</span>（臺灣百合）</td></tr>
                        <tr><td className="p-2.5 font-bold">Lil-3</td><td className="p-2.5">百合科</td><td className="p-2.5"><span className="scientific-name">Lilium longiflorum</span>（鐵炮百合）</td></tr>
                        <tr><td className="p-2.5 font-bold">Myr-6</td><td className="p-2.5">桃金孃科</td><td className="p-2.5"><span className="scientific-name">Syzygium formosanum</span>（臺灣赤楠）</td></tr>
                      </tbody>
                    </table>
                  </div>
                )}
                <div className="space-y-2">
                  {item.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      disabled={ok}
                      onClick={() => pickQuestion(item.id, opt, item.answer, erBCorrect, setErBCorrect, erBWrong, setErBWrong)}
                      className={cn(
                        'w-full text-left px-4 py-3 rounded-xl border-2 text-sm font-bold transition-all',
                        ok && opt === item.answer
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-400'
                      )}
                    >
                      <ScientificText text={opt} /> {ok && opt === item.answer && '✓'}
                    </button>
                  ))}
                </div>
                {fails >= 2 && !ok && (
                  <WarningHintCard>
                    <ul className="list-disc pl-4 space-y-1">
                      <li><strong>屬名相同</strong> → 同屬，親緣關係近（且更高的科、目、綱、門、界必相同）。</li>
                      <li><strong>只有種小名相同</strong> → 不能判斷親緣關係（種小名只是產地或特徵描述）。</li>
                      <li><strong>屬名不同</strong> → 只知道不同屬，<strong>無法確定</strong>是否同科、同目。</li>
                    </ul>
                  </WarningHintCard>
                )}
                {fails === 1 && !ok && <p className="text-xs font-bold text-rose-600">再看一次「屬名（第一字）」與「種小名（第二字）」的差別喔！</p>}
              </div>
            );
          })}
        </div>
      </div>

      <CompleteButton onClick={onComplete} isComplete={allComplete} incompleteTasks={incompleteTasks} />
    </div>
  );
}

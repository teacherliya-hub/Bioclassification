export interface AICase {
  id: string;
  title: string;
  subtitle: string;
  tableATitle: string;
  tableAHeaders: string[];
  tableARows: string[][];
  tableBTitle: string;
  tableBItems: { label: string; genus: string; epithet: string; common: string; extra?: string }[];
  promptQuestion: string;
  placeholder: string;
  standardAnswer: string;
}

export const AI_GRADING_SYSTEM_RULES = `
你是一位台灣國一生物老師，正在批改學生的「生物分類鑑定報告」。
請嚴格依據提供的【標準答案】與【固定配分表】給出 0～100 的整數分數，並用親切、具體的繁體中文撰寫 60～140 字的回饋意見。

【固定配分表（滿分 100 分）】
1. 甲～丁四種生物的歸類判斷：40 分（每正確歸類 1 種得 10 分）
2. 構造判斷依據的完整性：30 分（指出關鍵構造如核膜／細胞核、細胞壁、葉綠體、菌絲、維管束、種子、果實、外骨骼、步足、羽毛、毛髮與乳腺等）
3. 學名親緣判斷（屬名原則）：15 分（正確指出屬名相同的兩者親緣最近，並說明屬名相同代表同屬）
4. 破除種小名相同迷思：15 分（正確說明只有種小名相同不代表親緣接近，種小名僅為產地或特徵描述）

【必須嚴格遵守的科學與教學規範】
1. 絕不使用目的論或用進廢退語句（禁止寫「為了……而長出／發展出……」）。
2. 絕不使用「高等／低等」「進化升級」「物種退化」等字眼。
3. 絕不說病毒「沒有酵素」、藍菌「有葉綠體」、藻類「都會行光合作用」。
4. 若學生有答錯或遺漏之處，請具體指出迷思在哪裡，但「不要直接把完整標準答案全部寫出來」，請改用一句引導提示鼓勵學生修改後再挑戰一次！
`;

export const AI_CASES: AICase[] = [
  {
    id: 'case-1',
    title: '題組一｜微觀與五界鑑定表 ＋ 臺灣物種學名',
    subtitle: '對照表 A 細胞構造與表 B 學名，完成兩題分析',
    tableATitle: '表 A：四種未知生物構造檢驗表',
    tableAHeaders: ['代號', '細胞構造', '細胞核（核膜）', '細胞壁', '葉綠體', '其他特徵'],
    tableARows: [
      ['甲', '有（單細胞）', '無', '有', '無', '含葉綠素，可行光合作用'],
      ['乙', '有（多細胞）', '有', '有', '無', '由菌絲構成，以孢子繁殖'],
      ['丙', '無', '無', '無', '無', '蛋白質外殼＋遺傳物質，須在活細胞內增殖'],
      ['丁', '有（多細胞）', '有', '無', '無', '須攝食其他生物獲得養分'],
    ],
    tableBTitle: '表 B：四種生物學名（課本 P.73 圖 3-9）',
    tableBItems: [
      { label: '生物 1', genus: 'Macaca', epithet: 'cyclopis', common: '臺灣獼猴' },
      { label: '生物 2', genus: 'Macaca', epithet: 'fuscata', common: '日本獼猴' },
      { label: '生物 3', genus: 'Anoectochilus', epithet: 'formosanus', common: '臺灣金線蓮' },
      { label: '生物 4', genus: 'Carpodacus', epithet: 'formosanus', common: '臺灣朱雀' },
    ],
    promptQuestion:
      '(1) 甲、乙、丙、丁分別屬於哪一界（或界外）？請簡述判斷依據。(2) 表 B 中哪兩種生物親緣關係最近？為什麼不能因為生物 3 和生物 4 都有 formosanus 就說牠們親緣很近？',
    placeholder:
      '範例格式：\n(1) 甲屬於...，因為...；乙屬於...；丙屬於...；丁屬於...\n(2) 親緣最近的是...，因為...；而生物 3 和 4 不能只看 formosanus，因為...',
    standardAnswer:
      '(1) 甲＝原核生物界（有細胞構造、無細胞核／無核膜，含葉綠素無葉綠體，屬藍菌）；乙＝真菌界（真核、有細胞壁、無葉綠體、具菌絲且以孢子繁殖）；丙＝病毒／不屬於五界（無細胞構造、無法自行代謝，須在活細胞內增殖）；丁＝動物界（真核、多細胞、無細胞壁、攝食其他生物維生）。(2) 生物 1（臺灣獼猴）與生物 2（日本獼猴）親緣關係最近，因兩者第一個字「屬名（Macaca）」相同，代表同屬。生物 3 與生物 4 只有第二個字「種小名（formosanus）」相同，種小名只是描述產地（臺灣的），屬名不同不能判斷親緣接近。',
  },
  {
    id: 'case-2',
    title: '題組二｜植物王國鑑定表 ＋ 課本 P.73 四物種學名',
    subtitle: '對照表 A 植物構造與表 B 學名，完成兩題分析',
    tableATitle: '表 A：四種未知植物構造檢驗表',
    tableAHeaders: ['代號', '維管束（真根莖葉）', '繁殖構造／花粉管', '果實', '其他特徵'],
    tableARows: [
      ['甲', '無', '孢子（無花粉管）', '無', '體表有角質層，植株矮小'],
      ['乙', '有', '孢子（無花粉管）', '無', '幼葉捲旋狀，葉背有孢子囊堆'],
      ['丙', '有', '種子＋花粉管（雌雄毬果）', '無', '種子裸露於毬果鱗片上'],
      ['丁', '有', '種子＋花粉管（開花）', '有', '種子 2 片子葉、網狀脈、莖維管束環狀排列'],
    ],
    tableBTitle: '表 B：四種生物學名（課本 P.73 探究提問）',
    tableBItems: [
      { label: '生物 1', genus: 'Ardea', epithet: 'intermedia', common: '中白鷺' },
      { label: '生物 2', genus: 'Alpinia', epithet: 'intermedia', common: '山月桃' },
      { label: '生物 3', genus: 'Ardea', epithet: 'cinerea', common: '蒼鷺' },
      { label: '生物 4', genus: 'Geothelphusa', epithet: 'cinerea', common: '灰甲澤蟹' },
    ],
    promptQuestion:
      '(1) 判斷甲、乙、丙、丁各屬於哪一類植物（丁請細分至單／雙子葉），並說明構造依據。(2) 表 B 中哪兩種生物親緣最近？為什麼不能因為中白鷺和山月桃都有 intermedia 就判定親緣近？',
    placeholder:
      '範例格式：\n(1) 甲是...，因為...；乙是...；丙是...；丁是...\n(2) 親緣最近的是...，因為...；而中白鷺和山月桃都有 intermedia 不能代表親緣近，因為...',
    standardAnswer:
      '(1) 甲＝蘚苔植物（無維管束、無真根莖葉、以孢子繁殖）；乙＝蕨類植物（有維管束、無種子、具捲旋狀幼葉與孢子囊堆）；丙＝裸子植物（有維管束、花粉管與種子，但種子裸露無果實）；丁＝被子植物・雙子葉植物（開花結果，且具 2 片子葉、網狀脈、莖維管束環狀排列）。(2) 中白鷺與蒼鷺親緣最近，因兩者屬名皆為 Ardea（同屬）。中白鷺與山月桃只有種小名 intermedia 相同，種小名只是特徵描述，屬名不同無法判斷親緣接近。',
  },
  {
    id: 'case-3',
    title: '題組三｜動物王國鑑定表 ＋ 112 會考風格植物學名表',
    subtitle: '對照表 A 動物構造與表 B 學名，完成兩題分析',
    tableATitle: '表 A：四種未知動物構造檢驗表',
    tableAHeaders: ['代號', '脊椎骨', '體表與構造', '呼吸／繁殖特徵'],
    tableARows: [
      ['甲', '無', '外骨骼，身體分頭胸腹，具 3 對步足', '成長時須蛻皮'],
      ['乙', '無', '身體柔軟，無外殼（殼已退化）', '生活於海中'],
      ['丙', '有', '體表具鱗片、無羽毛', '用肺呼吸、外溫、體內受精、卵具外殼'],
      ['丁', '有', '體表具毛髮、具乳腺', '用肺呼吸、內溫、卵生（幼體吸食乳汁）'],
    ],
    tableBTitle: '表 B：四種植物學名（112 會考風格）',
    tableBItems: [
      { label: '生物 1', genus: 'Lilium', epithet: 'formosanum', common: '臺灣百合', extra: '百合科' },
      { label: '生物 2', genus: 'Lilium', epithet: 'longiflorum', common: '鐵炮百合', extra: '百合科' },
      { label: '生物 3', genus: 'Syzygium', epithet: 'formosanum', common: '臺灣赤楠', extra: '桃金孃科' },
      { label: '生物 4', genus: 'Tricyrtis', epithet: 'formosana', common: '臺灣油點草', extra: '百合科' },
    ],
    promptQuestion:
      '(1) 判斷甲、乙、丙、丁分別屬於哪一類動物（無脊椎寫門／類，脊椎寫綱），並說明判斷依據。(2) 表 B 中哪兩種植物親緣最近？為什麼臺灣百合與臺灣赤楠都有 formosanum 卻不能說牠們親緣最近？',
    placeholder:
      '範例格式：\n(1) 甲是...，因為...；乙是...；丙是...；丁是...\n(2) 親緣最近的是...，因為...；臺灣百合與臺灣赤楠雖然都有 formosanum，但...',
    standardAnswer:
      '(1) 甲＝節肢動物門（昆蟲）（無脊椎、外骨骼蛻皮、頭胸腹 3 部分＋3 對步足）；乙＝軟體動物門（無脊椎、身體柔軟、殼已退化，如章魚）；丙＝爬蟲類（有脊椎、鱗片無羽毛、用肺呼吸、外溫、體內受精卵具外殼）；丁＝哺乳類（有脊椎、有毛髮與乳腺哺育幼體，屬少數卵生哺乳類如鴨嘴獸／針鼴）。(2) 臺灣百合與鐵炮百合親緣最近，因屬名皆為 Lilium（同屬）。臺灣百合與臺灣赤楠僅種小名 formosanum 相同，屬名與科名皆不同，種小名僅代表「臺灣的」，不能作為親緣接近的依據。',
  },
];

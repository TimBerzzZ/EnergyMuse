// 星垣居数据层：二十八宿 / 命卦 / 户型 / 修方
// 体例依《阳宅大成》判断链：星宿值日 → 四象守护方位 → 三元命卦阴阳宫 → 流年紫白五气 → 四类修方

// ---- 二十八宿（自角木蛟起，东→北→西→南）----

export const MANSIONS = [
  { 
    n: "角木蛟", palace: "east", yaoxing: "木", beast: "蛟", kw: "初露头角",
    intro: "角宿，是东方青龙探出天际的第一双角。古人观其于春日黄昏升起，联想到龙抬头之象，象征着开端与初露锋芒。",
    insight: "这意味着你具备破局的潜力。不必等待万事俱备，对于想做的事，不妨先勇敢地迈出一小步。",
    motto: "想做的事，先迈出一小步。"
  },
  { 
    n: "亢金龙", palace: "east", yaoxing: "金", beast: "龙", kw: "昂然挺颈",
    intro: "亢宿，位于东方青龙的颈项，星群排列如昂首之姿。颈项支撑全身，在传统文化中象征着骨气与担当。",
    insight: "这启示你，底气源于自身的挺立。在生活里，那些让你能挺直腰杆的事，值得你优先去践行。",
    motto: "把腰杆挺直的那件事，值得先做。"
  },
  { 
    n: "氐土貉", palace: "east", yaoxing: "土", beast: "貉", kw: "立地生根",
    intro: "氐宿，如同青龙踏地之足，是苍龙的根基所在。根深方能叶茂，在传统文化中象征着立地与安稳。",
    insight: "这意味着外在的秩序能带来内心的安定。不妨先从整理房间、收拾住处开始，让心有个踏实的落点。",
    motto: "先把住处收拾利落，心才有落点。"
  },
  { 
    n: "房日兔", palace: "east", yaoxing: "日", beast: "兔", kw: "东方明堂",
    intro: "房宿，位于东方青龙之腹，古称天驷。它是日月星辰运行的必经之路，在传统文化中象征着核心与通途。",
    insight: "这意味着你拥有成为焦点的潜力。不必总是退让做背景板，大方地把光线最好的位置留给自己，去接纳属于你的高光。",
    motto: "把光线最好的位置留给自己。"
  },
  { 
    n: "心月狐", palace: "east", yaoxing: "月", beast: "狐", kw: "心有灵犀",
    intro: "心宿，三星相连如心形，如同苍龙之心。古人认为心主神明，在传统文化中象征着直觉与内在的感知。",
    insight: "这提示你在做决定时，不妨多倾听内心的声音。当直觉第一次给你提醒时，别急着用理性去压制它。",
    motto: "直觉第一次提醒你的事，别用理性压掉。"
  },
  { 
    n: "尾火虎", palace: "east", yaoxing: "火", beast: "虎", kw: "尾摆生风",
    intro: "尾宿，是东方青龙之尾，九颗星辰排列如鞭。尾摆则风起，在传统文化中象征着能量与影响力。",
    insight: "这意味着你自带一种感染他人的气场。在团队或聚会中，你带动气氛的能力其实远超你的想象。",
    motto: "你带动气氛的能力，比你想的强。"
  },
  { 
    n: "箕水豹", palace: "east", yaoxing: "水", beast: "豹", kw: "簸扬去粕",
    intro: "箕宿，位于龙尾尽处，形如簸箕。古人以此象征扬米去糠、去粗取精，代表着筛选与除旧。",
    insight: "这启示你，学会断舍离是你的生活智慧。定期清理身边的杂物与情绪，便是你开启新状态的最佳动作。",
    motto: "定期清理，是你的开运动作。"
  },
  { 
    n: "斗木獬", palace: "north", yaoxing: "木", beast: "獬", kw: "北斗斟量",
    intro: "斗宿，即南斗六星，排列如量米的斗器。古人认为其主斟量酌取，象征着权衡与把握。",
    insight: "这意味着你有着清晰的分寸感。当机会或回报来到面前时，不必过度谦让，属于你的那份，要敢于伸手去接。",
    motto: "属于你的那份，要敢伸手去接。"
  },
  { 
    n: "牛金牛", palace: "north", yaoxing: "金", beast: "牛", kw: "负重致远",
    intro: "牛宿，即牵牛星官，主司负重与耕织。它象征着勤恳、坚韧与蓄力。",
    insight: "这提示你，慢慢来反而比较快。你的生命节奏本就是耐力型，无需去羡慕他人的短暂冲刺，踏实走好每一步即可。",
    motto: "你的节奏是耐力型，不必羡慕冲刺型。"
  },
  { 
    n: "女土蝠", palace: "north", yaoxing: "土", beast: "蝠", kw: "织就天章",
    intro: "女宿，属织女星官，主司女红织就。在传统文化中象征着积累、编织与创造。",
    insight: "这意味着你擅长将碎片化的事物整合。把日常的零碎灵感与点滴努力织成完整的作品，正是你的天赋所在。",
    motto: "把零碎织成作品，是你的天赋。"
  },
  { 
    n: "虚日鼠", palace: "north", yaoxing: "日", beast: "鼠", kw: "虚中藏实",
    intro: "虚宿，位于北方玄武中枢。古人以“虚”为冬至点，象征着空灵、容纳与新一轮的孕育。",
    insight: "这启示你，虚实相生。不必把生活填得太满，学会留白，空出的位置自然会替你接住未来的新机会。",
    motto: "留白的空间，会替你接住新机会。"
  },
  { 
    n: "危月燕", palace: "north", yaoxing: "月", beast: "燕", kw: "高而不危",
    intro: "危宿，位于玄武之尾，三星排列如高耸的屋脊。古人以此象征居安思危、高远之境。",
    insight: "这意味着你具备向上的野心。但在努力攀登、身处高处时，别忘了偶尔回头看看来时的路，保持清醒。",
    motto: "站在高处时，记得回头看一眼来路。"
  },
  { 
    n: "室火猪", palace: "north", yaoxing: "火", beast: "猪", kw: "营室安居",
    intro: "室宿，即营室之星。古人见其黄昏中天，便知到了营建宫室的时节，象征着家宅、安居与庇护。",
    insight: "这意味着你天生就懂得“安居”的分量。为你自己打造一个舒适、有安全感的居住环境，对你尤为重要。",
    motto: "你天生懂「安居」二字的分量。"
  },
  { 
    n: "壁水貐", palace: "north", yaoxing: "水", beast: "貐", kw: "东壁文章",
    intro: "壁宿，即东壁之星，主司文章与图书，被视为天上的藏书阁，象征着知识与文脉。",
    insight: "这提示你，知识的沉淀能给你带来力量。在布置房间时，书架摆放的方向和阅读的环境，值得你认真挑选。",
    motto: "书架的方向，值得认真挑一挑。"
  },
  { 
    n: "奎木狼", palace: "west", yaoxing: "木", beast: "狼", kw: "奎主文昌",
    intro: "奎宿，位于西方白虎之首。古人认为奎宿主文章与秘府，象征着文采与书写之力。",
    insight: "这意味着文字是你的得力兵器。无论是记录生活还是工作表达，都请多写多输出，别让这份才华闲置。",
    motto: "文字是你的兵器，别让它闲着。"
  },
  { 
    n: "娄金狗", palace: "west", yaoxing: "金", beast: "狗", kw: "聚众得养",
    intro: "娄宿，“娄”有聚众之意。主司牧养与汇聚，在传统文化中象征着聚集、人脉与资源。",
    insight: "这意味着你具备极强的连接力。你攒局、组圈子或汇聚人心的能力，本身就是你最宝贵的资源。",
    motto: "你攒局的能力，就是你的资源。"
  },
  { 
    n: "胃土雉", palace: "west", yaoxing: "土", beast: "雉", kw: "仓廪实足",
    intro: "胃宿，即白虎之胃，主司仓廪五谷。它象征着储备、饱足与物质基础。",
    insight: "这提示你，务实的底气最重要。在追求诗和远方之前，先攒好你的“粮草”（金钱或技能），顺序千万别反。",
    motto: "先存粮，再谈理想，顺序别反。"
  },
  { 
    n: "昴日鸡", palace: "west", yaoxing: "日", beast: "鸡", kw: "七姐妹星",
    intro: "昴宿，即著名的“七姐妹”星团，是肉眼可见的璀璨星团，象征着凝聚与闪耀。",
    insight: "这意味着你不需要孤军奋战。和志同道合的人在一起，你更适合在团队中成群结队地发光。",
    motto: "你适合成群结队地发光。"
  },
  { 
    n: "毕月乌", palace: "west", yaoxing: "月", beast: "乌", kw: "毕网候雨",
    intro: "毕宿，星群排列如长柄网。古人通过观察它来预测降雨，象征着捕捉与敏锐的感知。",
    insight: "这提示你有着过人的直觉。你的预感往往很准，尤其是在局势即将“变天”的关键时刻，相信自己的敏锐。",
    motto: "你的预感常常准，尤其对「变天」。"
  },
  { 
    n: "觜火猴", palace: "west", yaoxing: "火", beast: "猴", kw: "觜觿守口",
    intro: "觜宿，三颗星辰组成西方白虎之口。口主出纳，象征着沟通、表达与信息传递。",
    insight: "这意味着清晰的表达是你的利器。在人际交往中，把该说的话坦诚说清楚，就能帮你省去绝大多数的麻烦。",
    motto: "该说的话说清楚，能省去九成麻烦。"
  },
  { 
    n: "参水猿", palace: "west", yaoxing: "水", beast: "猿", kw: "参旗猎猎",
    intro: "参宿，七星耀眼，是冬夜星空中的王者。古人以它象征威仪与从容。",
    insight: "这意味着你有着强大的心理素质。面对复杂局面时，你完全压得住大场面，请别浪费了这份天生的镇定。",
    motto: "你压得住大场面，别浪费这份镇定。"
  },
  { 
    n: "井木犴", palace: "south", yaoxing: "木", beast: "犴", kw: "东井主水",
    intro: "井宿，位于南方朱雀之首，八颗星排列如井。井主水，水润万物，象征着滋养与包容。",
    insight: "这意味着你常是圈子里的“供水系统”。你乐于滋养和照顾他人的特质，让你在人群中不可或缺。",
    motto: "你是圈子里的「供水系统」。"
  },
  { 
    n: "鬼金羊", palace: "south", yaoxing: "金", beast: "羊", kw: "鬼宿天目",
    intro: "鬼宿，中央有如云非云的星团。古人称其为“积尸气”，现代天文学证实那是蜂巢星团，象征着隐秘与洞察。",
    insight: "这意味着你拥有敏锐的洞察力。你能敏锐察觉到别人忽略的细节，看得见别人看不见的隐秘事物。",
    motto: "你看得见别人看不见的东西。"
  },
  { 
    n: "柳土獐", palace: "south", yaoxing: "土", beast: "獐", kw: "柳注草木",
    intro: "柳宿，形如朱雀之喙，古人认为它主草木饮食，象征着滋养与生命力。",
    insight: "这提示你，照顾好身体是一切的基础。好好吃饭、享受日常的一餐一饭，是你保持好状态的根本底盘。",
    motto: "好好吃饭，是你一切运气的底盘。"
  },
  { 
    n: "星日马", palace: "south", yaoxing: "日", beast: "马", kw: "七星当颈",
    intro: "星宿，位于朱雀之颈，正居南方七宿的正中位置，象征着中正与平衡。",
    insight: "这意味着“不偏不倚”是你的处世底色。保持内心的中正平和，能让你在复杂中做出最稳妥的判断。",
    motto: "中正不偏，是你的处世底色。"
  },
  { 
    n: "张月鹿", palace: "south", yaoxing: "月", beast: "鹿", kw: "张设宴飨",
    intro: "张宿，位于朱雀之翼的延伸处，主司宴飨宾客，象征着欢聚与社交。",
    insight: "这意味着你的社交直觉极佳。别低估一顿饭的力量，你用心张罗的聚会，往往就是人生转机的现场。",
    motto: "你张罗的那顿饭，往往就是转机的现场。"
  },
  { 
    n: "翼火蛇", palace: "south", yaoxing: "火", beast: "蛇", kw: "羽翼远翔",
    intro: "翼宿，位于朱雀之翼，二十二颗星辰排列如展开的翅膀，象征着远行与飞升。",
    insight: "这意味着你有着广阔的视野。别把自己局限在方寸之地，你是注定要展翅远行、见识更大世界的人。",
    motto: "你是注定要走远路的人。"
  },
  { 
    n: "轸水蚓", palace: "south", yaoxing: "水", beast: "蚓", kw: "轸主车骑",
    intro: "轸宿，位于朱雀之尾，形如车厢底部的横木。它主司车骑与行旅，象征着流动与前行。",
    insight: "这提示你，在变动中反而能找到平衡。多出去走走，保持流动的状态，车与路都会成为你前行的助力。",
    motto: "动中求稳，车和路都旺你。"
  }
];

export const PALACES = {
  east:  { name: "东方青龙", dir: "东", dirFull: "东方", color: "#7e9370", img: "assets/gen/beast-east.jpg",
           tip: "青龙主生机与活力。你房间的东侧宜保持明亮、通风、有生气，建议留一扇能迎进晨光的窗，或摆放几盆绿植，让空间多一分自然的生气。" },
  north: { name: "北方玄武", dir: "北", dirFull: "北方", color: "#4a6b76", img: "assets/gen/beast-north.jpg",
           tip: "玄武主收藏。你房间的北侧宜保持安静、厚实、可靠，建议将床或书桌靠墙摆放于此，在踏实的安全感中更容易聚神专注。" },
  west:  { name: "西方白虎", dir: "西", dirFull: "西方", color: "#c9a45c", img: "assets/gen/beast-west.jpg",
           tip: "白虎主肃敛。你房间的西侧宜保持整洁、有序、留白，建议避免在西墙堆积杂物，清爽无干扰的环境有助于保持头脑清明与决断力。" },
  south: { name: "南方朱雀", dir: "南", dirFull: "南方", color: "#c14a2e", img: "assets/gen/beast-south.jpg",
           tip: "朱雀主文明。你房间的南侧宜保持光亮、通透、有文气，建议将书桌朝南摆放或选择南向有窗的位置，让明亮的光线提升你的表达力与考试状态。" },
};

// ---- 值日星宿：锚点 2000-01-13 = 角木蛟（序 0），逐日推进 ----
export function mansionOf(y, m, d) {
  const base = Date.UTC(2000, 0, 13);
  const t = Date.UTC(y, m - 1, d);
  const idx = ((Math.round((t - base) / 86400000) % 28) + 28) % 28;
  return { idx, ...MANSIONS[idx] };
}

// ---- 三元命卦 ----
// 男：(11 - d) mod 9；女：(d + 4) mod 9（0 作 9；5 男寄坤、女寄艮）
const GUA = {
  1: { name: "坎", yin: false, elem: "水" }, 2: { name: "坤", yin: true, elem: "土" },
  3: { name: "震", yin: false, elem: "木" }, 4: { name: "巽", yin: false, elem: "木" },
  6: { name: "乾", yin: true,  elem: "金" }, 7: { name: "兑", yin: true, elem: "金" },
  8: { name: "艮", yin: true,  elem: "土" }, 9: { name: "离", yin: false, elem: "火" },
};
export function mingGua(year, isFemale) {
  let d = year % 9; if (d === 0) d = 9;
  let n;
  if (isFemale) { n = (d + 4) % 9; if (n === 0) n = 9; if (n === 5) n = 8; }
  else          { n = (11 - d) % 9; if (n === 0) n = 9; if (n === 5) n = 2; }
  const g = GUA[n];
  return { num: n, ...g, group: g.yin ? "阴宫（西四命）" : "阳宫（东四命）",
           goodDirs: g.yin ? ["西北", "西南", "东北", "西"] : ["北", "南", "东", "东南"] };
}

// ---- 流年紫白 ----
const STAR_ELEM = { 1: "水", 2: "土", 3: "木", 4: "木", 5: "土", 6: "金", 7: "金", 8: "土", 9: "火" };
const STAR_NAME = { 1: "一白", 2: "二黑", 3: "三碧", 4: "四绿", 5: "五黄", 6: "六白", 7: "七赤", 8: "八白", 9: "九紫" };
const SHENG = { 水: "木", 木: "火", 火: "土", 土: "金", 金: "水" };
const KE    = { 水: "火", 火: "金", 金: "木", 木: "土", 土: "水" };
// 洛书顺飞顺序：中→乾→兑→艮→离→坎→坤→震→巽
const FLY = ["乾", "兑", "艮", "离", "坎", "坤", "震", "巽"];
export const PALACE_DIR = {
  坎: { dir: "北",   deg: 0 },   艮: { dir: "东北", deg: 45 },  震: { dir: "东",   deg: 90 },
  巽: { dir: "东南", deg: 135 }, 离: { dir: "南",   deg: 180 }, 坤: { dir: "西南", deg: 225 },
  兑: { dir: "西",   deg: 270 }, 乾: { dir: "西北", deg: 315 },
};
export function yearStar(year) {
  let d = year % 9; if (d === 0) d = 9;
  let n = (11 - d) % 9; if (n === 0) n = 9;
  return n;
}
export function flyingStars(year) {
  const c = yearStar(year);
  const out = { 中: c };
  FLY.forEach((p, i) => { out[p] = ((c + i) % 9) + 1; });
  return out;
}
export function qiOf(star, centerStar) {
  const e = STAR_ELEM[star], me = STAR_ELEM[centerStar];
  if (star === centerStar) return { qi: "旺气", cls: "qi-wang", good: true };
  if (SHENG[e] === me)     return { qi: "生气", cls: "qi-sheng", good: true };
  if (SHENG[me] === e)     return { qi: "退气（泄）", cls: "qi-tui", good: false };
  if (KE[me] === e)        return { qi: "死气（财）", cls: "qi-si", good: false, money: true };
  return { qi: "煞气", cls: "qi-sha", good: false };
}
export const STAR_LABEL = STAR_NAME;

// 流年避忌（以年支推：2026 丙午为例的全表）
const ZHI = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
const SANSHA = { 申子辰: "南", 寅午戌: "北", 巳酉丑: "东", 亥卯未: "西" };
export function yearAvoids(year) {
  const zhi = ZHI[(year - 4) % 12];
  const opp = ZHI[((year - 4 + 6) % 12)];
  const tri = { 申: "申子辰", 子: "申子辰", 辰: "申子辰", 寅: "寅午戌", 午: "寅午戌", 戌: "寅午戌",
                巳: "巳酉丑", 酉: "巳酉丑", 丑: "巳酉丑", 亥: "亥卯未", 卯: "亥卯未", 未: "亥卯未" }[zhi];
  const wuhuang = Object.entries(flyingStars(year)).find(([, v]) => v === 5)[0];
  return { zhi, taiSui: zhi, suiPo: opp, sanShaDir: SANSHA[tri], wuHuangPalace: wuhuang,
           wuHuangDir: PALACE_DIR[wuhuang]?.dir || "中" };
}

// ---- 宫位断语（年轻人场景：床 / 桌 / 门 / 水）----
// Keep the three advice fields paired with the same star when the direction changes.
const palaceAdvice = {
  1: {
    suitable: "开门开窗、保持气流畅通。",
    avoid: "通道堵塞、堆积杂物。",
    status: "此处今年是旺气之地。",
    reason: "一白代表生机与人缘，水需流动，保持此方位通风通畅，能带来活水般的好运。",
  },
  2: {
    suitable: "保持干燥、通风、卫生。",
    avoid: "积水潮湿、垃圾死角。",
    status: "此处今年气场沉滞，易感疲惫。",
    reason: "此方需重点保持净与干，寝具常晒，别放长期积水，以免影响健康状态。",
  },
  3: {
    suitable: "作为储物静区、少折腾。",
    avoid: "长时间高强度活动。",
    status: "此处今年易能量泄露。",
    reason: "若要启用，建议用绿植或暖光来补足木气（木生火），避免过度消耗。",
  },
  5: {
    suitable: "保持安静平稳。",
    avoid: "堆放杂物、动土装修、床头朝向此方。",
    status: "此处今年易生压力与波折。",
    reason: "此方最忌惊动，若床或座位压在此处，建议用素色、方正的厚重物品（如陶罐）压住，稳住气场。",
  },
  6: {
    suitable: "设置门、走道、书桌，或放水杯等常动之物。",
    avoid: "长期闲置、死气沉沉。",
    status: "此处今年是活力之地。",
    reason: "宜动不宜静，在这里活动越多、待得越久，越能借势得力。",
  },
  8: {
    suitable: "干净整洁、光线明亮。",
    avoid: "堆放垃圾、摆放破损物品。",
    status: "此处今年是生财之地。",
    reason: "风水讲究财不入脏门，保持此处清爽明亮，自然能聚气生财。",
  },
  9: {
    suitable: "读书写作、使用暖色光源、增加光照。",
    avoid: "阴暗潮湿、冷色调布置。",
    status: "此处今年是偏财之位，但也易耗散精力。",
    reason: "九紫主文明与喜意，火需光助，在此多阅读或布置暖光，有助于提升灵感与喜悦能量。",
  },
};

export function palaceReading(palace, star, qi, isGuardDir, isGoodGua) {
  const advice = palaceAdvice[star === 4 ? 3 : star === 7 ? 6 : star];
  const personal = [];
  if (isGuardDir) personal.push("✨ 这里同时是你的星宿守护方位：建议优先把床、书桌或你最常坐的位子安在这半边，多沾沾自己的本命气场。");
  if (isGoodGua) personal.push("✨ 此方合你的命卦吉宫：非常适合在此安床、置桌，多在这里活动能让你身心更安顺。");
  return { title: palace + "宫 · " + PALACE_DIR[palace].dir, starName: STAR_NAME[star], qiName: qi.qi, ...advice, personal };
}

// ---- 户型（线框数据：单位任意，按画布缩放）----
export const PLANS = [
  { id: "studio", name: "合租单间", w: 3.4, h: 4.2,
    walls: [],
    rooms: [{ x: 0, y: 0, w: 3.4, h: 4.2, label: "" }],
    furn: [
      { x: 0.2, y: 0.25, w: 1.5, h: 2.0, label: "床" },
      { x: 2.35, y: 0.3, w: 0.85, h: 0.6, label: "桌" },
      { x: 2.35, y: 3.4, w: 0.85, h: 0.6, label: "衣柜" },
    ],
    door: { x: 0.4, y: 4.2, side: "bottom" }, win: { x: 1.2, y: 0, w: 1.4, side: "top" } },
  { id: "onebed", name: "一居室", w: 4.6, h: 7.4,
    walls: [
      { x1: 0, y1: 3.2, x2: 2.6, y2: 3.2 }, { x1: 2.6, y1: 3.2, x2: 2.6, y2: 5.2 },
      { x1: 0, y1: 5.2, x2: 2.6, y2: 5.2 },
    ],
    rooms: [
      { x: 2.6, y: 0, w: 2.0, h: 3.2, label: "卧室" },
      { x: 0, y: 0, w: 2.6, h: 3.2, label: "客厅" },
      { x: 0, y: 3.2, w: 2.6, h: 2.0, label: "厨卫" },
      { x: 0, y: 5.2, w: 4.6, h: 2.2, label: "阳台" },
    ],
    furn: [{ x: 2.85, y: 0.35, w: 1.5, h: 2.0, label: "床" }, { x: 0.3, y: 1.0, w: 1.6, h: 0.8, label: "沙发" }],
    door: { x: 3.4, y: 7.4, side: "bottom" }, win: { x: 0.6, y: 7.4, w: 1.8, side: "bottom" } },
  { id: "dorm", name: "宿舍 / Loft", w: 3.6, h: 5.6,
    walls: [{ x1: 1.8, y1: 0, x2: 1.8, y2: 2.8 }],
    rooms: [
      { x: 0, y: 0, w: 1.8, h: 2.8, label: "上铺" },
      { x: 1.8, y: 0, w: 1.8, h: 2.8, label: "书桌区" },
      { x: 0, y: 2.8, w: 3.6, h: 2.8, label: "公共区" },
    ],
    furn: [{ x: 1.95, y: 0.3, w: 1.5, h: 0.7, label: "桌" }, { x: 0.15, y: 0.3, w: 1.5, h: 2.0, label: "床" }],
    door: { x: 0.5, y: 5.6, side: "bottom" }, win: { x: 2.2, y: 0, w: 1.2, side: "top" } },
  { id: "desk", name: "开放工位", w: 4.2, h: 3.2,
    walls: [{ x1: 0, y1: 1.6, x2: 4.2, y2: 1.6 }, { x1: 2.1, y1: 0, x2: 2.1, y2: 3.2 }],
    rooms: [
      { x: 0, y: 0, w: 2.1, h: 1.6, label: "邻座" },
      { x: 2.1, y: 0, w: 2.1, h: 1.6, label: "你的工位" },
      { x: 0, y: 1.6, w: 4.2, h: 1.6, label: "过道" },
    ],
    furn: [{ x: 2.35, y: 0.25, w: 1.6, h: 0.75, label: "桌面" }],
    door: { x: 2.1, y: 3.2, side: "bottom" }, win: { x: 0.4, y: 0, w: 1.6, side: "top" } },
];

// ---- 四类修方（2026 丙午 · 一白入中）----
export const REMEDIES = [
  { id: "kaoyan", name: "考试上岸", sub: "文昌 · 考研考公考证",
    dir: "东南", palaceName: "巽宫",
    why: "巽为四绿文昌本位，2026 年九紫飞临，文气在此最旺。",
    moves: [
      { t: "书桌挪向东南角", d: "把整个房间里东南的那一角留给学习：桌面清空，只留当前这一科。座位背靠实墙，面朝你的命卦吉方。" },
      { t: "一盏常亮的台灯", d: "文昌喜光。暖白光台灯放在桌面左前方，学习时段固定点亮——让大脑把「这盏灯」和「进入状态」绑定。" },
      { t: "四支绿植或文昌竹", d: "东南属木，四绿之数。小盆绿植即可，忌大叶压桌；枯叶及时剪掉，枯木败文气。" },
    ],
    muse: "<b>ENERGY MUSE 器物建议</b>：青瓷小台灯（木火相生，补文昌之光）＋ 桌面小盆文竹（培东南木气）＋ 素色方形收纳（土形稳中宫，收走桌面杂念）。" },
  { id: "money", name: "搞钱旺财", sub: "救贫 · 实习副业第一桶金",
    dir: "正东 · 正北", palaceName: "震宫 · 坎宫",
    why: "2026 年八白财星在震（东），六白生气在坎（北）——东引财、北纳气。",
    moves: [
      { t: "正东一角彻底清空", d: "财星方最忌垃圾、快递盒、坏掉没扔的东西。清到能看见墙角为止，再放一件完整、干净、你喜欢的东西。" },
      { t: "动线从北引进来", d: "门、走道、你进出最频繁的路径若在北侧，保持通畅不堆鞋；鞋柜挡路就挪半米。气走得顺，机会才进得来。" },
      { t: "一杯常换的活水", d: "北方属水，桌面的水杯、小型水景放在北或东，天天换水——死水不如没有，久置反败财。" },
    ],
    muse: "<b>ENERGY MUSE 器物建议</b>：桌面小水景（引财，置正东/正北）＋ 圆腹水晶或白瓷圆器（金形聚气）＋ 矮脚边几（方正素色，稳财库）。" },
  { id: "career", name: "求职事业", sub: "催贵 · offer 面试转正",
    dir: "西北 · 本命吉方", palaceName: "乾宫 · 命卦吉宫",
    why: "乾为官禄之宫，主贵人与权威；座位朝向再合你的命卦吉方，人位两得其势。",
    moves: [
      { t: "座位背后要有靠", d: "工位或书桌背后尽量是实墙、高柜，而不是过道和门。背后是动线就加一把高背椅，或一件立在椅后的屏风。" },
      { t: "面朝你的吉方", d: "查完命卦后，把「面试前坐的位置」「投简历的桌子」调到面朝吉方。人朝着顺的方向，话说出来都稳一些。" },
      { t: "玄关三十秒能走完", d: "进门到坐下的动线，是能运的第一条路。鞋、伞、快递不堵门，门口一盏暖灯——出门和回家的状态都从这里起。" },
    ],
    muse: "<b>ENERGY MUSE 器物建议</b>：小尺度屏风或帘（培遮化煞、止直气，工位背后尤宜）＋ 暖光落地灯（补阳，救深暗座位）＋ 一方素色陶制笔筒（土形稳事业宫）。" },
  { id: "sleep", name: "睡好觉", sub: "卻病 · 睡眠情绪恢复力",
    dir: "避正南", palaceName: "离宫五黄",
    why: "2026 年五黄关煞飞临正南，宜静不宜动——床、沙发若压此方，优先移避。",
    moves: [
      { t: "床头挪出正南", d: "床在正南就换个方向，挪不开就把床头调离南墙；睡前一小时不在南侧久坐刷手机。" },
      { t: "南侧做减法", d: "五黄方宜静：南边不新添家具、不打孔、不堆杂物。一盏低亮度暖光灯即可，别放红光直射床铺。" },
      { t: "以香定神", d: "睡前固定一支香或一段白噪音，给大脑一个「关机仪式」。方位管环境，仪式管神经——两头一起修。" },
    ],
    muse: "<b>ENERGY MUSE 器物建议</b>：天然香品（净气化浊，睡前一支）＋ 遮光帘（南窗晨光过烈者）＋ 素色棉麻床品（土形安神，化五黄之燥）。" },
];

export const YEAR = 2026;

/* ============================================================
   入户吉日：日干支 + 建除十二神 + 避冲
   日干支锚点：2000-01-01 = 戊午（六十甲子序 54）
============================================================ */
export const GAN = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
export const ZHI_LIST = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
const JIANCHU = ["建", "除", "满", "平", "定", "执", "破", "危", "成", "收", "开", "闭"];
const JC_SCORE = { 成: 3, 开: 3, 定: 2, 除: 2, 执: 1, 危: 1, 建: 0, 平: 0, 满: 0, 收: -1, 闭: -3, 破: -5 };

export function dayGanZhi(y, m, d) {
  const days = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(2000, 0, 1)) / 86400000);
  const idx = ((54 + days) % 60 + 60) % 60;
  return { gan: GAN[idx % 10], zhi: ZHI_LIST[idx % 12], idx };
}
export function zodiacOf(year) { return ZHI_LIST[((year - 4) % 12 + 12) % 12]; }

// 月紫白：子午卯酉年正月八白入中，辰戌丑未年五黄，寅申巳亥年二黑；逐月逆数
export function monthStar(year, month) {
  const zb = ZHI_LIST[((year - 4) % 12 + 12) % 12];
  const first = ["子", "午", "卯", "酉"].includes(zb) ? 8 : ["辰", "戌", "丑", "未"].includes(zb) ? 5 : 2;
  return (((first - (month - 1) - 1) % 9) + 9) % 9 + 1;
}

// 评估某年某月（公历月近似节气月）的入户吉日
// userZhi: 用户生肖地支（可为 null）
export function luckyDays(year, month, userZhi) {
  const monthZhi = month % 12;                 // 近似：1月丑、2月寅……12月子
  const taiSui = ZHI_LIST[((year - 4) % 12 + 12) % 12]; // 太岁支
  const dim = new Date(year, month, 0).getDate();
  const out = [];
  for (let d = 1; d <= dim; d++) {
    const gz = dayGanZhi(year, month, d);
    const jc = JIANCHU[((gz.idx % 12) - monthZhi + 120) % 12];
    const clashTaiSui = ((gz.idx % 12) - ZHI_LIST.indexOf(taiSui) + 12) % 12 === 6;
    const clashMonth  = ((gz.idx % 12) - monthZhi + 12) % 12 === 6;
    const clashUser   = userZhi ? (((gz.idx % 12) - ZHI_LIST.indexOf(userZhi) + 12) % 12 === 6) : false;
    const avoids = [];
    if (clashTaiSui) avoids.push("冲太岁");
    if (clashMonth) avoids.push("月破");
    if (clashUser) avoids.push("冲你生肖");
    let score = JC_SCORE[jc];
    if (avoids.length) score = -10;
    const rank = score >= 3 ? "best" : score >= 1 ? "good" : score > -10 ? "plain" : "avoid";
    const wd = new Date(Date.UTC(year, month - 1, d)).getUTCDay();
    out.push({ d, gz: gz.gan + gz.zhi, jc, rank, avoids,
               weekday: ["日", "一", "二", "三", "四", "五", "六"][wd] });
  }
  return out;
}

/* ============================================================
   能量摆件（ENERGY MUSE 器物语言：屏培遮、水引财、灯补阳、香净气）
============================================================ */
export const PRODUCTS = [
  { name: "青瓷文昌灯", xing: "mu", xingName: "木火相生", use: "暖白光固定在学习时段点亮，让大脑把「这盏灯」和「进入状态」绑定。",
    put: "摆东南 · 桌面左前方", for: ["kaoyan"], forName: ["上岸"] },
  { name: "文竹小盆栽", xing: "mu", xingName: "木", use: "四绿之数培东南木气，枝叶秀而不张。枯叶及时剪，枯木败文气。",
    put: "摆东南 · 书桌一角", for: ["kaoyan"], forName: ["上岸"] },
  { name: "桌面小水景", xing: "shui", xingName: "水", use: "活水引财，流水声也是白噪音。天天换水，死水不如没有。",
    put: "摆正东 / 正北", for: ["money"], forName: ["搞钱"] },
  { name: "白瓷圆腹瓶", xing: "jin", xingName: "金", use: "圆器聚气，空置或插一枝素花。财库之形，宜完整洁净。",
    put: "摆财方 · 高不过目", for: ["money"], forName: ["搞钱"] },
  { name: "竹帘小屏风", xing: "mu", xingName: "木", use: "培遮化煞、止直气。背后是过道或门时，立在椅后就是「靠山」。",
    put: "立座位背后 / 门冲处", for: ["career"], forName: ["事业"] },
  { name: "暖光落地灯", xing: "huo", xingName: "火", use: "补阳救暗。深暗的座位区一盏暖灯，人的状态先亮起来。",
    put: "摆座位侧后 · 宜暖光", for: ["career", "sleep"], forName: ["事业", "睡眠"] },
  { name: "天然线香", xing: "huo", xingName: "火土", use: "睡前一支，净气化浊，给大脑一个固定的「关机仪式」。",
    put: "睡前焚于北 / 西侧", for: ["sleep"], forName: ["睡眠"] },
  { name: "素色方陶罐", xing: "tu", xingName: "土", use: "土形稳中宫。收走桌面杂物的收纳罐，也是安神之器。",
    put: "摆房中宫 / 书桌右侧", for: ["kaoyan", "money", "career", "sleep"], forName: ["上岸", "搞钱", "事业", "睡眠"] },
];
export const PROD_FILTERS = [
  { id: "all", name: "全部" }, { id: "kaoyan", name: "考试上岸" },
  { id: "money", name: "搞钱旺财" }, { id: "career", name: "求职事业" }, { id: "sleep", name: "睡好觉" },
];

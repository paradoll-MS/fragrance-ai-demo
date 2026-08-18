/**
 * demoData.ts — 全部模拟数据集中在这里。
 * 所有配方、价格、图谱、法规判断、闪点和工艺参数均为 Preview 模拟数据,
 * 不构成商业配方、法规结论或实验结果。
 */

/* ---------------------------------- 通用 ---------------------------------- */

export const DISCLAIMER =
  "所有配方、价格、图谱、法规判断、闪点和工艺参数均为 Preview 模拟数据,不构成商业配方、法规结论或实验结果。";

/** 确定性伪随机(带种子),保证每次构建出的图谱一致 */
export function seededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export interface Peak {
  /** 0–1,峰在横轴上的位置 */
  at: number;
  /** 0–1,相对高度 */
  h: number;
  /** 峰宽(越大越宽) */
  w: number;
}

/** 由一组峰生成一条平滑色谱 SVG path(填充到基线)。width/height 为 viewBox 尺寸 */
export function peaksToPath(peaks: Peak[], width: number, height: number, baseline = 0): string {
  const base = height - baseline;
  const y = (x: number) => {
    let v = 0;
    for (const p of peaks) {
      const d = (x - p.at) / p.w;
      v += p.h * Math.exp(-d * d);
    }
    return base - Math.min(v, 1) * (height - baseline - 8);
  };
  const steps = 160;
  let d = `M 0 ${base}`;
  for (let i = 0; i <= steps; i++) {
    const x = i / steps;
    d += ` L ${(x * width).toFixed(1)} ${y(x).toFixed(1)}`;
  }
  d += ` L ${width} ${base} Z`;
  return d;
}

/** 只画线条(不闭合),用于 Before/After 香气结构曲线 */
export function peaksToLine(peaks: Peak[], width: number, height: number, baseline = 0): string {
  const base = height - baseline;
  const y = (x: number) => {
    let v = 0;
    for (const p of peaks) {
      const d = (x - p.at) / p.w;
      v += p.h * Math.exp(-d * d);
    }
    return base - Math.min(v, 1) * (height - baseline - 6);
  };
  const steps = 120;
  let d = `M 0 ${y(0).toFixed(1)}`;
  for (let i = 1; i <= steps; i++) {
    const x = i / steps;
    d += ` L ${(x * width).toFixed(1)} ${y(x).toFixed(1)}`;
  }
  return d;
}

/* -------------------------------- 第一章 ---------------------------------- */

export const CH1 = {
  briefInput: "想要一种富家千金感的香,放进洗手液,预算大概 600 元。",
  expanded: [
    { label: "感觉", value: "克制、干净、精致、有距离感" },
    { label: "应用", value: "洗手液" },
    { label: "目标价格", value: "600 元/kg" },
    { label: "检索区间", value: "400—800 元/kg" },
    { label: "推荐结构", value: "醛香与皂感开场、透明白花主体、木质麝香收尾" },
    { label: "避免", value: "明显糖果甜、厚重脂粉、香水感过强" },
    { label: "应用要求", value: "表活体系兼容、颜色稳定、冲洗后保留洁净尾韵" },
  ],
  priceNote: "价格 600 元/kg 为排序目标而非硬性条件,系统在 400—800 元/kg 区间检索。",
  groups: { direct: "7 个可以直接推荐", modify: "3 个建议修改后推荐" },
};

export interface Candidate {
  id: string;
  name: string;
  price: number;
  kind: "direct" | "modify";
  reason: string;
  issue?: string;
}

export const CH1_CANDIDATES: Candidate[] = [
  { id: "c1", name: "晨雾白花 No.12", price: 560, kind: "direct", reason: "皂感干净,白花透明,已经针对洗手液表活体系优化。" },
  { id: "c2", name: "丝缎皂感 No.04", price: 590, kind: "direct", reason: "麝香尾韵克制,整体价格接近目标。" },
  { id: "c3", name: "冷泉醛香 No.21", price: 640, kind: "direct", reason: "醛香更精致,适合强调高级洁净感。" },
  { id: "c4", name: "白棉花园 No.07", price: 480, kind: "direct", reason: "白花主体轻盈,冲洗后尾韵干净,成本余量充足。" },
  { id: "c5", name: "雾中橙花 No.18", price: 620, kind: "direct", reason: "橙花透亮不甜腻,与皂感开场衔接自然。" },
  { id: "c6", name: "雪松晨浴 No.09", price: 540, kind: "direct", reason: "木质收尾清爽,颜色稳定性记录良好。" },
  { id: "c7", name: "白麝香绒 No.30", price: 700, kind: "direct", reason: "麝香层次细腻,距离感明确,符合目标气质。" },
  { id: "c8", name: "丝绒晚香 No.02", price: 880, kind: "modify", reason: "气味高度匹配,但价格超出检索区间。", issue: "价格约 880 元/kg,需要降本" },
  { id: "c9", name: "白花木犀淡香水", price: 760, kind: "modify", reason: "气味最符合「富家千金感」,但原本属于香水品类。", issue: "香水品类,需要迁移为个护香精" },
  { id: "c10", name: "琥珀白花 No.15", price: 610, kind: "modify", reason: "主体匹配,但闪点与颜色稳定性存在风险。", issue: "需要调整理化性质" },
];

/** 光标最终选中的候选:香水品类但气味最符合 */
export const CH1_PICK = "c9";

/* -------------------------------- 第二章 ---------------------------------- */

const W = 560;
const H = 220;

/** 目标样品 GC-MS 总图谱 */
export const CH2_TARGET_PEAKS: Peak[] = [
  { at: 0.06, h: 0.34, w: 0.012 },
  { at: 0.11, h: 0.5, w: 0.014 },
  { at: 0.16, h: 0.28, w: 0.01 },
  { at: 0.22, h: 0.62, w: 0.016 },
  { at: 0.27, h: 0.42, w: 0.01 },
  { at: 0.31, h: 0.36, w: 0.008 }, // 肩峰
  { at: 0.38, h: 0.78, w: 0.02 },
  { at: 0.44, h: 0.55, w: 0.012 },
  { at: 0.5, h: 0.66, w: 0.014 },
  { at: 0.56, h: 0.4, w: 0.01 },
  { at: 0.63, h: 0.58, w: 0.018 },
  { at: 0.7, h: 0.44, w: 0.012 },
  { at: 0.78, h: 0.52, w: 0.03 }, // 宽峰区域
  { at: 0.86, h: 0.3, w: 0.016 },
  { at: 0.93, h: 0.22, w: 0.012 },
];

export const CH2_VIEW = { w: W, h: H };

export interface GcmsLayer {
  id: string;
  label: string;
  kind: "mono" | "white-floral" | "woody" | "musk" | "unknown";
  peaks: Peak[];
}

export const CH2_LAYERS: GcmsLayer[] = [
  {
    id: "mono",
    label: "单体气味分子",
    kind: "mono",
    peaks: [
      { at: 0.06, h: 0.32, w: 0.011 },
      { at: 0.11, h: 0.47, w: 0.013 },
      { at: 0.16, h: 0.26, w: 0.009 },
      { at: 0.27, h: 0.4, w: 0.01 },
    ],
  },
  {
    id: "floral",
    label: "白花复合油指纹",
    kind: "white-floral",
    peaks: [
      { at: 0.22, h: 0.58, w: 0.015 },
      { at: 0.31, h: 0.33, w: 0.008 },
      { at: 0.38, h: 0.72, w: 0.019 },
      { at: 0.44, h: 0.5, w: 0.011 },
    ],
  },
  {
    id: "woody",
    label: "木质复合油指纹",
    kind: "woody",
    peaks: [
      { at: 0.5, h: 0.6, w: 0.013 },
      { at: 0.56, h: 0.36, w: 0.009 },
      { at: 0.63, h: 0.52, w: 0.016 },
    ],
  },
  {
    id: "musk",
    label: "麝香基底宽峰",
    kind: "musk",
    peaks: [
      { at: 0.78, h: 0.46, w: 0.028 },
      { at: 0.86, h: 0.26, w: 0.015 },
    ],
  },
  {
    id: "unknown",
    label: "尚未解释",
    kind: "unknown",
    peaks: [
      { at: 0.7, h: 0.38, w: 0.011 },
      { at: 0.93, h: 0.19, w: 0.011 },
    ],
  },
];

export const CH2 = {
  humanInputs: [
    { title: "主韵评价", text: "透明白花最重要,皂感只能做开场,木质麝香必须留下。" },
    { title: "感官与 OAV 评价", text: "甜花香分子的 OAV 较高,但实际闻感被麝香部分遮蔽。" },
  ],
  retentionTitle: "建议保留范围",
  retentionNote: "综合建议,而非单独由 OAV 推导",
  retention: [
    { label: "透明白花骨架", value: "建议保留 14%—22%" },
    { label: "醛香皂感模块", value: "建议 0.5%—1.2%" },
    { label: "木质麝香基底", value: "建议 18%—28%" },
    { label: "甜花香模块", value: "建议下调 15%—30%" },
    { label: "未解析部分", value: "需要 GC-O 或人工复核" },
  ],
  footnote:
    "OAV 提供重要证据,但推荐范围同时参考感官评价、应用品类、历史配方和混合物相互作用。",
};

export interface VersionBand {
  label: string;
  /** 占比 0–1 */
  share: number;
  tone: "aldehyde" | "floral" | "sweet" | "woody" | "musk";
}

export interface FormulaVersion {
  id: "value" | "balance" | "fine";
  name: string;
  price: number;
  blurb: string;
  bands: VersionBand[];
}

export const CH2_VERSIONS: FormulaVersion[] = [
  {
    id: "value",
    name: "Value",
    price: 420,
    blurb: "优先控制成本",
    bands: [
      { label: "醛香皂感", share: 0.1, tone: "aldehyde" },
      { label: "透明白花", share: 0.34, tone: "floral" },
      { label: "甜花香", share: 0.16, tone: "sweet" },
      { label: "木质", share: 0.2, tone: "woody" },
      { label: "麝香", share: 0.2, tone: "musk" },
    ],
  },
  {
    id: "balance",
    name: "Balance",
    price: 600,
    blurb: "平衡主韵、性能与成本",
    bands: [
      { label: "醛香皂感", share: 0.08, tone: "aldehyde" },
      { label: "透明白花", share: 0.38, tone: "floral" },
      { label: "甜花香", share: 0.12, tone: "sweet" },
      { label: "木质", share: 0.2, tone: "woody" },
      { label: "麝香", share: 0.22, tone: "musk" },
    ],
  },
  {
    id: "fine",
    name: "Fine",
    price: 780,
    blurb: "优先提升白花质感与尾韵细腻度",
    bands: [
      { label: "醛香皂感", share: 0.06, tone: "aldehyde" },
      { label: "透明白花", share: 0.44, tone: "floral" },
      { label: "甜花香", share: 0.08, tone: "sweet" },
      { label: "木质", share: 0.2, tone: "woody" },
      { label: "麝香", share: 0.22, tone: "musk" },
    ],
  },
];

/* -------------------------------- 第三章 ---------------------------------- */

export interface Ingredient {
  name: string;
  pct: number;
  sensitive?: boolean;
}

export const CH3_FORMULA: Ingredient[] = [
  { name: "二丙二醇 DPG", pct: 22 },
  { name: "Hedione / 二氢茉莉酮酸甲酯", pct: 18 },
  { name: "Galaxolide 50%", pct: 15 },
  { name: "水杨酸苄酯", pct: 12 },
  { name: "羟基香茅醛", pct: 9 },
  { name: "芳樟醇", pct: 8, sensitive: true },
  { name: "苯乙醇", pct: 5 },
  { name: "乙酸芳樟酯", pct: 5, sensitive: true },
  { name: "醛香皂感复配", pct: 0.8, sensitive: true },
  { name: "雪松木质复配", pct: 2.5 },
  { name: "白麝香复配", pct: 2.7 },
];

export const CH3 = {
  flashpoint: {
    value: "82°C",
    range: "预测区间 75—90°C",
    confidence: "置信度:中等",
    sensitive: ["芳樟醇", "乙酸芳樟酯", "醛香复配"],
    conclusion: "进入打样前可用于风险预判,但出货前必须闭杯实测。",
  },
  process: [
    "20—25°C 投入 DPG、水杨酸苄酯和麝香基底",
    "250 rpm 混合 5 分钟",
    "如出现浑浊或黏度过高,夹套升温至 35±3°C,最高不超过 40°C",
    "加入白花主体和木质材料,300 rpm 混合 10 分钟",
    "冷却至 28°C 以下",
    "最后加入芳樟醇、乙酸芳樟酯和醛香模块",
    "250 rpm 混合 15 分钟",
    "静置熟化 24 小时",
    "过滤后检查外观、气味、密度和闭杯闪点",
  ],
  processWhy: "高沸点与黏稠材料先加入;相对易挥发材料在低温阶段后加入。",
  previewNote: "Preview 模拟建议,需结合设备和实验验证",
};

/* -------------------------------- 第四章 ---------------------------------- */

export const CH4 = {
  bubbles: ["协调", "平衡", "连贯"],
  before: [
    { at: 0.08, h: 0.95, w: 0.05 }, // 突兀的醛香峰
    { at: 0.3, h: 0.3, w: 0.04 },
    { at: 0.48, h: 0.55, w: 0.05 },
    { at: 0.62, h: 0.2, w: 0.03 },
    { at: 0.8, h: 0.7, w: 0.04 }, // 木质麝香突然出现
    { at: 0.94, h: 0.5, w: 0.03 },
  ] as Peak[],
  after: [
    { at: 0.08, h: 0.45, w: 0.06 }, // 醛香峰被压低
    { at: 0.24, h: 0.42, w: 0.05 }, // 桥接材料
    { at: 0.42, h: 0.58, w: 0.06 },
    { at: 0.58, h: 0.4, w: 0.05 },
    { at: 0.74, h: 0.55, w: 0.06 }, // 逐渐接续
    { at: 0.9, h: 0.48, w: 0.05 },
  ] as Peak[],
  notes: [
    "前调突兀风险:降低",
    "中段连接:改善",
    "甜感:从偏高调整为适中",
    "仍需调香师闻香确认",
  ],
  adjustments: [
    "过于突出的醛香峰被压低",
    "白花主体之间增加桥接材料",
    "木质和麝香从突然出现变为逐渐接续",
    "甜感减少,总配方仍保持 100%",
  ],
};

/* -------------------------------- 第五章 ---------------------------------- */

export const CH5 = {
  checks: [
    "使用浓度",
    "表活体系相容性",
    "pH 环境",
    "浑浊风险",
    "颜色稳定",
    "洗后留香",
    "目标市场法规",
    "闪点及生产条件",
  ],
  adjustments: [
    "保留原香的透明白花和木质麝香签名",
    "降低可能造成浑浊或颜色变化的部分",
    "替换不适合目标应用的原料或溶剂",
    "调整头香释放速度",
    "增强冲洗后的洁净尾韵",
    "根据个护使用量重新执行法规预审",
  ],
  curves: {
    open: [
      { at: 0.08, h: 0.7, w: 0.05 },
      { at: 0.28, h: 0.85, w: 0.07 },
      { at: 0.52, h: 0.6, w: 0.08 },
      { at: 0.78, h: 0.5, w: 0.09 },
    ] as Peak[],
    dry: [
      { at: 0.1, h: 0.3, w: 0.05 },
      { at: 0.34, h: 0.5, w: 0.07 },
      { at: 0.6, h: 0.55, w: 0.08 },
      { at: 0.84, h: 0.62, w: 0.09 },
    ] as Peak[],
  },
  leftTitle: "原始香水版本",
  rightTitle: "洗手液适配版本",
};

/* -------------------------------- 第六章 ---------------------------------- */

export const CH6 = {
  userInput: "我想要一种骑着小白马在草原上奔跑的感觉。",
  structure: [
    "被风吹开的空气感",
    "刚折断的青草与嫩叶",
    "少量透明白花",
    "干净的浅色木质",
    "柔软但不甜腻的白麝香",
    "一点阳光和皮肤温度",
    "不表现明显动物气味",
  ],
  feedback: "太甜了。",
  goals: [
    "降低甜花香和果香圆润感",
    "提高青草、空气和干燥木质比例",
    "保留白马意象中的洁净柔和感",
    "不让配方变尖锐或像清洁剂",
  ],
  delta: [
    { item: "甜花香模块", change: "减少 40%", why: "反馈「太甜」", dir: "down" as const },
    { item: "果香圆润感", change: "减少 30%", why: "降低甜感来源", dir: "down" as const },
    { item: "青草 / 空气模块", change: "增加 25%", why: "草原与风的画面", dir: "up" as const },
    { item: "干燥木质", change: "增加 15%", why: "支撑骨架,避免单薄", dir: "up" as const },
    { item: "白麝香签名", change: "锁定不动", why: "白马意象的洁净柔和", dir: "lock" as const },
  ],
  closing: ["创意属于人。", "系统让每一次修改都有依据。", "调香师决定什么时候,它真正完成。"],
};

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Wind, Leaf, Mountain, Moon, Compass, Sparkles, RefreshCcw, Loader2, ChevronLeft, ChevronRight, Download, Edit3 } from 'lucide-react';
import { domToJpeg } from 'modern-screenshot';

// --- Types ---
interface Option {
  id: string;
  text: string;
  weight: string;
  literatusKey?: string;
  dimensionWeights?: {
    qi?: number;
    yun?: number;
    gu?: number;
    shen?: number;
  };
}

interface Question {
  id: number;
  group: string;
  groupIcon?: string;
  title: string;
  options: Option[];
}

interface Literatus {
  key: string;
  writer: string;
  slogan: string;
  scores: { [key: string]: number };
  biography: string;
  soul_analysis: string;
  literary_works: string;
  traits: {
    "风骨": string;
    "神韵": string;
    "处世": string;
  };
}

interface QuizResult {
  literatus: Literatus;
  dimensions: {
    qi: number;
    yun: number;
    gu: number;
    shen: number;
  };
}

// --- Constants ---
const QUESTIONS: Question[] = [
  {
    id: 1,
    group: "第一组：草木与微观",
    groupIcon: "Leaf",
    title: "草木的自喻：若你被贬谪至荒野，必须化作一株植物，你选择：",
    options: [
      { id: "1A", text: "凌霜而开、孤高自赏的残梅", weight: "孤傲", literatusKey: "luxun", dimensionWeights: { gu: 20, yun: 10 } },
      { id: "1B", text: "随风而动、坚韧虚心的翠竹", weight: "达观", literatusKey: "sudongpo", dimensionWeights: { qi: 20, gu: 10 } },
      { id: "1C", text: "盛极而凋、开在深院的牡丹", weight: "繁华", literatusKey: "caoxueqin", dimensionWeights: { yun: 20, shen: 10 } }
    ]
  },
  {
    id: 2,
    group: "第一组：草木与微观",
    groupIcon: "Leaf",
    title: "器物的裂纹：手中一只极爱的汝窑茶盏碎了，你的第一反应是：",
    options: [
      { id: "2A", text: "叹息繁华易逝，万物终归虚无", weight: "感伤", literatusKey: "caoxueqin", dimensionWeights: { yun: 20, shen: 10 } },
      { id: "2B", text: "顺应天命，觉得碎裂也是一种成全", weight: "顺应", literatusKey: "zhuangzi", dimensionWeights: { shen: 20, qi: 10 } },
      { id: "2C", text: "收集碎片，试图在残缺中寻找新的力量", weight: "冷峻", literatusKey: "luxun", dimensionWeights: { gu: 20, qi: 10 } }
    ]
  },
  {
    id: 3,
    group: "第一组：草木与微观",
    groupIcon: "Leaf",
    title: "雨声的韵律：窗外落雨，你听到的节奏更像是：",
    options: [
      { id: "3A", text: "断断续续的私语，诉说不可言说的秘密", weight: "朦胧", literatusKey: "lishangyin", dimensionWeights: { yun: 20, shen: 10 } },
      { id: "3B", text: "敲打窗棂的鼓点，激起心中的不平之气", weight: "愤慨", literatusKey: "luxun", dimensionWeights: { qi: 20, gu: 10 } },
      { id: "3C", text: "润物无声的禅定，世界变得极度安静", weight: "空灵", literatusKey: "wangwei", dimensionWeights: { shen: 20, yun: 10 } }
    ]
  },
  {
    id: 4,
    group: "第一组：草木与微观",
    groupIcon: "Leaf",
    title: "色彩的偏好：你的生命底色，更接近哪种水墨焦度？",
    options: [
      { id: "4A", text: "浓得化不开的泼墨", weight: "浓烈", literatusKey: "libai", dimensionWeights: { qi: 20, yun: 10 } },
      { id: "4B", text: "几近透明的枯笔", weight: "极简", literatusKey: "wangwei", dimensionWeights: { shen: 20, gu: 10 } },
      { id: "4C", text: "层次分明的青绿山水", weight: "平衡", literatusKey: "wangwei", dimensionWeights: { yun: 20, qi: 10 } }
    ]
  },
  {
    id: 5,
    group: "第二组：山水与精神",
    groupIcon: "Mountain",
    title: "山径的抉择：行至山穷水尽处，发现前方无路，你会：",
    options: [
      { id: "5A", text: "坐看云起，等待某种神谕或转机", weight: "禅意", literatusKey: "wangwei", dimensionWeights: { shen: 20, yun: 10 } },
      { id: "5B", text: "调头就走，去寻找下一处酒香", weight: "轻盈", literatusKey: "sudongpo", dimensionWeights: { qi: 20, shen: 10 } },
      { id: "5C", text: "执意开山，哪怕头破血流", weight: "壮烈", literatusKey: "luxun", dimensionWeights: { gu: 20, qi: 10 } }
    ]
  },
  {
    id: 6,
    group: "第二组：山水与精神",
    groupIcon: "Mountain",
    title: "孤舟的隐喻：独自驾舟于大江之上，你感到的不是孤独，而是：",
    options: [
      { id: "6A", text: "天地与我并生，万物与我为一", weight: "宏大", literatusKey: "zhuangzi", dimensionWeights: { shen: 20, qi: 10 } },
      { id: "6B", text: "被世界遗忘的委屈与冷落", weight: "清冽", literatusKey: "luxun", dimensionWeights: { gu: 20, yun: 10 } },
      { id: "6C", text: "一种逃离尘嚣的隐秘快感", weight: "归隐", literatusKey: "taoyuanming", dimensionWeights: { yun: 20, shen: 10 } }
    ]
  },
  {
    id: 7,
    group: "第二组：山水与精神",
    groupIcon: "Mountain",
    title: "庭院的角落：深宅大院里，你最爱待在哪里？",
    options: [
      { id: "7A", text: "假山后的阴影里，观察周遭的伪善", weight: "考据", literatusKey: "caoxueqin", dimensionWeights: { gu: 20, yun: 10 } },
      { id: "7B", text: "开阔的凉亭下，与友人对弈饮酒", weight: "雅集", literatusKey: "libai", dimensionWeights: { qi: 20, shen: 10 } },
      { id: "7C", text: "寂静的书斋，与古人神交", weight: "学人", literatusKey: "wangwei", dimensionWeights: { shen: 20, gu: 10 } }
    ]
  },
  {
    id: 8,
    group: "第二组：山水与精神",
    groupIcon: "Mountain",
    title: "月光的质感：今晚的月亮照在你身上，你觉得：",
    options: [
      { id: "8A", text: "它是故乡投来的清冷目光", weight: "思乡", literatusKey: "libai", dimensionWeights: { yun: 20, qi: 10 } },
      { id: "8B", text: "它是看破红尘的一面铜镜", weight: "解脱", literatusKey: "wangwei", dimensionWeights: { shen: 20, yun: 10 } },
      { id: "8C", text: "它照见了屋脊下藏着的阴暗", weight: "批判", literatusKey: "luxun", dimensionWeights: { gu: 20, qi: 10 } }
    ]
  },
  {
    id: 9,
    group: "第三组：风骨与裂缝",
    groupIcon: "Wind",
    title: "出世的选择：如果可以彻底隐居，你选择在哪里消失？",
    options: [
      { id: "9A", text: "终南山下，种豆南山", weight: "隐逸", literatusKey: "taoyuanming", dimensionWeights: { shen: 20, yun: 10 } },
      { id: "9B", text: "闹市之中的小酒馆", weight: "大隐", literatusKey: "sudongpo", dimensionWeights: { qi: 20, shen: 10 } },
      { id: "9C", text: "浩渺烟波的一叶扁舟", weight: "范蠡", literatusKey: "zhuangzi", dimensionWeights: { yun: 20, shen: 10 } }
    ]
  },
  {
    id: 10,
    group: "第三组：风骨与裂缝",
    groupIcon: "Wind",
    title: "对谎言的态度：面对一个必须遵守的虚伪礼节，你会：",
    options: [
      { id: "10A", text: "表面顺从，内心冷笑", weight: "痛苦", literatusKey: "caoxueqin", dimensionWeights: { yun: 20, gu: 10 } },
      { id: "10B", text: "拂袖而去，宁愿去讨饭", weight: "狷介", literatusKey: "luxun", dimensionWeights: { gu: 20, qi: 10 } },
      { id: "10C", text: "游戏人间，将其化为一场玩笑", weight: "幽默", literatusKey: "sudongpo", dimensionWeights: { qi: 20, shen: 10 } }
    ]
  },
  {
    id: 11,
    group: "第三组：风骨与裂缝",
    groupIcon: "Wind",
    title: "痛苦的价值：你认为人生的“苦”是什么？",
    options: [
      { id: "11A", text: "宿命的轮回，避无可避", weight: "悲剧", literatusKey: "caoxueqin", dimensionWeights: { yun: 20, shen: 10 } },
      { id: "11B", text: "淬炼灵魂的薪柴", weight: "厚重", literatusKey: "luxun", dimensionWeights: { gu: 20, qi: 10 } },
      { id: "11C", text: "毫无意义的荒谬", weight: "虚无", literatusKey: "zhuangzi", dimensionWeights: { shen: 20, yun: 10 } }
    ]
  },
  {
    id: 12,
    group: "第三组：风骨与裂缝",
    groupIcon: "Wind",
    title: "离别的赠礼：友人远行，你赠予他：",
    options: [
      { id: "12A", text: "一枝折柳", weight: "惜别", literatusKey: "lishangyin", dimensionWeights: { yun: 20, qi: 10 } },
      { id: "12B", text: "一首不知所云的怪诗", weight: "怪才", literatusKey: "lishangyin", dimensionWeights: { qi: 20, yun: 10 } },
      { id: "12C", text: "一袋耐嚼的干粮", weight: "务实", literatusKey: "luxun", dimensionWeights: { gu: 20, qi: 10 } }
    ]
  },
  {
    id: 14,
    group: "第四组：终极的确认",
    groupIcon: "Moon",
    title: "梦境的材质：你最常梦见：",
    options: [
      { id: "14A", text: "破碎的童年或故宅", weight: "怀旧", literatusKey: "luxun", dimensionWeights: { gu: 20, yun: 10 } },
      { id: "14B", text: "飞升的仙境或神兽", weight: "浪漫", literatusKey: "libai", dimensionWeights: { qi: 20, shen: 10 } },
      { id: "14C", text: "平凡的耕作与劳碌", weight: "现实", literatusKey: "luxun", dimensionWeights: { gu: 20, qi: 10 } }
    ]
  },
  {
    id: 15,
    group: "第四组：终极的确认",
    groupIcon: "Moon",
    title: "对“名”的态度：若后世提到你，你希望他们说：",
    options: [
      { id: "15A", text: "“这是一个至情至性的人。”", weight: "情深", literatusKey: "lishangyin", dimensionWeights: { yun: 20, shen: 10 } },
      { id: "15B", text: "“这是一个清醒反叛的人。”", weight: "反叛", literatusKey: "luxun", dimensionWeights: { gu: 20, qi: 10 } },
      { id: "15C", text: "“这是一个通透快乐的人。”", weight: "通透", literatusKey: "sudongpo", dimensionWeights: { qi: 20, shen: 10 } }
    ]
  }
];

const LITERATI: Literatus[] = [
  {
    "key": "sudongpo",
    "writer": "苏东坡",
    "slogan": "此心安处是吾乡",
    "scores": { "气": 100, "韵": 64, "骨": 75, "神": 100 },
    "biography": "半生落魄，半生旷达。自眉山出蜀，登高位而忧，遭贬谪而歌。黄州赤壁的清风、岭南荒僻的荔枝，皆化作他笔下的旷野。他不是在抗争苦难，而是在苦难中发现了一种更宏大的轻盈。",
    "soul_analysis": "你的“气”源于浩然天地的广博，不被泥途所染。这是一种极其罕见的“韧性美”，能将生命中所有的不平顺，通过诗词、佳肴与山水化解。你入世时赤诚，出世时通透。",
    "literary_works": "《赤壁赋》中那句“惟江上之清风，与山间之明月”是你灵魂的写照。在你的宇宙里，万物皆有情，万物皆可口。你用文字筑起了一座名为“自在”的城池。",
    "traits": {
      "风骨": "坚韧如竹，随缘而安，无惧风雨。",
      "神韵": "豪放不羁，通透豁达，自带微醺之意。",
      "处世": "赤子之心，以游戏之态消解万古之愁。"
    }
  },
  {
    "key": "caoxueqin",
    "writer": "曹雪芹",
    "slogan": "锦绣成灰，红楼梦远",
    "scores": { "气": 55, "韵": 100, "骨": 60, "神": 95 },
    "biography": "出身江宁织造的烈火烹油之盛，终结于晚年的举家食粥之寒。他在西郊荒野中，呕心烈血十载，将一生的富贵荣华、儿女情长，悉数拆解为满纸荒唐言。他不是在写小说，而是在为一代人的精神贵族史撰写祭文。",
    "soul_analysis": "你的“韵”是如水般的慈悲与考据。你对美的敏感近乎偏执，能看透一切繁华背后的虚无。你的孤独是高度审美的孤独，是在白茫茫大地上的最后一次回望。",
    "literary_works": "《红楼梦》是你灵魂的投影。那不仅是儿女情长，更是对生命无常的终极追问。你笔下的每一个意象——葬花、焚稿、雪地孤踪，都是你对世界最深沉的悼念。",
    "traits": {
      "风骨": "锦绣成灰后的孤高，清白且破碎。",
      "神韵": "极致华美，带着一种宿命般的阴郁。",
      "处世": "情极而恸，于虚无中见真情。"
    }
  },
  {
    "key": "luxun",
    "writer": "鲁迅",
    "slogan": "于无声处听惊雷",
    "scores": { "气": 100, "韵": 40, "骨": 100, "神": 85 },
    "biography": "弃医从文，要在铁屋子般的绝望中唤醒灵魂。他的一生是战斗的一生，文字是他的手术刀，也是他的投枪。他深爱这片土地，却又不惜用最辛辣的笔触去解剖它。他是一个背负着黑暗影子，却又不断向着光亮行走的孤独行者。",
    "soul_analysis": "你的“骨”硬得不可侵犯。你拒绝虚伪的安慰，直面淋漓的鲜血。你的清醒是一种痛苦的牺牲，你用最冷峻的文字，包裹着一颗滚烫到令人战栗的内心。",
    "literary_works": "《野草》揭示了你灵魂最深处的挣扎与反抗. 你甘愿在绝望中永生，这种“反抗绝望”的姿态，使你成为现代文人精神中最为冷峻且坚不可摧的一座高峰。",
    "traits": {
      "风骨": "金石之志，反抗绝望，永不妥协。",
      "神韵": "冷峻、干燥、极具穿透力的黑白质感。",
      "处世": "横眉冷对，却又给卑微者最深的慈悲。"
    }
  },
  {
    "key": "zhuangzi",
    "writer": "庄子",
    "slogan": "独与天地精神往来",
    "scores": { "气": 90, "韵": 85, "骨": 50, "神": 100 },
    "biography": "不仕王侯，隐于漆园。他曳尾于涂中，笑看权贵如腐鼠。在他眼里，生如逆旅，死如回归。他通过梦见蝴蝶，消解了人与自然的边界，将枯索的生活过成了瑰丽的浪漫寓言。",
    "soul_analysis": "你的“神”完全超越了物理空间的重力。你不屑于在世俗的逻辑里争辩，因为你拥有整片北冥的海洋。你追求的是绝对的自由，是灵肉合一后的万物齐一。",
    "literary_works": "《逍遥游》与《齐物论》是你留给后世的飞行指南。你用怪诞的意象——大鹏、槁木、死灰，阐述了最轻盈的生命哲学。在你笔下，文字是可以起飞的。",
    "traits": {
      "风骨": "超脱肉身，无待无求，傲视名利。",
      "神韵": "玄妙、变幻、充满无限想象的流动感。",
      "处世": "物我两忘，在枯木中见春天。"
    }
  },
  {
    "key": "lishangyin",
    "writer": "李商隐",
    "slogan": "此情可待成追忆",
    "scores": { "气": 40, "韵": 100, "骨": 65, "神": 80 },
    "biography": "陷入牛李党争的狭缝中，一生抑郁不得志. 他的情感如同一场无休止的暗涌，在禁忌与渴望之间反复折叠。他将无题的孤独写成了永恒的诗篇，成为中国文坛上最朦胧也最深邃的一抹暗色。",
    "soul_analysis": "你的“韵”是层层包裹的隐喻。你的美感带有某种“病态”的优雅，是深夜里蜡烛流下的第一滴热泪。你擅长捕捉不可言说之物，让遗憾变成一种审美。",
    "literary_works": "那一系列《无题》诗是你灵魂的避难所。“心有灵犀”是你的直觉，“蜡炬成灰”是你的执念。你用极其绮丽的辞藻，封存了那些永远无法抵达的岸。",
    "traits": {
      "风骨": "凄艳迷离，虽九死而无悔的情深。",
      "神韵": "绸缎般的质感，朦胧中带着尖锐的痛。",
      "处世": "内敛幽微，于隐喻中寻找灵魂的出口。"
    }
  },
  {
    "key": "taoyuanming",
    "writer": "陶渊明",
    "slogan": "复得返自然",
    "scores": { "气": 70, "韵": 80, "骨": 90, "神": 90 },
    "biography": "五度出仕，终归南山. 他解下官印，选择了豆苗与杂草之间的真实。他在田野中找到了人类失落已久的坐标，将耕作过成了艺术。他不是逃避世界，而是回到了世界的最初。",
    "soul_analysis": "你的“骨”是拒绝伪饰的真诚，你的“韵”是田园牧歌里的宁静。你找回了“出厂设置”，在平淡的日常中，你发现了一朵菊花能惊动整个晚秋的力量。",
    "literary_works": "《桃花源记》是你为人类构筑的终极理想国。而《饮酒》诗则记录了你与自我和解的过程。你用最简单的词语，写出了中国文人心中最向往的自由。",
    "traits": {
      "风骨": "守拙归园，不逐名利，质朴如土。",
      "神韵": "平淡天真，大巧若拙，有归隐之气。",
      "处世": "安贫乐道，在平凡中见宇宙。"
    }
  },
  {
    "key": "wangwei",
    "writer": "王维",
    "slogan": "空山新雨后",
    "scores": { "气": 60, "韵": 95, "骨": 70, "神": 100 },
    "biography": "半官半隐，一生禅修。他在终南山的烟雨中，将山水画成了诗，也将诗写成了画。他经历过盛唐的繁华，也见证过安史之乱的幻灭，最终在寂静中找到了内心的平衡。",
    "soul_analysis": "你的“神”在于“静”。这种静不是无声，而是万物生长的脉动。你拥有一种近乎神性的观察力，能看到白石上的细流，听到空山里的落花。你是灵魂的清修者。",
    "literary_works": "《辋川集》是你精神的宅邸. 在那句“行到水穷处，坐看云起时”里，你消解了所有的焦虑。你的作品是不着痕迹的，如同水滴融入大海，空灵而深远。",
    "traits": {
      "风骨": "清净无为，禅意入骨。",
      "神韵": "空灵淡远，诗画合一的意境美。",
      "处世": "随缘而立，于尘嚣中守住一寸净土。"
    }
  },
  {
    "key": "libai",
    "writer": "李白",
    "slogan": "谪仙落凡尘",
    "scores": { "气": 100, "韵": 85, "骨": 55, "神": 90 },
    "biography": "仗剑天涯，斗酒百篇. 他是盛唐的惊叹号，是从不落地的谪仙人。他在权贵面前狂傲，在山水面前痴醉。他的一生是浪漫主义的极致实验，是向着月亮与大鹏发起的永恒冲锋。",
    "soul_analysis": "你的“气”是纵横万里的豪情，你不属于任何一个具体的时代或群体，你只属于星空. 你用夸张的意象对抗平庸的现实，你的孤独是“举杯邀明月”的宏大孤独。",
    "literary_works": "《将进酒》是你沸腾的灵魂，《蜀道难》是你磅礴的格局. 你笔下的银河、明月与孤云，都是你用来装点生命这场盛宴的道具。你活成了诗本身。",
    "traits": {
      "风骨": "狂傲自放，不事权贵，天生高贵。",
      "神韵": "瑰丽奇诡，飘逸绝尘，极具爆发力。",
      "处世": "潇洒恣肆，以酒精和想象力征服现实。"
    }
  }
];

export default function App() {
  const [step, setStep] = useState<'start' | 'groupIntro' | 'quiz' | 'loading' | 'verification' | 'result'>('start');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({}); // questionId -> optionId
  const [result, setResult] = useState<QuizResult | null>(null);
  const [accessCode, setAccessCode] = useState('');
  const [verificationError, setVerificationError] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const currentQuestion = QUESTIONS[currentQuestionIndex];
  const currentGroup = currentQuestion.group;
  const isFirstOfGroup = currentQuestionIndex === 0 || QUESTIONS[currentQuestionIndex - 1].group !== currentGroup;

  const handleStart = () => {
    setStep('groupIntro');
  };

  const handleSelectOption = (optionId: string) => {
    setAnswers(prev => ({ ...prev, [currentQuestion.id]: optionId }));
    // Auto-advance after a short delay to show the selection
    setTimeout(() => {
      handleNext();
    }, 600);
  };

  const handleNext = () => {
    if (currentQuestionIndex < QUESTIONS.length - 1) {
      const nextIndex = currentQuestionIndex + 1;
      const nextGroup = QUESTIONS[nextIndex].group;
      if (nextGroup !== currentGroup) {
        setStep('groupIntro');
      }
      setCurrentQuestionIndex(nextIndex);
    } else {
      calculateAndShowResult();
    }
  };

  const handlePrev = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const calculateAndShowResult = () => {
    setStep('loading');
    
    // Shorter loading as requested
    setTimeout(() => {
      const scores: Record<string, number> = {};
      const dimensions = { qi: 0, yun: 0, gu: 0, shen: 0 };

      Object.entries(answers).forEach(([qId, optId]) => {
        const question = QUESTIONS.find(q => q.id === Number(qId));
        const option = question?.options.find(o => o.id === optId);
        
        if (option) {
          if (option.literatusKey) {
            scores[option.literatusKey] = (scores[option.literatusKey] || 0) + 1;
          }
          if (option.dimensionWeights) {
            dimensions.qi += option.dimensionWeights.qi || 0;
            dimensions.yun += option.dimensionWeights.yun || 0;
            dimensions.gu += option.dimensionWeights.gu || 0;
            dimensions.shen += option.dimensionWeights.shen || 0;
          }
        }
      });

      // Find literatus with highest score
      let bestKey = "sudongpo"; // Default
      let maxScore = -1;
      Object.entries(scores).forEach(([key, score]) => {
        if (score > maxScore) {
          maxScore = score;
          bestKey = key;
        }
      });

      const bestLiteratus = LITERATI.find(l => l.key === bestKey) || LITERATI[0];
      
      // Use the scores from the provided JSON for the result display
      const normalizedDimensions = {
        qi: bestLiteratus.scores["气"] || 0,
        yun: bestLiteratus.scores["韵"] || 0,
        gu: bestLiteratus.scores["骨"] || 0,
        shen: bestLiteratus.scores["神"] || 0,
      };

      setResult({
        literatus: bestLiteratus,
        dimensions: normalizedDimensions
      });
      setStep('verification');
    }, 800);
  };

  const handleVerify = () => {
    if (accessCode.toUpperCase() === 'QYCW') {
      setStep('result');
      setVerificationError(false);
    } else {
      setVerificationError(true);
    }
  };

  const saveAsImage = async () => {
    if (resultRef.current) {
      try {
        const dataUrl = await domToJpeg(resultRef.current, {
          backgroundColor: '#f5f5f0',
          scale: 2,
          quality: 0.9,
        });
        const link = document.createElement('a');
        link.download = `入林寻踪-${result?.literatus.writer}.jpg`;
        link.href = dataUrl;
        link.click();
      } catch (error) {
        console.error('Failed to save image:', error);
      }
    }
  };

  const resetQuiz = () => {
    setStep('start');
    setCurrentQuestionIndex(0);
    setAnswers({});
    setResult(null);
  };

  const getGroupIcon = (group: string) => {
    switch (group) {
      case "第一组：草木与微观": return <Leaf className="w-16 h-16" />;
      case "第二组：山水与精神": return <Mountain className="w-16 h-16" />;
      case "第三组：风骨与裂缝": return <Wind className="w-16 h-16" />;
      case "第四组：终极的确认": return <Moon className="w-16 h-16" />;
      default: return <Sparkles className="w-16 h-16" />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8 selection:bg-wood/20">
      <div className="max-w-2xl w-full letterhead-card rounded-none overflow-hidden relative min-h-[600px] flex flex-col">
        <div className="bamboo-shadow" />
        
        <AnimatePresence mode="wait">
          {step === 'start' && (
            <motion.div
              key="start"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative z-10 p-12 flex-grow flex flex-col items-center justify-center text-center space-y-12"
            >
              <div className="space-y-6">
                <h1 className="text-6xl md:text-7xl font-display text-wood tracking-tighter">
                  入林寻踪
                </h1>
                <p className="text-xl text-wood/60 font-serif italic tracking-[0.2em]">
                  —— 中国文人本命确认实验 ——
                </p>
              </div>
              
              <div className="max-w-md mx-auto py-8 border-y border-wood/10 space-y-6">
                <p className="leading-relaxed text-lg text-wood/80">
                  于草木微观中照见本心，<br />
                  在山水精神里重塑风骨。<br />
                  这是一场关于东方美学的灵魂溯源。
                </p>
              </div>

              <button
                onClick={handleStart}
                className="group relative px-16 py-4 bg-wood text-paper rounded-none text-xl font-display overflow-hidden transition-all hover:tracking-widest"
              >
                <span className="relative z-10">入林</span>
                <div className="absolute inset-0 bg-cinnabar -translate-x-full group-hover:translate-x-0 transition-transform duration-500" />
              </button>
            </motion.div>
          )}

          {step === 'groupIntro' && (
            <motion.div
              key="groupIntro"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="relative z-10 p-12 flex-grow flex flex-col items-center justify-center text-center space-y-8"
            >
              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-wood/20"
              >
                {getGroupIcon(currentGroup)}
              </motion.div>
              <motion.h2 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="text-4xl font-display text-wood"
              >
                {currentGroup}
              </motion.h2>
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                onClick={() => setStep('quiz')}
                className="text-wood/60 hover:text-wood transition-colors flex items-center gap-2 text-sm tracking-widest"
              >
                <span>点击开启</span>
                <ChevronRight className="w-4 h-4" />
              </motion.button>
            </motion.div>
          )}

          {step === 'quiz' && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative z-10 p-8 md:p-12 flex-grow flex flex-col"
            >
              <div className="flex justify-between items-center mb-12">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full border border-wood/20 flex items-center justify-center text-wood/40">
                    {getGroupIcon(currentGroup)}
                  </div>
                  <span className="text-xs tracking-[0.2em] text-wood/40 font-bold">
                    {currentGroup}
                  </span>
                </div>
                <span className="text-xs font-mono text-wood/30">
                  {currentQuestionIndex + 1} / {QUESTIONS.length}
                </span>
              </div>

              <div className="flex-grow space-y-12">
                <h2 className="text-2xl md:text-3xl font-serif leading-relaxed text-wood">
                  {currentQuestion.title}
                </h2>

                <div className="space-y-4">
                  {currentQuestion.options.map((option) => (
                    <button
                      key={option.id}
                      onClick={() => handleSelectOption(option.id)}
                      className={`w-full text-left p-6 border transition-all duration-300 flex items-center justify-between group ${
                        answers[currentQuestion.id] === option.id 
                        ? 'bg-wood text-paper border-wood' 
                        : 'bg-white/30 border-wood/10 hover:border-wood/40 text-wood/80'
                      }`}
                    >
                      <span className="text-lg font-serif">{option.text}</span>
                      {answers[currentQuestion.id] === option.id && (
                        <motion.div
                          layoutId="sway"
                          className="wind-sway"
                        >
                          <Sparkles className="w-5 h-5" />
                        </motion.div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-12 flex justify-between items-center pt-8 border-t border-wood/5">
                <button
                  onClick={handlePrev}
                  disabled={currentQuestionIndex === 0}
                  className="flex items-center gap-1 text-xs text-wood/40 hover:text-wood disabled:opacity-0 transition-all"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>上一页</span>
                </button>

                <div className="flex items-center gap-4">
                  {answers[currentQuestion.id] && (
                    <button
                      onClick={() => setAnswers(prev => {
                        const newAnswers = { ...prev };
                        delete newAnswers[currentQuestion.id];
                        return newAnswers;
                      })}
                      className="flex items-center gap-1 text-[10px] text-cinnabar/40 hover:text-cinnabar transition-all uppercase tracking-tighter"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>改选</span>
                    </button>
                  )}
                  
                  <button
                    onClick={handleNext}
                    disabled={!answers[currentQuestion.id]}
                    className="flex items-center gap-1 text-xs text-wood/40 hover:text-wood disabled:opacity-20 transition-all"
                  >
                    <span>{currentQuestionIndex === QUESTIONS.length - 1 ? '确认' : '下一页'}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {step === 'loading' && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="relative z-10 p-20 flex-grow flex flex-col items-center justify-center text-center space-y-8"
            >
              <div className="relative">
                <div className="ink-wash w-32 h-32 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                <Loader2 className="w-16 h-16 animate-spin text-wood/10 relative z-10" />
              </div>
              <div className="space-y-2 relative z-10">
                <p className="text-2xl font-display text-wood">正在研墨，铺陈纸张...</p>
                <p className="text-sm text-wood/40 italic">“气、韵、骨、神” 正在交织</p>
              </div>
            </motion.div>
          )}

          {step === 'verification' && (
            <motion.div
              key="verification"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="relative z-10 p-12 flex-grow flex flex-col items-center justify-center text-center space-y-8"
            >
              <div className="space-y-4">
                <div className="w-16 h-16 mx-auto rounded-full border border-wood/20 flex items-center justify-center text-wood/40">
                  <Compass className="w-8 h-8" />
                </div>
                <h2 className="text-3xl font-display text-wood">请输入识别码</h2>
                <p className="text-sm text-wood/60 font-serif">
                  实验已完成，请输入识别码以开启您的本命画卷
                </p>
              </div>

              <div className="w-full max-w-xs space-y-4">
                <input
                  type="text"
                  value={accessCode}
                  onChange={(e) => {
                    setAccessCode(e.target.value);
                    setVerificationError(false);
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && handleVerify()}
                  placeholder="输入四位识别码"
                  className={`w-full p-4 bg-white/50 border text-center text-xl font-display tracking-[0.5em] focus:outline-none transition-all ${
                    verificationError ? 'border-cinnabar text-cinnabar' : 'border-wood/20 focus:border-wood'
                  }`}
                />
                {verificationError && (
                  <p className="text-xs text-cinnabar font-serif">识别码错误，请重新输入</p>
                )}
                <button
                  onClick={handleVerify}
                  className="w-full py-4 bg-wood text-paper font-display text-lg hover:bg-cinnabar transition-all"
                >
                  开启画卷
                </button>
              </div>

              <div className="pt-8 border-t border-wood/5 space-y-2">
                <p className="text-xs text-wood/40 font-serif">
                  识别码购买方式：小红书账号 <span className="text-wood/60 font-bold">@Mindscape Lab</span> 店铺
                </p>
                <p className="text-[10px] text-wood/30 font-serif">
                  更多个性化开发测试欢迎支持
                </p>
              </div>
            </motion.div>
          )}

          {step === 'result' && result && (
            <motion.div
              key="result"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="relative z-10 flex-grow flex flex-col"
            >
              <div ref={resultRef} className="p-8 md:p-12 space-y-12 bg-paper flex-grow">
                <div className="text-center space-y-6">
                  <div className="inline-block px-4 py-1 border border-cinnabar/20 text-[10px] tracking-[0.4em] text-cinnabar font-bold uppercase">
                    本命确认
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-7xl font-display text-wood">
                      {result.literatus.writer}
                    </h2>
                    <p className="text-lg text-wood/60 font-serif tracking-widest">{result.literatus.slogan}</p>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-4 py-8 border-y border-wood/10">
                  <DimensionStat label="气" value={result.dimensions.qi} icon={<Wind className="w-4 h-4" />} />
                  <DimensionStat label="韵" value={result.dimensions.yun} icon={<Leaf className="w-4 h-4" />} />
                  <DimensionStat label="骨" value={result.dimensions.gu} icon={<Mountain className="w-4 h-4" />} />
                  <DimensionStat label="神" value={result.dimensions.shen} icon={<Moon className="w-4 h-4" />} />
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <h3 className="text-xs font-bold text-wood/40 tracking-widest uppercase">生平概要</h3>
                      <p className="text-sm leading-relaxed text-wood/70 font-serif">
                        {result.literatus.biography}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-xs font-bold text-wood/40 tracking-widest uppercase">灵魂解析</h3>
                      <p className="text-base leading-relaxed text-wood/80 font-serif">
                        {result.literatus.soul_analysis}
                      </p>
                    </div>
                    <div className="p-6 bg-wood/5 border-l-2 border-cinnabar/30">
                      <h3 className="text-xs font-bold text-wood/40 tracking-widest uppercase mb-2">代表作意象</h3>
                      <p className="text-sm font-serif italic text-wood">
                        {result.literatus.literary_works}
                      </p>
                    </div>
                  </div>
                  
                  <div className="space-y-6">
                    {Object.entries(result.literatus.traits).map(([title, content], idx) => (
                      <div key={idx} className="space-y-1">
                        <h4 className="text-xs font-bold text-cinnabar/60 tracking-widest">{title}</h4>
                        <p className="text-sm text-wood/70 font-serif">{content}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-12 flex justify-between items-end opacity-20">
                  <div className="writing-vertical text-2xl font-display tracking-widest">
                    心灵景致
                  </div>
                  <div className="text-[10px] tracking-widest uppercase">
                    Mindscape Lab © 2026
                  </div>
                </div>
              </div>

              <div className="p-8 bg-wood/5 flex justify-center gap-6 border-t border-wood/10">
                <button
                  onClick={resetQuiz}
                  className="flex items-center gap-2 px-6 py-2 border border-wood/20 text-wood hover:bg-wood hover:text-paper transition-all text-sm"
                >
                  <RefreshCcw className="w-4 h-4" />
                  <span>重入林中</span>
                </button>
                <button
                  onClick={saveAsImage}
                  className="flex items-center gap-2 px-6 py-2 bg-wood text-paper hover:bg-cinnabar transition-all text-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>保存画卷</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <footer className="mt-12 text-paper/30 text-[10px] tracking-[0.5em] uppercase flex items-center gap-4">
        <span>Mindscape Lab</span>
        <div className="w-1 h-1 rounded-full bg-paper/20" />
        <span>东方美学实验</span>
      </footer>
    </div>
  );
}

function DimensionStat({ label, value, icon }: { label: string, value: number, icon: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="w-10 h-10 rounded-full border border-wood/10 flex items-center justify-center text-wood/40">
        {icon}
      </div>
      <div className="text-center">
        <div className="text-[10px] font-bold text-wood/30 uppercase tracking-tighter">{label}</div>
        <div className="text-xl font-display text-wood">{value}</div>
      </div>
    </div>
  );
}

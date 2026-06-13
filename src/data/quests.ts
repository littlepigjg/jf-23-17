import type { Quest, QuestLine } from '../types/game';

export const QUEST_LINES: QuestLine[] = [
  {
    id: 'pirate-saga',
    title: '海盗传奇',
    description: '一支凶残的海盗舰队正在星域边境肆虐。追踪他们的踪迹，揭露其幕后主使，最终终结海盗王的统治。',
    icon: '🏴‍☠️',
    questIds: ['q3-defeat-pirates', 'q7-pirate-hideout', 'q8-pirate-king'],
  },
];

export const QUESTS: Quest[] = [
  {
    id: 'q1-first-trade',
    title: '第一桶金',
    description: '完成你的第一笔贸易交易。',
    type: 'trade',
    target: 1,
    reward: { credits: 500 },
    rewardDescription: '+500 金币',
  },
  {
    id: 'q2-deliver-ore',
    title: '熔炉星的订单',
    description: '运送 10 单位精炼矿石到熔炉星。',
    type: 'deliver',
    target: 10,
    targetGoodId: 'ore',
    targetPlanetId: 'forge',
    reward: { credits: 1500 },
    rewardDescription: '+1500 金币',
  },
  {
    id: 'q3-defeat-pirates',
    title: '清剿海盗',
    description: '击败 3 波海盗来证明你的实力。星域边境海盗出没频繁，商队深受其害。',
    type: 'defeat',
    target: 3,
    reward: { credits: 2000, shieldRepair: 30 },
    rewardDescription: '+2000 金币，护盾修复 +30',
    questLineId: 'pirate-saga',
    questLineOrder: 1,
    storyIntro: '星域商会发来急电：边境航线海盗猖獗，多名商人损失惨重。现悬赏招募勇士清剿海盗。',
    storyOutro: '你在交战中从海盗船长身上搜出了一份加密航海图，上面标注着一个可疑坐标……',
  },
  {
    id: 'q4-visit-crystal',
    title: '探索水晶星',
    description: '前往神秘的水晶星进行探索。',
    type: 'visit',
    target: 1,
    targetPlanetId: 'crystal',
    reward: { credits: 800 },
    rewardDescription: '+800 金币',
  },
  {
    id: 'q5-trade-master',
    title: '贸易大师',
    description: '累计完成 20 笔成功交易。',
    type: 'trade',
    target: 20,
    reward: { credits: 5000 },
    rewardDescription: '+5000 金币',
  },
  {
    id: 'q6-deliver-luxury',
    title: '新地球的盛宴',
    description: '运送 5 单位奢侈品到新地球。',
    type: 'deliver',
    target: 5,
    targetGoodId: 'luxury',
    targetPlanetId: 'terra-nova',
    reward: { credits: 3500 },
    rewardDescription: '+3500 金币',
  },
  {
    id: 'q7-pirate-hideout',
    title: '追查海盗老巢',
    description: '根据缴获的航海图，前往水晶星搜集情报，并击败 5 波海盗势力。',
    type: 'defeat',
    target: 5,
    reward: { credits: 4000, shieldRepair: 50, cargoBonus: [{ goodId: 'luxury', quantity: 3 }] },
    rewardDescription: '+4000 金币，护盾修复 +50，获赠奢侈品 x3',
    questLineId: 'pirate-saga',
    questLineOrder: 2,
    prerequisiteQuestIds: ['q3-defeat-pirates'],
    storyIntro: '解密后的航海图显示，海盗们的补给基地隐藏在水晶星附近的小行星带中。前往调查！',
    storyOutro: '在海盗老巢的废墟中，你发现了一封信——署名是臭名昭著的「黑刃」海盗王本人……',
  },
  {
    id: 'q8-pirate-king',
    title: '决战海盗王',
    description: '海盗王「黑刃」向你下了战书。击败 8 波精锐海盗，与海盗王决一死战！',
    type: 'defeat',
    target: 8,
    reward: { credits: 10000, shieldRepair: 100, unlockUpgrade: 'weapon', narrativeText: '海盗王的旗舰在爆炸中化为宇宙尘埃。星域重归和平，你的名字将被永远传颂！' },
    rewardDescription: '+10000 金币，护盾全满，解锁武器升级特权',
    questLineId: 'pirate-saga',
    questLineOrder: 3,
    prerequisiteQuestIds: ['q7-pirate-hideout'],
    storyIntro: '「如果你有胆量，就来星域边境找我。——黑刃」 这将是最终决战。',
    storyOutro: '黑刃海盗团彻底覆灭。你从海盗王的保险箱中找到了传说中的武器设计蓝图！',
  },
];

export const getQuest = (id: string): Quest | undefined => {
  return QUESTS.find((q) => q.id === id);
};

export const getQuestLine = (id: string): QuestLine | undefined => {
  return QUEST_LINES.find((ql) => ql.id === id);
};

export const getQuestsByQuestLine = (questLineId: string): Quest[] => {
  return QUESTS.filter((q) => q.questLineId === questLineId).sort(
    (a, b) => (a.questLineOrder ?? 0) - (b.questLineOrder ?? 0)
  );
};

export const getStandaloneQuests = (): Quest[] => {
  return QUESTS.filter((q) => !q.questLineId);
};

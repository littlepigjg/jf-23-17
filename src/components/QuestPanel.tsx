import { useState, useEffect } from 'react';
import { useGameStore } from '../store/useGameStore';
import { QUESTS, QUEST_LINES, getStandaloneQuests, getQuestsByQuestLine } from '../data/quests';
import type { QuestStatus } from '../types/game';

const NarrativeModal = ({
  text,
  onClose,
  title,
}: {
  text: string;
  onClose: () => void;
  title?: string;
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="panel corner-deco p-6 max-w-lg w-full border-2 border-neon-yellow/40 shadow-neon-yellow/20 shadow-2xl animate-fade-in">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-3xl">📖</span>
          <h3 className="font-orbitron text-xl font-bold text-neon-yellow">
            {title || '剧情更新'}
          </h3>
        </div>
        <p className="text-slate-200 leading-relaxed mb-6 text-sm md:text-base">
          {text}
        </p>
        <div className="flex justify-end">
          <button onClick={onClose} className="btn-gold">
            <span>继续</span>
            <span>→</span>
          </button>
        </div>
      </div>
    </div>
  );
};

const QuestCard = ({ questId }: { questId: string }) => {
  const { quests, claimQuest, getPendingNarrative, clearPendingNarrative } = useGameStore();
  const [showNarrative, setShowNarrative] = useState<string | null>(null);

  const quest = QUESTS.find((q) => q.id === questId);
  const state = quests.find((q) => q.id === questId);

  if (!quest || !state) return null;

  const progress = Math.min(state.progress, quest.target);
  const percent = (progress / quest.target) * 100;
  const isClaimable = state.status === 'completed';
  const isLocked = state.status === 'locked';

  const handleClaim = () => {
    const result = claimQuest(questId);
    if (result.success && result.narrativeText) {
      setShowNarrative(result.narrativeText);
    } else {
      const pending = getPendingNarrative();
      if (pending) {
        setShowNarrative(pending);
        clearPendingNarrative();
      }
    }
  };

  return (
    <>
      <div
        key={quest.id}
        className={`panel corner-deco p-5 flex flex-col gap-4 transition-all duration-300 relative overflow-hidden ${
          isLocked
            ? 'opacity-60 grayscale'
            : isClaimable
            ? 'ring-2 ring-neon-yellow/40 animate-pulse-glow'
            : ''
        }`}
      >
        {isLocked && (
          <div className="absolute inset-0 bg-space-900/50 flex items-center justify-center z-10">
            <div className="flex flex-col items-center gap-2">
              <span className="text-5xl">🔒</span>
              <span className="text-xs text-slate-400 font-orbitron">前置任务未完成</span>
            </div>
          </div>
        )}

        {quest.questLineOrder && (
          <div className="absolute top-2 right-2 chip bg-neon-purple/20 text-neon-purple border-neon-purple/40 font-orbitron text-xs">
            第 {quest.questLineOrder} 章
          </div>
        )}

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="text-2xl flex-shrink-0">
              {getTypeIcon(quest.type)}
            </span>
            <div className="min-w-0">
              <h3 className="font-orbitron text-lg font-bold text-slate-100">
                {quest.title}
              </h3>
              <p className="text-sm text-slate-400 mt-1 leading-relaxed">
                {quest.description}
              </p>
            </div>
          </div>
          <span
            className={`chip flex-shrink-0 ${getStatusConfig(state.status).bg} ${
              getStatusConfig(state.status).text
            } ${getStatusConfig(state.status).border}`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${getStatusConfig(state.status).dot}`}
            />
            {getStatusConfig(state.status).label}
          </span>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-slate-400">任务进度</span>
            <span className={getStatusConfig(state.status).text}>
              {progress} / {quest.target}
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-space-800 overflow-hidden border border-white/5">
            <div
              className={`h-full transition-all duration-500 ${
                state.status === 'claimed'
                  ? 'bg-neon-green'
                  : isClaimable
                  ? 'bg-neon-yellow shadow-neon-yellow'
                  : 'bg-neon-cyan'
              }`}
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>

        <div className="divider-glow" />

        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-slate-400">奖励：</span>
            {quest.reward.credits && (
              <span className="chip text-neon-yellow border-neon-yellow/40 bg-neon-yellow/10">
                💰 {quest.reward.credits.toLocaleString()}
              </span>
            )}
            {quest.reward.shieldRepair && (
              <span className="chip text-neon-cyan border-neon-cyan/40 bg-neon-cyan/10">
                🛡️ +{quest.reward.shieldRepair}
              </span>
            )}
            {quest.reward.cargoBonus &&
              quest.reward.cargoBonus.map((item, i) => (
                <span
                  key={i}
                  className="chip text-neon-green border-neon-green/40 bg-neon-green/10"
                >
                  📦 x{item.quantity}
                </span>
              ))}
            {quest.reward.unlockUpgrade && (
              <span className="chip text-neon-purple border-neon-purple/40 bg-neon-purple/10">
                ⚡ {quest.reward.unlockUpgrade === 'weapon'
                  ? '武器升级'
                  : quest.reward.unlockUpgrade === 'shield'
                  ? '护盾升级'
                  : '货舱升级'}
              </span>
            )}
          </div>

          {isClaimable ? (
            <button onClick={handleClaim} className="btn-gold">
              <span>领取奖励</span>
              <span>🎁</span>
            </button>
          ) : state.status === 'claimed' ? (
            <span className="text-sm text-neon-green font-orbitron font-semibold">
              ✓ 已领取
            </span>
          ) : null}
        </div>
      </div>

      {showNarrative && (
        <NarrativeModal
          text={showNarrative}
          title="任务结算"
          onClose={() => {
            setShowNarrative(null);
            const pending = getPendingNarrative();
            if (pending) {
              setTimeout(() => {
                setShowNarrative(pending);
                clearPendingNarrative();
              }, 300);
            }
          }}
        />
      )}
    </>
  );
};

const getStatusConfig = (status: QuestStatus) => {
  switch (status) {
    case 'locked':
      return {
        label: '未解锁',
        text: 'text-slate-500',
        border: 'border-slate-600/50',
        bg: 'bg-slate-800/50',
        dot: 'bg-slate-600',
      };
    case 'active':
      return {
        label: '进行中',
        text: 'text-neon-cyan',
        border: 'border-neon-cyan/50',
        bg: 'bg-neon-cyan/10',
        dot: 'bg-neon-cyan',
      };
    case 'completed':
      return {
        label: '已完成',
        text: 'text-neon-yellow',
        border: 'border-neon-yellow/50',
        bg: 'bg-neon-yellow/10',
        dot: 'bg-neon-yellow',
      };
    case 'claimed':
      return {
        label: '已领取',
        text: 'text-neon-green',
        border: 'border-neon-green/50',
        bg: 'bg-neon-green/10',
        dot: 'bg-neon-green',
      };
  }
};

const getTypeIcon = (type: string) => {
  switch (type) {
    case 'trade':
      return '💱';
    case 'deliver':
      return '📦';
    case 'defeat':
      return '⚔️';
    case 'visit':
      return '🧭';
    default:
      return '📜';
  }
};

const QuestLineSection = ({ questLineId }: { questLineId: string }) => {
  const { quests } = useGameStore();
  const questLine = QUEST_LINES.find((ql) => ql.id === questLineId);
  const lineQuests = getQuestsByQuestLine(questLineId);

  if (!questLine) return null;

  const lineQuestStates = lineQuests
    .map((q) => quests.find((qs) => qs.id === q.id))
    .filter(Boolean);
  const completedCount = lineQuestStates.filter(
    (qs) => qs && (qs.status === 'completed' || qs.status === 'claimed')
  ).length;

  return (
    <div className="flex flex-col gap-4">
      <div className="panel corner-deco p-5 border-l-4 border-neon-purple bg-gradient-to-r from-neon-purple/10 to-transparent">
        <div className="flex items-center gap-4 mb-2">
          <span className="text-4xl">{questLine.icon}</span>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-1">
              <h3 className="font-orbitron text-xl font-bold text-neon-purple">
                {questLine.title}
              </h3>
              <span className="chip bg-neon-purple/20 text-neon-purple border-neon-purple/40 font-orbitron">
                {completedCount}/{lineQuests.length} 章节
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              {questLine.description}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-3 overflow-x-auto pb-1">
          {lineQuests.map((q, idx) => {
            const qs = quests.find((state) => state.id === q.id);
            const statusColor =
              qs?.status === 'claimed'
                ? 'bg-neon-green'
                : qs?.status === 'completed'
                ? 'bg-neon-yellow'
                : qs?.status === 'active'
                ? 'bg-neon-cyan'
                : 'bg-slate-700';
            return (
              <div key={q.id} className="flex items-center gap-2 flex-shrink-0">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-8 h-8 rounded-full ${statusColor} flex items-center justify-center font-orbitron text-xs font-bold text-white shadow-lg`}
                  >
                    {idx + 1}
                  </div>
                </div>
                {idx < lineQuests.length - 1 && (
                  <div
                    className={`w-12 h-0.5 ${
                      qs?.status === 'claimed' || qs?.status === 'completed'
                        ? 'bg-neon-green'
                        : 'bg-slate-700'
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {lineQuests.map((q) => (
          <QuestCard key={q.id} questId={q.id} />
        ))}
      </div>
    </div>
  );
};

const QuestPanel = () => {
  const { quests, getPendingNarrative, clearPendingNarrative } = useGameStore();
  const [showNarrative, setShowNarrative] = useState<string | null>(null);

  const standaloneQuests = getStandaloneQuests();

  useEffect(() => {
    const pending = getPendingNarrative();
    if (pending) {
      setShowNarrative(pending);
      clearPendingNarrative();
    }
  }, [getPendingNarrative, clearPendingNarrative]);

  useEffect(() => {
    const checkNarrative = setInterval(() => {
      const pending = getPendingNarrative();
      if (pending && !showNarrative) {
        setShowNarrative(pending);
        clearPendingNarrative();
      }
    }, 500);
    return () => clearInterval(checkNarrative);
  }, [showNarrative, getPendingNarrative, clearPendingNarrative]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="title-section">📜 任务日志</h2>
        <span className="chip text-neon-cyan border-neon-cyan/40 font-orbitron">
          {quests.filter((q) => q.status === 'claimed').length}/{QUESTS.length} 已完成
        </span>
      </div>

      {QUEST_LINES.length > 0 && (
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-gradient-to-r from-neon-purple/50 to-transparent" />
            <h3 className="font-orbitron text-sm font-bold text-neon-purple tracking-widest uppercase">
              ✦ 剧情任务线 ✦
            </h3>
            <div className="h-px flex-1 bg-gradient-to-l from-neon-purple/50 to-transparent" />
          </div>

          {QUEST_LINES.map((ql) => (
            <QuestLineSection key={ql.id} questLineId={ql.id} />
          ))}
        </div>
      )}

      {standaloneQuests.length > 0 && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3 mt-2">
            <div className="h-px flex-1 bg-gradient-to-r from-neon-cyan/50 to-transparent" />
            <h3 className="font-orbitron text-sm font-bold text-neon-cyan tracking-widest uppercase">
              ◆ 独立任务 ◆
            </h3>
            <div className="h-px flex-1 bg-gradient-to-l from-neon-cyan/50 to-transparent" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {standaloneQuests.map((q) => (
              <QuestCard key={q.id} questId={q.id} />
            ))}
          </div>
        </div>
      )}

      {showNarrative && (
        <NarrativeModal
          text={showNarrative}
          title="新的线索"
          onClose={() => setShowNarrative(null)}
        />
      )}
    </div>
  );
};

export default QuestPanel;

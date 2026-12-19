import React, { useState } from 'react';
import { NPCS } from '../../data/npcs';
import { MEMORY_CATEGORY_LABELS } from '../../services/npcMemoryManager';
import { RELATIONSHIP_LABEL_TEXT } from '../../services/romanceManager';
import type { GameState } from '../../types/game';
import { HouseCrestSvg, NpcPortrait } from '../visuals/NpcPortrait';

interface RelationshipsTabProps {
  state: GameState;
  onStartConversation: (npcId: string) => void;
}

export const RelationshipsTab: React.FC<RelationshipsTabProps> = ({
  state,
  onStartConversation,
}) => {
  const metEntries = Object.values(state.relationships).filter((r) => r.met);
  const [selectedNpcId, setSelectedNpcId] = useState<string>(
    metEntries[0]?.npcId || 'harry_potter'
  );

  const selectedRel = state.relationships[selectedNpcId];
  const selectedNpc = NPCS[selectedNpcId];
  const memories = state.npcMemories[selectedNpcId] || [];

  const metricRows = selectedRel
    ? [
        { label: 'Thiện cảm (Affection)', value: selectedRel.metrics.affection, min: -100, max: 100 },
        { label: 'Lòng tin (Trust)', value: selectedRel.metrics.trust, min: -100, max: 100 },
        { label: 'Sự tôn trọng (Respect)', value: selectedRel.metrics.respect, min: -100, max: 100 },
        { label: 'Sự thân thiết (Intimacy)', value: selectedRel.metrics.intimacy, min: 0, max: 100 },
        { label: 'Cạnh tranh (Rivalry)', value: selectedRel.metrics.rivalry, min: 0, max: 100 },
        { label: 'Thù địch (Hostility)', value: selectedRel.metrics.hostility, min: 0, max: 100 },
        { label: 'Ngưỡng mộ (Admiration)', value: selectedRel.metrics.admiration, min: 0, max: 100 },
        { label: 'Sức hấp dẫn (Attraction)', value: selectedRel.metrics.attraction, min: 0, max: 100 },
      ]
    : [];

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Met NPCs List */}
      <div className="space-y-3 lg:col-span-5">
        <div className="rounded-xl border border-[#C59B27]/20 bg-[#141210] p-4">
          <h2 className="font-display text-lg font-semibold text-[#F5ECD8]">
            Nhân vật đã gặp ({metEntries.length})
          </h2>
          <p className="mt-1 text-xs text-[#A99E8D]">
            Mỗi NPC sở hữu các chỉ số độc lập và ký ức riêng theo hành động của bạn.
          </p>

          {metEntries.length === 0 ? (
            <p className="mt-4 text-sm text-[#A99E8D]">
              Bạn chưa tiếp xúc với ai trong câu chuyện. Hãy tiếp tục hành trình để gặp gỡ các nhân vật tại Hẻm Xéo và Hogwarts Express.
            </p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {metEntries.map((rel) => {
                const npc = NPCS[rel.npcId];
                if (!npc) return null;
                const active = selectedNpcId === rel.npcId;
                return (
                  <button
                    key={rel.npcId}
                    type="button"
                    onClick={() => setSelectedNpcId(rel.npcId)}
                    className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors ${
                      active
                        ? 'border-[#C59B27] bg-[#C59B27]/12'
                        : 'border-[#C59B27]/15 bg-[#1B1814] hover:border-[#C59B27]/40'
                    }`}
                  >
                    <NpcPortrait npcId={npc.id} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold text-[#F5ECD8]">
                          {npc.name}
                        </span>
                        <HouseCrestSvg house={npc.house} className="h-5 w-5 shrink-0" />
                      </div>
                      <div className="mt-0.5 text-xs text-[#A99E8D]">
                        {RELATIONSHIP_LABEL_TEXT[rel.label]} · Thiện cảm{' '}
                        <span className="font-mono-tabular text-[#E0BA53]">
                          {rel.metrics.affection}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Selected NPC Detail */}
      <div className="space-y-6 lg:col-span-7">
        {selectedNpc && selectedRel ? (
          <div className="rounded-xl border border-[#C59B27]/20 bg-[#141210] p-6">
            <div className="flex flex-col justify-between gap-4 border-b border-[#C59B27]/15 pb-5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <NpcPortrait npcId={selectedNpc.id} size="md" />
                <div>
                  <h3 className="font-display text-xl font-bold text-[#F5ECD8]">
                    {selectedNpc.name}
                  </h3>
                  <p className="text-xs text-[#C59B27]">{selectedNpc.title}</p>
                  <p className="mt-1 text-xs text-[#A99E8D]">
                    Quan hệ hiện tại: {RELATIONSHIP_LABEL_TEXT[selectedRel.label]}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onStartConversation(selectedNpc.id)}
                className="min-h-[44px] shrink-0 rounded-lg border border-[#C59B27]/45 bg-[#C59B27]/15 px-4 py-2 text-xs font-medium text-[#E0BA53] hover:bg-[#C59B27]/25"
              >
                Trò chuyện ngay
              </button>
            </div>

            <p className="mt-4 text-sm text-[#C9BDA9]">{selectedNpc.personality}</p>

            {/* 8 Independent Metrics */}
            <div className="mt-6">
              <h4 className="font-display text-sm font-semibold text-[#E0BA53]">
                Chỉ số Quan hệ Độc lập
              </h4>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {metricRows.map((m) => {
                  const pct = Math.round(((m.value - m.min) / (m.max - m.min)) * 100);
                  return (
                    <div key={m.label} className="rounded-lg border border-[#C59B27]/12 bg-[#1B1814] p-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#C9BDA9]">{m.label}</span>
                        <span className="font-mono-tabular font-semibold text-[#F5ECD8]">
                          {m.value}
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#0B0A09]">
                        <div
                          className="h-full rounded-full bg-[#C59B27]"
                          style={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Long-term NPC Memories */}
            <div className="mt-6">
              <h4 className="font-display text-sm font-semibold text-[#E0BA53]">
                Ký ức của {selectedNpc.name} về bạn ({memories.length})
              </h4>
              {memories.length === 0 ? (
                <p className="mt-2 text-xs text-[#A99E8D]">
                  Chưa có kỷ niệm nổi bật nào được khắc sâu giữa hai người.
                </p>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {memories.slice(0, 8).map((mem) => (
                    <div
                      key={mem.id}
                      className="rounded-lg border border-[#C59B27]/12 bg-[#1B1814] px-3.5 py-2.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-[#A99E8D]">
                        <span>{MEMORY_CATEGORY_LABELS[mem.category]}</span>
                        <span>{mem.dateLabel}</span>
                      </div>
                      <p className="mt-1 text-sm text-[#EAE0D0]">{mem.summary}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-[#C59B27]/20 bg-[#141210] p-6 text-sm text-[#A99E8D]">
            Chọn một nhân vật bên trái để xem chi tiết quan hệ và ký ức.
          </div>
        )}
      </div>
    </div>
  );
};

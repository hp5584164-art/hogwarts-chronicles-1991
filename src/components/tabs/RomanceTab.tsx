import React, { useState } from 'react';
import { Calendar, Heart, Mail, Sparkles } from 'lucide-react';
import { NPCS } from '../../data/npcs';
import {
  getRomanceDateActivities,
  ROMANCE_STAGE_LABELS,
} from '../../services/romanceManager';
import type { GameState } from '../../types/game';
import { NpcPortrait } from '../visuals/NpcPortrait';

interface RomanceTabProps {
  state: GameState;
  onStartDate: (npcId: string, activityId: string) => void;
  onToggleInterest: (npcId: string) => void;
}

export const RomanceTab: React.FC<RomanceTabProps> = ({
  state,
  onStartDate,
  onToggleInterest,
}) => {
  const eligibleEntries = Object.values(state.romance).filter(
    (r) => r.eligible && state.relationships[r.npcId]?.met
  );
  const [selectedNpcId, setSelectedNpcId] = useState<string>(
    eligibleEntries[0]?.npcId || ''
  );

  const selectedEntry = selectedNpcId ? state.romance[selectedNpcId] : undefined;
  const selectedNpc = selectedNpcId ? NPCS[selectedNpcId] : undefined;
  const selectedRel = selectedNpcId ? state.relationships[selectedNpcId] : undefined;
  const dateActivities = getRomanceDateActivities();
  const endedEntries = Object.values(state.romance).filter((r) => r.stage === 'broken_up');

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#C59B27]/20 bg-[#141210] p-5">
        <h2 className="font-display text-lg font-semibold text-[#F5ECD8]">
          Tình cảm & Rung động học đường (1991)
        </h2>
        <p className="mt-1 text-xs text-[#A99E8D]">
          Tình cảm phát triển tự nhiên qua thời gian, hành động và sự đồng thuận. Hệ thống chỉ hiển thị những dấu hiệu tinh tế bạn có thể quan sát được—không tự ý tiết lộ suy nghĩ bí mật của đối phương.
        </p>
      </div>

      {eligibleEntries.length === 0 ? (
        <div className="rounded-xl border border-[#C59B27]/20 bg-[#141210] p-6 text-sm text-[#A99E8D]">
          Bạn chưa gặp gỡ bạn đồng lứa nào phù hợp trong năm học 1991. Hãy trò chuyện với các học sinh tại Hogwarts Express hoặc trong trường trước.
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Peer List */}
          <div className="space-y-2.5 lg:col-span-5">
            {eligibleEntries.map((entry) => {
              const npc = NPCS[entry.npcId];
              if (!npc) return null;
              const active = selectedNpcId === entry.npcId;
              return (
                <button
                  key={entry.npcId}
                  type="button"
                  onClick={() => setSelectedNpcId(entry.npcId)}
                  className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                    active
                      ? 'border-[#C59B27] bg-[#C59B27]/12'
                      : 'border-[#C59B27]/15 bg-[#141210] hover:border-[#C59B27]/40'
                  }`}
                >
                  <NpcPortrait npcId={npc.id} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-[#F5ECD8]">
                        {npc.name}
                      </span>
                      {entry.playerInterested && (
                        <Heart className="h-4 w-4 shrink-0 text-[#D9534F]" />
                      )}
                    </div>
                    <div className="mt-0.5 text-xs text-[#C9BDA9]">
                      Giai đoạn: {ROMANCE_STAGE_LABELS[entry.stage]}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Detail Panel */}
          <div className="lg:col-span-7">
            {selectedEntry && selectedNpc && selectedRel ? (
              <div className="space-y-5 rounded-xl border border-[#C59B27]/20 bg-[#141210] p-6">
                <div className="flex flex-col justify-between gap-4 border-b border-[#C59B27]/15 pb-4 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-4">
                    <NpcPortrait npcId={selectedNpc.id} size="md" />
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#F5ECD8]">
                        {selectedNpc.name}
                      </h3>
                      <p className="text-xs text-[#C59B27]">
                        Trạng thái: {ROMANCE_STAGE_LABELS[selectedEntry.stage]}
                      </p>
                      <p className="mt-0.5 text-xs text-[#A99E8D]">
                        Thiện cảm {selectedRel.metrics.affection} · Tin cậy {selectedRel.metrics.trust} · Thân thiết {selectedRel.metrics.intimacy}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleInterest(selectedNpc.id)}
                    className={`min-h-[44px] shrink-0 rounded-lg border px-4 py-2 text-xs font-medium transition-colors ${
                      selectedEntry.playerInterested
                        ? 'border-[#D9534F]/60 bg-[#7A202E]/40 text-[#FCA5A5]'
                        : 'border-[#C59B27]/40 bg-[#1B1814] text-[#E0BA53] hover:bg-[#C59B27]/15'
                    }`}
                  >
                    {selectedEntry.playerInterested ? 'Đang để ý đặc biệt' : 'Đánh dấu có cảm tình'}
                  </button>
                </div>

                {/* Observable Cues */}
                <div>
                  <h4 className="font-display text-sm font-semibold text-[#E0BA53]">
                    Những dấu hiệu quan sát được
                  </h4>
                  {selectedEntry.npcSubtleSigns.length === 0 ? (
                    <p className="mt-2 text-xs text-[#A99E8D]">
                      Hiện chưa có cử chỉ đặc biệt rõ rệt nào vượt quá tình bạn thông thường.
                    </p>
                  ) : (
                    <ul className="mt-2 space-y-1.5 text-sm text-[#EAE0D0]">
                      {selectedEntry.npcSubtleSigns.map((sign, i) => (
                        <li key={i} className="rounded-lg border border-[#C59B27]/12 bg-[#1B1814] px-3.5 py-2">
                          {sign}
                        </li>
                      ))}
                    </ul>
                  )}
                  {selectedEntry.misunderstanding && (
                    <p className="mt-2 rounded-lg border border-[#B91C1C]/40 bg-[#450A0A]/30 px-3.5 py-2 text-xs text-[#FCA5A5]">
                      Khúc mắc / Ghen tuông: {selectedEntry.misunderstanding}
                    </p>
                  )}
                </div>

                {/* Date Activities */}
                <div>
                  <h4 className="flex items-center gap-2 font-display text-sm font-semibold text-[#E0BA53]">
                    <Calendar className="h-4 w-4" />
                    Hoạt động hẹn gặp & Gắn kết
                  </h4>
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    {dateActivities.map((act) => (
                      <button
                        key={act.id}
                        type="button"
                        onClick={() => onStartDate(selectedNpc.id, act.id)}
                        className="flex min-h-[44px] flex-col justify-between rounded-lg border border-[#C59B27]/20 bg-[#1B1814] p-3 text-left transition-colors hover:border-[#C59B27]"
                      >
                        <div className="text-sm font-medium text-[#F5ECD8]">{act.label}</div>
                        <div className="mt-1 text-xs text-[#A99E8D]">
                          Yêu cầu thiện cảm ≥ {act.minAffection}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Letters & Past Dates */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <h4 className="flex items-center gap-2 font-display text-sm font-semibold text-[#E0BA53]">
                      <Mail className="h-4 w-4" />
                      Thư từ ({selectedEntry.letters.length})
                    </h4>
                    {selectedEntry.letters.length === 0 ? (
                      <p className="mt-2 text-xs text-[#A99E8D]">Chưa có thư từ trao đổi.</p>
                    ) : (
                      <div className="mt-2 space-y-2">
                        {selectedEntry.letters.map((l) => (
                          <div key={l.id} className="rounded-lg border border-[#C59B27]/15 bg-[#1B1814] p-3">
                            <div className="text-xs font-semibold text-[#E0BA53]">{l.title}</div>
                            <p className="mt-1 text-xs text-[#EAE0D0]">{l.content}</p>
                            <div className="mt-1 text-[11px] text-[#A99E8D]">{l.dateLabel}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <h4 className="flex items-center gap-2 font-display text-sm font-semibold text-[#E0BA53]">
                      <Sparkles className="h-4 w-4" />
                      Kỷ niệm hẹn hò ({selectedEntry.dates.length})
                    </h4>
                    {selectedEntry.dates.length === 0 ? (
                      <p className="mt-2 text-xs text-[#A99E8D]">Chưa có buổi hẹn riêng nào.</p>
                    ) : (
                      <div className="mt-2 space-y-2">
                        {selectedEntry.dates.map((d) => (
                          <div key={d.id} className="rounded-lg border border-[#C59B27]/15 bg-[#1B1814] p-3">
                            <div className="text-xs font-semibold text-[#F5ECD8]">{d.activity}</div>
                            <p className="mt-1 text-xs text-[#C9BDA9]">{d.summary}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {endedEntries.length > 0 && (
        <div className="rounded-xl border border-[#C59B27]/15 bg-[#141210] p-5">
          <h3 className="font-display text-sm font-semibold text-[#A99E8D]">
            Mối quan hệ đã khép lại ({endedEntries.length})
          </h3>
          <div className="mt-2 space-y-1 text-xs text-[#A99E8D]">
            {endedEntries.map((e) => (
              <div key={e.npcId}>
                {NPCS[e.npcId]?.name} — {e.endedReason || 'Đã chia tay'}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

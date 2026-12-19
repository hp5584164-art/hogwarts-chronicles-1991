import React from 'react';
import { CheckCircle2, Circle, Lock } from 'lucide-react';
import type { GameState, QuestType } from '../../types/game';

interface QuestsTabProps {
  state: GameState;
}

const QUEST_TYPE_LABELS: Record<QuestType, string> = {
  main: 'Chính tuyến',
  side: 'Nhiệm vụ phụ',
  academic: 'Học tập',
  personal: 'Cá nhân',
  friendship: 'Tình bạn',
  romance: 'Tình cảm',
  exploration: 'Khám phá',
  secret: 'Bí mật',
};

export const QuestsTab: React.FC<QuestsTabProps> = ({ state }) => {
  const statusOrder = { active: 0, completed: 1, locked: 2, failed: 3 };
  const sorted = [...state.quests].sort(
    (a, b) => statusOrder[a.status] - statusOrder[b.status]
  );

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#C59B27]/20 bg-[#141210] p-5">
        <h2 className="font-display text-lg font-semibold text-[#F5ECD8]">
          Nhiệm vụ & Hệ quả
        </h2>
        <p className="mt-1 text-xs text-[#A99E8D]">
          Một số lựa chọn sẽ tạo ra hệ quả ngay lập tức, số khác âm thầm ảnh hưởng tới các ngày học sau.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {sorted.map((q) => {
          const isLocked = q.status === 'locked';
          const statusText =
            q.status === 'active'
              ? 'Đang tiến hành'
              : q.status === 'completed'
                ? 'Đã hoàn thành'
                : q.status === 'failed'
                  ? 'Thất bại'
                  : 'Chưa mở khóa';

          return (
            <div
              key={q.id}
              className={`rounded-xl border p-5 ${
                q.status === 'completed'
                  ? 'border-[#184A3B]/70 bg-[#111A16]'
                  : isLocked
                    ? 'border-[#C59B27]/10 bg-[#110F0D] opacity-70'
                    : 'border-[#C59B27]/25 bg-[#141210]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs text-[#C59B27]">
                    {QUEST_TYPE_LABELS[q.type]} · {statusText}
                  </div>
                  <h3 className="mt-1 font-display text-base font-semibold text-[#F5ECD8]">
                    {q.title}
                  </h3>
                </div>
                {isLocked && <Lock className="h-4 w-4 shrink-0 text-[#A99E8D]" />}
              </div>

              <p className="mt-2 text-sm text-[#C9BDA9]">{q.description}</p>

              <div className="mt-4 space-y-2 border-t border-[#C59B27]/12 pt-3">
                {q.objectives.map((obj) => (
                  <div key={obj.id} className="flex items-start gap-2.5 text-xs">
                    {obj.done ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#68B684]" />
                    ) : (
                      <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#7D7366]" />
                    )}
                    <span className={obj.done ? 'text-[#A99E8D] line-through' : 'text-[#EAE0D0]'}>
                      {obj.text}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 space-y-1 border-t border-[#C59B27]/12 pt-3 text-xs text-[#A99E8D]">
                <div>Phần thưởng: {q.rewardText}</div>
                <div>Hệ quả: {q.consequenceText}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

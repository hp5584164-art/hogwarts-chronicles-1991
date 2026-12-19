import React, { useState } from 'react';
import { BookMarked } from 'lucide-react';
import { LOCATIONS } from '../../data/locations';
import type { DiaryEntry, GameState } from '../../types/game';

interface DiaryTabProps {
  state: GameState;
}

const CAT_LABELS: Record<DiaryEntry['category'] | 'all', string> = {
  all: 'Tất cả',
  story: 'Cốt truyện',
  choice: 'Lựa chọn',
  relationship: 'Quan hệ',
  romance: 'Tình cảm',
  academic: 'Học tập',
  item: 'Vật phẩm',
  secret: 'Bí mật',
};

export const DiaryTab: React.FC<DiaryTabProps> = ({ state }) => {
  const [filter, setFilter] = useState<DiaryEntry['category'] | 'all'>('all');

  const entries = state.diary.filter(
    (entry) => filter === 'all' || entry.category === filter
  );

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#C59B27]/20 bg-[#141210] p-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#F5ECD8]">
              Nhật ký Cá nhân (Bất biến)
            </h2>
            <p className="mt-1 text-xs text-[#A99E8D]">
              Mọi sự kiện, lựa chọn, kỷ niệm tình cảm và bí mật đã trải qua được lưu giữ nguyên vẹn theo dòng thời gian.
            </p>
          </div>
          <BookMarked className="h-5 w-5 text-[#C59B27]" />
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {(['all', 'story', 'choice', 'relationship', 'romance', 'academic', 'item', 'secret'] as const).map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  filter === cat
                    ? 'bg-[#C59B27] text-[#0B0A09]'
                    : 'bg-[#1B1814] text-[#C9BDA9] hover:text-[#F5ECD8]'
                }`}
              >
                {CAT_LABELS[cat]}
              </button>
            )
          )}
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="rounded-xl border border-[#C59B27]/20 bg-[#141210] p-6 text-sm text-[#A99E8D]">
          Chưa có ghi chép nào trong danh mục này.
        </div>
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="rounded-xl border border-[#C59B27]/18 bg-[#141210] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#A99E8D]">
                <span>
                  {CAT_LABELS[entry.category]} · {LOCATIONS[entry.locationId]?.name || entry.locationId}
                </span>
                <span className="font-mono-tabular">{entry.dateLabel}</span>
              </div>
              <h3 className="mt-1.5 font-display text-sm font-semibold text-[#F5ECD8]">
                {entry.title}
              </h3>
              <p className="mt-1 text-sm text-[#C9BDA9]">{entry.detail}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { Book, FlaskConical, Gift, KeyRound, ScrollText, Shield, Sparkles, Wand2 } from 'lucide-react';
import { NPCS } from '../../data/npcs';
import type { GameState, InventoryItem, ItemCategory } from '../../types/game';

interface InventoryTabProps {
  state: GameState;
  onUseItem: (itemId: string) => void;
  onGiftItem: (itemId: string, npcId: string) => void;
}

const CATEGORY_LABELS: Record<ItemCategory | 'all', string> = {
  all: 'Tất cả',
  wand: 'Đũa phép',
  textbook: 'Sách giáo khoa',
  uniform: 'Đồng phục',
  robe: 'Áo choàng',
  study_tool: 'Dụng cụ học tập',
  personal: 'Đồ cá nhân',
  gift: 'Quà tặng',
  letter: 'Thư từ',
  quest: 'Nhiệm vụ',
  ingredient: 'Nguyên liệu',
  secret: 'Bí mật',
};

function renderItemIcon(iconType: string) {
  switch (iconType) {
    case 'wand':
      return <Wand2 className="h-5 w-5 text-[#E0BA53]" />;
    case 'book':
      return <Book className="h-5 w-5 text-[#E0BA53]" />;
    case 'cauldron':
      return <FlaskConical className="h-5 w-5 text-[#E0BA53]" />;
    case 'gift':
      return <Gift className="h-5 w-5 text-[#E0BA53]" />;
    case 'letter':
    case 'secret':
      return <ScrollText className="h-5 w-5 text-[#E0BA53]" />;
    case 'robe':
      return <Shield className="h-5 w-5 text-[#E0BA53]" />;
    case 'keepsake':
      return <KeyRound className="h-5 w-5 text-[#E0BA53]" />;
    default:
      return <Sparkles className="h-5 w-5 text-[#E0BA53]" />;
  }
}

export const InventoryTab: React.FC<InventoryTabProps> = ({
  state,
  onUseItem,
  onGiftItem,
}) => {
  const [filter, setFilter] = useState<ItemCategory | 'all'>('all');
  const [giftingItem, setGiftingItem] = useState<InventoryItem | null>(null);

  const metNpcs = Object.values(state.relationships).filter((r) => r.met);
  const filtered = state.inventory.filter(
    (item) => filter === 'all' || item.category === filter
  );

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#C59B27]/20 bg-[#141210] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#F5ECD8]">
              Túi đồ của {state.player?.fullName}
            </h2>
            <p className="mt-1 text-xs text-[#A99E8D]">
              Mọi vật phẩm gắn chặt với hồ sơ nhân vật và đồng bộ xuyên suốt các chương.
            </p>
          </div>
          <span className="font-mono-tabular text-xs text-[#C59B27]">
            {state.inventory.length} loại vật phẩm
          </span>
        </div>

        {/* Interactive Filter Tabs */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {(['all', 'wand', 'textbook', 'study_tool', 'gift', 'letter', 'secret', 'personal'] as const).map(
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
                {CATEGORY_LABELS[cat]}
              </button>
            )
          )}
        </div>
      </div>

      {/* Gift Target Modal */}
      {giftingItem && (
        <div className="rounded-xl border border-[#C59B27]/45 bg-[#1B1814] p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-[#E0BA53]">
              Tặng "{giftingItem.name}" cho ai?
            </h3>
            <button
              type="button"
              onClick={() => setGiftingItem(null)}
              className="text-xs text-[#A99E8D] hover:text-[#F5ECD8]"
            >
              Đóng
            </button>
          </div>
          {metNpcs.length === 0 ? (
            <p className="mt-3 text-xs text-[#A99E8D]">Bạn chưa quen biết nhân vật nào để tặng quà.</p>
          ) : (
            <div className="mt-3 flex flex-wrap gap-2">
              {metNpcs.map((r) => {
                const npc = NPCS[r.npcId];
                if (!npc) return null;
                return (
                  <button
                    key={npc.id}
                    type="button"
                    onClick={() => {
                      onGiftItem(giftingItem.id, npc.id);
                      setGiftingItem(null);
                    }}
                    className="min-h-[40px] rounded-lg border border-[#C59B27]/30 bg-[#141210] px-3.5 py-2 text-xs text-[#EAE0D0] hover:border-[#C59B27]"
                  >
                    {npc.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Inventory Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between rounded-xl border border-[#C59B27]/20 bg-[#141210] p-5"
          >
            <div>
              <div className="flex items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#C59B27]/25 bg-[#1B1814]">
                  {renderItemIcon(item.iconType)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate text-sm font-semibold text-[#F5ECD8]">
                      {item.name}
                    </h3>
                    <span className="font-mono-tabular shrink-0 text-xs text-[#E0BA53]">
                      x{item.quantity}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#A99E8D]">
                    {CATEGORY_LABELS[item.category]} · Nguồn: {item.source}
                  </p>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#C9BDA9]">
                {item.description}
              </p>
            </div>

            <div className="mt-4 flex flex-wrap gap-2 border-t border-[#C59B27]/12 pt-3">
              {item.usable && (
                <button
                  type="button"
                  onClick={() => onUseItem(item.id)}
                  className="min-h-[40px] rounded-lg border border-[#C59B27]/35 bg-[#1B1814] px-3.5 py-1.5 text-xs font-medium text-[#E0BA53] hover:bg-[#C59B27]/15"
                >
                  Kiểm tra / Sử dụng
                </button>
              )}
              {(item.category === 'gift' || item.category === 'ingredient') && (
                <button
                  type="button"
                  onClick={() => setGiftingItem(item)}
                  className="min-h-[40px] rounded-lg border border-[#C59B27]/35 bg-[#1B1814] px-3.5 py-1.5 text-xs font-medium text-[#EAE0D0] hover:border-[#C59B27]"
                >
                  Tặng NPC
                </button>
              )}
              {item.equipped && (
                <span className="inline-flex items-center text-xs text-[#94B49F]">
                  Đang mang theo
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

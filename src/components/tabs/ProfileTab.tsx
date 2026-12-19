import React, { useState } from 'react';
import { AlertTriangle, RotateCcw, Sparkles } from 'lucide-react';
import { HOUSE_INFO } from '../../data/sortingQuiz';
import type { GameState } from '../../types/game';
import { HouseCrestSvg } from '../visuals/NpcPortrait';

interface ProfileTabProps {
  state: GameState;
  onResetToCreateNew: () => void;
}

export const ProfileTab: React.FC<ProfileTabProps> = ({ state, onResetToCreateNew }) => {
  const [confirmNew, setConfirmNew] = useState(false);
  const p = state.player;
  if (!p) return null;

  const houseInfo = state.house ? HOUSE_INFO[state.house] : null;
  const bloodLabel =
    p.bloodStatus === 'pureblood'
      ? 'Thuần chủng (Pure-blood)'
      : p.bloodStatus === 'halfblood'
        ? 'Lai (Half-blood)'
        : 'Gốc Muggle (Muggle-born)';

  const tempLabel =
    p.temperament === 'introvert'
      ? 'Hướng nội'
      : p.temperament === 'extrovert'
        ? 'Hướng ngoại'
        : 'Trung dung';

  const FieldRow = ({ label, value }: { label: string; value?: string | number }) => (
    <div className="border-b border-[#C59B27]/10 py-2.5 last:border-b-0">
      <div className="text-xs text-[#A99E8D]">{label}</div>
      <div className="mt-0.5 text-sm text-[#EAE0D0]">{value || 'Chưa ghi chú'}</div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header Identity Block */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#C59B27]/25 bg-[#141210] p-6 md:flex-row md:items-center">
        <div className="flex items-center gap-4">
          <HouseCrestSvg house={state.house || 'none'} className="h-16 w-16 shrink-0" />
          <div>
            <h2 className="font-display text-2xl font-bold text-[#F5ECD8]">{p.fullName}</h2>
            <p className="mt-1 text-sm text-[#C9BDA9]">
              {p.gender} ({p.pronouns}) · {p.age} tuổi · {bloodLabel}
            </p>
            <p className="mt-0.5 text-xs text-[#C59B27]">
              {houseInfo ? `Nhà ${houseInfo.name} · ${houseInfo.colors}` : 'Chưa tham dự Lễ Phân Loại'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setConfirmNew(true)}
          className="inline-flex min-h-[44px] shrink-0 items-center gap-2 self-start rounded-lg border border-[#991B1B]/50 bg-[#450A0A]/30 px-4 py-2 text-xs font-medium text-[#FCA5A5] transition-colors hover:bg-[#450A0A]/60 md:self-auto"
        >
          <RotateCcw className="h-4 w-4" />
          Tạo nhân vật khác
        </button>
      </div>

      {confirmNew && (
        <div className="rounded-xl border border-[#B91C1C]/50 bg-[#2A0E10] p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#FCA5A5]" />
            <div className="flex-1">
              <h3 className="font-display text-base font-semibold text-[#FECACA]">
                Xác nhận tạo nhân vật mới
              </h3>
              <p className="mt-1 text-sm text-[#FCA5A5]">
                Hồ sơ hiện tại vẫn còn trong các ô lưu nếu bạn đã lưu trước đó, nhưng phiên chơi hiện tại sẽ quay về màn hình tạo nhân vật trống. Bạn chắc chắn muốn tiếp tục?
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={onResetToCreateNew}
                  className="min-h-[44px] rounded-lg bg-[#B91C1C] px-4 py-2 text-sm font-medium text-white hover:bg-[#DC2626]"
                >
                  Xác nhận tạo mới
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmNew(false)}
                  className="min-h-[44px] rounded-lg border border-[#C59B27]/30 px-4 py-2 text-sm text-[#EAE0D0] hover:bg-[#1B1814]"
                >
                  Hủy bỏ
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Wand & Sorting Hat Record */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-[#C59B27]/20 bg-[#141210] p-5">
          <h3 className="font-display text-base font-semibold text-[#E0BA53]">
            Đũa phép & Phép thuật
          </h3>
          <div className="mt-3 space-y-1">
            {p.wand ? (
              <div className="mb-3 rounded-lg border border-[#C59B27]/25 bg-[#1B1814] p-3.5 text-sm text-[#F5ECD8]">
                <div className="flex items-center gap-2 font-semibold text-[#E0BA53]">
                  <Sparkles className="h-4 w-4" />
                  {p.wand.wood} · {p.wand.core}
                </div>
                <p className="mt-1 text-xs text-[#C9BDA9]">{p.wand.description}</p>
              </div>
            ) : (
              <FieldRow label="Đũa phép" value="Chưa ghé tiệm Ollivanders ở Hẻm Xéo" />
            )}
            <FieldRow label="Năng khiếu ban đầu" value={p.initialAptitude} />
            <FieldRow label="Lĩnh vực yêu thích" value={p.favoriteMagicFields} />
            <FieldRow label="Khả năng đặc biệt" value={p.specialAbility} />
            <FieldRow label="Điểm yếu phép thuật" value={p.magicWeakness} />
          </div>
        </div>

        <div className="rounded-xl border border-[#C59B27]/20 bg-[#141210] p-5">
          <h3 className="font-display text-base font-semibold text-[#E0BA53]">
            Ngoại hình & Diện mạo
          </h3>
          <div className="mt-3">
            <FieldRow label="Ngày sinh" value={p.birthDate} />
            <FieldRow label="Chiều cao" value={p.height} />
            <FieldRow label="Màu tóc / Màu mắt" value={`${p.hairColor || '—'} / ${p.eyeColor || '—'}`} />
            <FieldRow label="Ngoại hình" value={p.appearance} />
            <FieldRow label="Đặc điểm nhận dạng" value={p.distinguishingMarks} />
          </div>
        </div>
      </div>

      {/* Personality, Family, Past */}
      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-xl border border-[#C59B27]/20 bg-[#141210] p-5">
          <h3 className="font-display text-base font-semibold text-[#E0BA53]">Tính cách</h3>
          <div className="mt-3">
            <FieldRow label="Xu hướng" value={tempLabel} />
            <FieldRow label="Điểm mạnh / Ưu điểm" value={`${p.strengths || '—'} · ${p.virtues || '—'}`} />
            <FieldRow label="Điểm yếu / Khuyết điểm" value={`${p.weaknesses || '—'} · ${p.flaws || '—'}`} />
            <FieldRow label="Nỗi sợ" value={p.fears} />
            <FieldRow label="Tham vọng & Giá trị sống" value={`${p.ambitions || '—'} · ${p.coreValues || '—'}`} />
          </div>
        </div>

        <div className="rounded-xl border border-[#C59B27]/20 bg-[#141210] p-5">
          <h3 className="font-display text-base font-semibold text-[#E0BA53]">Gia đình</h3>
          <div className="mt-3">
            <FieldRow label="Huyết thống" value={bloodLabel} />
            <FieldRow label="Hoàn cảnh gia đình" value={p.familyBackground} />
            <FieldRow label="Quan hệ với cha mẹ" value={p.parentRelationship} />
            <FieldRow label="Anh chị em" value={p.siblings} />
            <FieldRow label="Truyền thống gia đình" value={p.familyTradition} />
          </div>
        </div>

        <div className="rounded-xl border border-[#C59B27]/20 bg-[#141210] p-5">
          <h3 className="font-display text-base font-semibold text-[#E0BA53]">Quá khứ & Bí mật</h3>
          <div className="mt-3">
            <FieldRow label="Tuổi thơ" value={p.childhood} />
            <FieldRow label="Trải nghiệm quan trọng" value={p.keyExperiences} />
            <FieldRow label="Sự kiện định hình" value={p.formativeEvents} />
            <FieldRow label="Bí mật cá nhân" value={p.personalSecret} />
            <FieldRow label="Điều muốn che giấu" value={p.hiddenTruth} />
          </div>
        </div>
      </div>

      {state.sortingMonologue && (
        <div className="rounded-xl border border-[#C59B27]/25 bg-[#141210] p-5">
          <h3 className="font-display text-base font-semibold text-[#E0BA53]">
            Ký ức Chiếc Mũ Phân Loại
          </h3>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#C9BDA9]">
            {state.sortingMonologue}
          </p>
        </div>
      )}
    </div>
  );
};

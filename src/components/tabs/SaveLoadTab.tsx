import React, { useRef, useState } from 'react';
import { Download, FolderOpen, Save, Trash2, Upload } from 'lucide-react';
import { HOUSE_INFO } from '../../data/sortingQuiz';
import { exportSaveAsJson, SAVE_SLOT_IDS } from '../../services/storageManager';
import type { GameState, SaveSlotRecord } from '../../types/game';

interface SaveLoadTabProps {
  state: GameState;
  savedSlots: Record<string, SaveSlotRecord>;
  onSaveToSlot: (slotId: string) => void;
  onLoadFromSlot: (slotId: string) => void;
  onDeleteSlot: (slotId: string) => void;
  onImportJson: (jsonText: string) => void;
}

export const SaveLoadTab: React.FC<SaveLoadTabProps> = ({
  state,
  savedSlots,
  onSaveToSlot,
  onLoadFromSlot,
  onDeleteSlot,
  onImportJson,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importError, setImportError] = useState('');

  const handleExport = () => {
    const content = exportSaveAsJson(state);
    const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hogwarts-1991-${state.player?.fullName || 'save'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError('');
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportJson(reader.result);
      } else {
        setImportError('Không đọc được nội dung tệp.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#C59B27]/20 bg-[#141210] p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#F5ECD8]">
            Quản lý Lưu trữ & Khôi phục Tiến trình
          </h2>
          <p className="mt-1 text-xs text-[#A99E8D]">
            Mỗi lần lưu ghi lại toàn bộ hồ sơ, Nhà, vị trí, thời gian, quan hệ, ký ức NPC, túi đồ, nhiệm vụ và lịch sử lựa chọn.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#C59B27]/35 bg-[#1B1814] px-4 py-2 text-xs font-medium text-[#E0BA53] hover:bg-[#C59B27]/15"
          >
            <Download className="h-4 w-4" />
            Xuất bản sao lưu JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#C59B27]/35 bg-[#1B1814] px-4 py-2 text-xs font-medium text-[#EAE0D0] hover:border-[#C59B27]"
          >
            <Upload className="h-4 w-4" />
            Khôi phục từ tệp
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      </div>

      {importError && (
        <div className="rounded-lg border border-[#991B1B]/60 bg-[#450A0A]/40 px-4 py-3 text-sm text-[#FCA5A5]">
          {importError}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {SAVE_SLOT_IDS.map((slotId) => {
          const record = savedSlots[slotId];
          const label =
            slotId === 'autosave'
              ? 'Ô Tự động lưu (Autosave)'
              : `Ô Lưu Thủ công ${slotId.replace('slot_', '')}`;

          return (
            <div
              key={slotId}
              className="flex flex-col justify-between rounded-xl border border-[#C59B27]/20 bg-[#141210] p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-semibold text-[#E0BA53]">
                    {label}
                  </h3>
                  {record && (
                    <span className="font-mono-tabular text-xs text-[#A99E8D]">
                      {new Date(record.meta.savedAt).toLocaleString('vi-VN')}
                    </span>
                  )}
                </div>

                {record ? (
                  <div className="mt-3 space-y-1 text-sm text-[#EAE0D0]">
                    <div className="font-semibold">{record.meta.playerName}</div>
                    <div className="text-xs text-[#C9BDA9]">
                      {record.meta.house
                        ? `Nhà ${HOUSE_INFO[record.meta.house].name}`
                        : 'Chưa Phân Loại'}{' '}
                      · Chương {record.meta.chapter} · {record.meta.locationName}
                    </div>
                    <div className="text-xs text-[#A99E8D]">{record.meta.dateLabel}</div>
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-[#7D7366]">Ô lưu hiện đang trống.</p>
                )}
              </div>

              <div className="mt-5 flex flex-wrap gap-2 border-t border-[#C59B27]/12 pt-3">
                {slotId !== 'autosave' && (
                  <button
                    type="button"
                    onClick={() => onSaveToSlot(slotId)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#C59B27] px-3.5 py-1.5 text-xs font-semibold text-[#0B0A09] hover:bg-[#E0BA53]"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Lưu vào ô này
                  </button>
                )}
                {record && (
                  <>
                    <button
                      type="button"
                      onClick={() => onLoadFromSlot(slotId)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#C59B27]/40 bg-[#1B1814] px-3.5 py-1.5 text-xs font-medium text-[#F5ECD8] hover:bg-[#C59B27]/15"
                    >
                      <FolderOpen className="h-3.5 w-3.5" />
                      Tải lại Game
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSlot(slotId)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#991B1B]/40 px-3 py-1.5 text-xs text-[#FCA5A5] hover:bg-[#450A0A]/40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Xóa
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

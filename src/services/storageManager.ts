import { LOCATIONS } from '../data/locations';
import type { GameState, SaveSlotMetadata, SaveSlotRecord } from '../types/game';
import { formatDateLabel } from './npcMemoryManager';

const SLOTS_STORAGE_KEY = 'hogwarts_1991_save_slots_v1';
const USER_API_KEY_STORAGE_KEY = 'hogwarts_1991_user_gemini_key_local';

export const SAVE_SLOT_IDS = ['autosave', 'slot_1', 'slot_2', 'slot_3'] as const;

function readAllSlots(): Record<string, SaveSlotRecord> {
  try {
    const raw = localStorage.getItem(SLOTS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, SaveSlotRecord>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeAllSlots(slots: Record<string, SaveSlotRecord>): boolean {
  try {
    localStorage.setItem(SLOTS_STORAGE_KEY, JSON.stringify(slots));
    return true;
  } catch {
    return false;
  }
}

export function buildSaveMetadata(slotId: string, state: GameState): SaveSlotMetadata {
  const locName = LOCATIONS[state.currentLocation]?.name || state.currentLocation || 'Chưa xác định';
  const label =
    slotId === 'autosave'
      ? 'Tự động lưu (Autosave)'
      : `Ô lưu ${slotId.replace('slot_', '')}`;

  return {
    slotId,
    label,
    savedAt: new Date().toISOString(),
    playerName: state.player?.fullName || 'Chưa đặt tên',
    house: state.house,
    chapter: state.currentChapter,
    locationName: locName,
    dateLabel: formatDateLabel(state.gameDate),
  };
}

export function saveGameToSlot(
  slotId: string,
  state: GameState
): { ok: boolean; message: string; slots: Record<string, SaveSlotRecord> } {
  if (!state.player) {
    return { ok: false, message: 'Chưa có hồ sơ nhân vật để lưu.', slots: readAllSlots() };
  }
  const slots = readAllSlots();
  const record: SaveSlotRecord = {
    meta: buildSaveMetadata(slotId, state),
    state,
  };
  slots[slotId] = record;
  const saved = writeAllSlots(slots);
  return {
    ok: saved,
    message: saved
      ? `Đã lưu tiến trình vào ${record.meta.label}.`
      : 'Không thể ghi dữ liệu vào bộ nhớ trình duyệt (LocalStorage đầy hoặc bị chặn).',
    slots,
  };
}

export function loadGameFromSlot(slotId: string): { ok: boolean; state?: GameState; message: string } {
  const slots = readAllSlots();
  const record = slots[slotId];
  if (!record || !record.state || !record.state.player) {
    return { ok: false, message: 'Ô lưu trống hoặc dữ liệu không hợp lệ.' };
  }
  return { ok: true, state: record.state, message: `Đã tải lại ${record.meta.label}.` };
}

export function deleteSaveSlot(slotId: string): Record<string, SaveSlotRecord> {
  const slots = readAllSlots();
  delete slots[slotId];
  writeAllSlots(slots);
  return slots;
}

export function listSaveSlots(): Record<string, SaveSlotRecord> {
  return readAllSlots();
}

export function exportSaveAsJson(state: GameState): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      game: 'Biên Niên Sử Hogwarts 1991',
      version: 1,
      state,
    },
    null,
    2
  );
}

export function parseImportedSave(jsonText: string): { ok: boolean; state?: GameState; message: string } {
  try {
    const parsed = JSON.parse(jsonText) as { state?: GameState };
    const candidate = parsed?.state ?? (parsed as unknown as GameState);
    if (!candidate || typeof candidate !== 'object' || !candidate.player || !candidate.player.fullName) {
      return { ok: false, message: 'Tệp sao lưu không chứa hồ sơ nhân vật Hogwarts 1991 hợp lệ.' };
    }
    return { ok: true, state: candidate, message: 'Khôi phục dữ liệu từ bản sao lưu thành công.' };
  } catch {
    return { ok: false, message: 'Định dạng JSON sao lưu bị lỗi.' };
  }
}

// Local API key helpers (never logged or sent to NPC prompts)
export function getSavedUserApiKey(): string {
  try {
    return localStorage.getItem(USER_API_KEY_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function saveUserApiKey(key: string): boolean {
  try {
    localStorage.setItem(USER_API_KEY_STORAGE_KEY, key.trim());
    return true;
  } catch {
    return false;
  }
}

export function clearUserApiKey(): void {
  try {
    localStorage.removeItem(USER_API_KEY_STORAGE_KEY);
  } catch {
    // ignore
  }
}

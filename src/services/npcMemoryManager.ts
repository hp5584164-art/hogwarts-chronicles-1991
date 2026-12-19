import type { GameDate, MemoryCategory, NPCMemoryItem } from '../types/game';

export function formatDateLabel(date: GameDate): string {
  const timeLabels: Record<GameDate['timeOfDay'], string> = {
    morning: 'Sáng',
    noon: 'Trưa',
    afternoon: 'Chiều',
    evening: 'Tối',
    night: 'Đêm',
  };
  return `${date.weekday}, ${date.day}/${date.month}/${date.year} · ${timeLabels[date.timeOfDay]}`;
}

export function addNpcMemory(
  memoriesMap: Record<string, NPCMemoryItem[]>,
  npcId: string,
  category: MemoryCategory,
  summary: string,
  gameDate: GameDate,
  locationId: string,
  emotionalWeight = 0,
  tags: string[] = []
): Record<string, NPCMemoryItem[]> {
  const existing = memoriesMap[npcId] || [];
  // Avoid duplicate identical memory on same day
  const duplicate = existing.some(
    (m) => m.gameDay === gameDate.dayCount && m.summary.trim() === summary.trim()
  );
  if (duplicate) return memoriesMap;

  const newItem: NPCMemoryItem = {
    id: `mem_${npcId}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    npcId,
    category,
    summary,
    gameDay: gameDate.dayCount,
    dateLabel: formatDateLabel(gameDate),
    locationId,
    emotionalWeight: Math.max(-10, Math.min(10, emotionalWeight)),
    tags,
  };

  // Keep up to 40 memories per NPC, pruning lowest-weight short_term entries first
  const updated = [newItem, ...existing];
  if (updated.length > 40) {
    updated.sort((a, b) => {
      const aScore = (a.category === 'important_event' || a.category === 'emotional' ? 15 : 0) + Math.abs(a.emotionalWeight) + a.gameDay * 0.1;
      const bScore = (b.category === 'important_event' || b.category === 'emotional' ? 15 : 0) + Math.abs(b.emotionalWeight) + b.gameDay * 0.1;
      return bScore - aScore;
    });
    updated.length = 40;
  }

  return {
    ...memoriesMap,
    [npcId]: updated,
  };
}

export function retrieveContextualMemories(
  memoriesMap: Record<string, NPCMemoryItem[]>,
  npcId: string,
  locationId: string,
  queryText = '',
  limit = 5
): NPCMemoryItem[] {
  const list = memoriesMap[npcId] || [];
  if (list.length === 0) return [];

  const tokens = queryText
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length >= 3);

  const scored = list.map((mem) => {
    let score = 0;
    if (mem.locationId === locationId) score += 3;
    if (mem.category === 'important_event' || mem.category === 'relationship') score += 4;
    if (mem.category === 'emotional') score += 3;
    score += Math.abs(mem.emotionalWeight) * 0.5;
    score += mem.gameDay * 0.05;

    const lowerSummary = mem.summary.toLowerCase();
    for (const token of tokens) {
      if (lowerSummary.includes(token)) score += 3;
    }
    return { mem, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.mem);
}

export const MEMORY_CATEGORY_LABELS: Record<MemoryCategory, string> = {
  short_term: 'Ngắn hạn',
  long_term: 'Dài hạn',
  emotional: 'Cảm xúc',
  relationship: 'Quan hệ',
  important_event: 'Sự kiện trọng đại',
};

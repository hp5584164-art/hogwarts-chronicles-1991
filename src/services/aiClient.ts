import { LOCATIONS } from '../data/locations';
import { getNpcsAtLocation, NPCS } from '../data/npcs';
import type { GameState, MemoryCategory, NpcMood, RelationshipMetrics, SceneChoice } from '../types/game';
import { addNpcMemory, formatDateLabel, retrieveContextualMemories } from './npcMemoryManager';
import { updateRelationshipMetrics } from './romanceManager';
import { getSavedUserApiKey } from './storageManager';
import { processOfflineFreeAction, validateStateConsistency } from './storyEngine';

export const FALLBACK_NOTICE_VI =
  'Ma thuật AI hiện không phản hồi. Câu chuyện sẽ tiếp tục bằng chế độ dự phòng.';

interface AiNarrateResult {
  narrative: string;
  speaker: string;
  mood: NpcMood;
  actionSucceeded: boolean;
  relationshipDeltas?: Array<{ npcId: string } & Partial<RelationshipMetrics>>;
  newMemory?: {
    npcId: string;
    category: MemoryCategory;
    summary: string;
    emotionalWeight?: number;
  };
  housePointDelta?: number;
  discoveredSecret?: string;
  suggestedChoices: Array<{ text: string; intent: string }>;
}

export async function testGeminiConnection(): Promise<{
  ok: boolean;
  message: string;
  source?: string;
}> {
  const userKey = getSavedUserApiKey();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 11000);

  try {
    const res = await fetch('/api/ai/test', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(userKey ? { 'x-user-gemini-key': userKey } : {}),
      },
      signal: controller.signal,
    });
    const data = (await res.json()) as { ok?: boolean; message?: string; source?: string };
    return {
      ok: Boolean(data.ok),
      message: data.message || 'Không thể xác minh kết nối.',
      source: data.source,
    };
  } catch {
    return {
      ok: false,
      message: 'Mất kết nối hoặc hết thời gian chờ khi kiểm tra Gemini AI.',
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function runAiInteraction(
  prevState: GameState,
  playerInput: string,
  isFreeAction: boolean
): Promise<{ state: GameState; usedFallback: boolean; notice?: string }> {
  if (!prevState.player) {
    return { state: prevState, usedFallback: true };
  }

  // If AI storytelling is disabled by player, run Story Engine directly
  if (!prevState.settings.aiEnabled) {
    const next = processOfflineFreeAction(prevState, playerInput);
    return { state: next, usedFallback: false };
  }

  const presentNpcs = getNpcsAtLocation(
    prevState.currentLocation,
    prevState.gameDate.timeOfDay,
    prevState.currentChapter,
    prevState.house
  );

  const activeNpc =
    (prevState.activeNpcId && NPCS[prevState.activeNpcId]) || presentNpcs[0] || null;

  // Retrieve only relevant contextual memories to save tokens
  const relevantMemories = activeNpc
    ? retrieveContextualMemories(
        prevState.npcMemories,
        activeNpc.id,
        prevState.currentLocation,
        playerInput,
        5
      ).map((m) => ({
        category: m.category,
        date: m.dateLabel,
        summary: m.summary,
      }))
    : [];

  const contextPayload = {
    player: {
      fullName: prevState.player.fullName,
      gender: prevState.player.gender,
      pronouns: prevState.player.pronouns,
      bloodStatus: prevState.player.bloodStatus,
      temperament: prevState.player.temperament,
      strengths: prevState.player.strengths,
      flaws: prevState.player.flaws,
      fears: prevState.player.fears,
      coreValues: prevState.player.coreValues,
      house: prevState.house,
      wand: prevState.player.wand?.description || 'Chưa có',
    },
    chapter: prevState.currentChapter,
    date: formatDateLabel(prevState.gameDate),
    location: {
      id: prevState.currentLocation,
      name: LOCATIONS[prevState.currentLocation]?.name || prevState.currentLocation,
      description: LOCATIONS[prevState.currentLocation]?.description || '',
    },
    activeNpc: activeNpc
      ? {
          id: activeNpc.id,
          name: activeNpc.name,
          title: activeNpc.title,
          personality: activeNpc.personality,
          canonBoundary: activeNpc.canonBoundary,
          romanceEligible: activeNpc.romanceEligible,
          relationship: prevState.relationships[activeNpc.id]?.metrics,
          romanceStage: prevState.romance[activeNpc.id]?.stage,
          relevantMemories,
        }
      : null,
    presentNpcIds: presentNpcs.map((n) => ({ id: n.id, name: n.name })),
    recentDialogue: prevState.dialogueLog.slice(-3).map((d) => ({
      speaker: d.speaker,
      text: d.text.slice(0, 260),
    })),
  };

  const userKey = getSavedUserApiKey();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 16000);

  try {
    const response = await fetch('/api/ai/narrate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(userKey ? { 'x-user-gemini-key': userKey } : {}),
      },
      body: JSON.stringify({
        context: contextPayload,
        playerInput,
        isFreeAction,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`HTTP_${response.status}`);
    }

    const json = (await response.json()) as {
      fallback?: boolean;
      code?: string;
      data?: AiNarrateResult;
    };

    if (json.fallback || !json.data || !json.data.narrative) {
      // Only show fallback notice if AI was actually expected (i.e. not NO_API_KEY unless user toggled AI test)
      const fallbackState = processOfflineFreeAction(prevState, playerInput);
      const showNotice = json.code !== 'NO_API_KEY';
      return {
        state: {
          ...fallbackState,
          settings: {
            ...fallbackState.settings,
            connectionStatus: json.code === 'NO_API_KEY' ? 'untested' : 'fallback',
            lastConnectionMessage: showNotice
              ? FALLBACK_NOTICE_VI
              : 'Đang chạy Story Engine ngoại tuyến (không cần API key).',
          },
        },
        usedFallback: true,
        notice: showNotice ? FALLBACK_NOTICE_VI : undefined,
      };
    }

    // Apply structured AI deltas safely through Game State validators
    const aiData = json.data;
    let nextState: GameState = {
      ...prevState,
      currentChoices: [],
    };

    if (Array.isArray(aiData.relationshipDeltas)) {
      for (const delta of aiData.relationshipDeltas) {
        if (!delta.npcId || !NPCS[delta.npcId]) continue;
        // Clamp AI deltas strictly [-12..12]
        const safeClamp = (v: unknown) =>
          typeof v === 'number' && Number.isFinite(v) ? Math.max(-12, Math.min(12, Math.round(v))) : 0;

        nextState = updateRelationshipMetrics(nextState, delta.npcId, {
          affection: safeClamp(delta.affection),
          trust: safeClamp(delta.trust),
          respect: safeClamp(delta.respect),
          intimacy: safeClamp(delta.intimacy),
          rivalry: safeClamp(delta.rivalry),
          hostility: safeClamp(delta.hostility),
          admiration: safeClamp(delta.admiration),
          attraction: safeClamp(delta.attraction),
        });
      }
    }

    if (aiData.newMemory && aiData.newMemory.npcId && NPCS[aiData.newMemory.npcId] && aiData.newMemory.summary) {
      nextState.npcMemories = addNpcMemory(
        nextState.npcMemories,
        aiData.newMemory.npcId,
        aiData.newMemory.category || 'short_term',
        aiData.newMemory.summary,
        nextState.gameDate,
        nextState.currentLocation,
        aiData.newMemory.emotionalWeight ?? 0
      );
    }

    if (
      typeof aiData.housePointDelta === 'number' &&
      aiData.housePointDelta !== 0 &&
      nextState.house &&
      presentNpcs.some((n) => n.role === 'professor')
    ) {
      const clampedPts = Math.max(-15, Math.min(15, Math.round(aiData.housePointDelta)));
      nextState.housePoints = {
        ...nextState.housePoints,
        [nextState.house]: Math.max(0, nextState.housePoints[nextState.house] + clampedPts),
      };
    }

    if (aiData.discoveredSecret && aiData.discoveredSecret.trim().length > 4) {
      nextState.diary = [
        {
          id: `diary_aisecret_${Date.now()}`,
          day: nextState.gameDate.dayCount,
          dateLabel: formatDateLabel(nextState.gameDate),
          category: 'secret',
          title: 'Khám phá chi tiết mới',
          detail: aiData.discoveredSecret.trim(),
          locationId: nextState.currentLocation,
        },
        ...nextState.diary,
      ];
    }

    const stamp = Date.now();
    const freshChoices: SceneChoice[] = (aiData.suggestedChoices || [])
      .filter((c) => c && typeof c.text === 'string' && c.text.trim().length > 0)
      .slice(0, 4)
      .map((c, idx) => ({
        id: `ai_choice_${stamp}_${idx}`,
        text: c.text.trim(),
        intent: c.intent || `ai_followup_${idx}`,
      }));

    nextState.dialogueLog = [
      ...nextState.dialogueLog,
      {
        id: `turn_${stamp}`,
        speaker: aiData.speaker || activeNpc?.name || 'Người dẫn chuyện',
        speakerNpcId: activeNpc?.id,
        mood: aiData.mood || 'neutral',
        text: aiData.narrative,
        timestamp: new Date().toISOString(),
        sourceMode: 'ai_gemini',
        playerActionText: playerInput,
      },
    ];

    nextState.currentChoices =
      freshChoices.length > 0
        ? freshChoices
        : [
            {
              id: `ai_fallback_cont_${stamp}`,
              text: 'Tiếp tục quan sát xung quanh hoặc trò chuyện thêm.',
              intent: 'free_explore',
            },
          ];

    nextState.settings = {
      ...nextState.settings,
      connectionStatus: 'connected',
      lastConnectionMessage: 'Gemini AI đang phản hồi ổn định.',
    };

    return {
      state: validateStateConsistency(nextState),
      usedFallback: false,
    };
  } catch {
    const fallbackState = processOfflineFreeAction(prevState, playerInput);
    return {
      state: {
        ...fallbackState,
        settings: {
          ...fallbackState.settings,
          connectionStatus: 'fallback',
          lastConnectionMessage: FALLBACK_NOTICE_VI,
        },
      },
      usedFallback: true,
      notice: FALLBACK_NOTICE_VI,
    };
  } finally {
    clearTimeout(timer);
  }
}

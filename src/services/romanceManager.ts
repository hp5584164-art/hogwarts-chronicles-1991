import { NPCS } from '../data/npcs';
import type {
  GameState,
  NpcRelationship,
  RelationshipLabel,
  RelationshipMetrics,
  RomanceEntry,
  RomanceStage,
} from '../types/game';
import { addNpcMemory, formatDateLabel } from './npcMemoryManager';

export const ROMANCE_STAGE_LABELS: Record<RomanceStage, string> = {
  stranger: 'Người xa lạ',
  acquaintance: 'Người quen',
  fond: 'Có thiện cảm',
  friend: 'Bạn bè',
  close_friend: 'Bạn thân',
  crush: 'Bắt đầu rung động',
  unrequited: 'Tình cảm đơn phương',
  courting: 'Tìm hiểu nhau',
  dating: 'Hẹn hò',
  deep_love: 'Yêu sâu đậm',
  strained: 'Rạn nứt',
  broken_up: 'Chia tay',
  reconciled: 'Hàn gắn',
};

export const RELATIONSHIP_LABEL_TEXT: Record<RelationshipLabel, string> = {
  stranger: 'Người xa lạ',
  acquaintance: 'Người quen',
  friend: 'Bạn bè',
  close_friend: 'Bạn thân',
  rival: 'Đối thủ',
  competitor: 'Cạnh tranh',
  hostile: 'Thù địch',
  admiring: 'Ngưỡng mộ',
  trusted: 'Tin tưởng',
  distrusted: 'Không tin tưởng',
  romantic: 'Tình cảm lãng mạn',
};

export function clampMetric(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(val)));
}

export function deriveRelationshipLabel(
  rel: NpcRelationship,
  romance?: RomanceEntry
): RelationshipLabel {
  if (!rel.met) return 'stranger';
  const m = rel.metrics;

  if (
    romance &&
    romance.eligible &&
    ['courting', 'dating', 'deep_love', 'reconciled', 'crush'].includes(romance.stage)
  ) {
    return 'romantic';
  }
  if (m.hostility >= 50 || m.affection <= -40) return 'hostile';
  if (m.rivalry >= 45 && m.respect >= 15) return 'rival';
  if (m.rivalry >= 30) return 'competitor';
  if (m.trust <= -25) return 'distrusted';
  if (m.admiration >= 50 && m.affection < 30) return 'admiring';
  if (m.trust >= 55 && m.affection < 30) return 'trusted';
  if (m.affection >= 55 && m.trust >= 45 && m.intimacy >= 45) return 'close_friend';
  if (m.affection >= 25 && m.trust >= 15) return 'friend';
  return 'acquaintance';
}

export function updateRelationshipMetrics(
  state: GameState,
  npcId: string,
  deltas: Partial<RelationshipMetrics>,
  markMet = true
): GameState {
  const current = state.relationships[npcId];
  if (!current) return state;

  const updatedMetrics: RelationshipMetrics = {
    affection: clampMetric(current.metrics.affection + (deltas.affection ?? 0), -100, 100),
    trust: clampMetric(current.metrics.trust + (deltas.trust ?? 0), -100, 100),
    respect: clampMetric(current.metrics.respect + (deltas.respect ?? 0), -100, 100),
    intimacy: clampMetric(current.metrics.intimacy + (deltas.intimacy ?? 0), 0, 100),
    rivalry: clampMetric(current.metrics.rivalry + (deltas.rivalry ?? 0), 0, 100),
    hostility: clampMetric(current.metrics.hostility + (deltas.hostility ?? 0), 0, 100),
    admiration: clampMetric(current.metrics.admiration + (deltas.admiration ?? 0), 0, 100),
    attraction: clampMetric(current.metrics.attraction + (deltas.attraction ?? 0), 0, 100),
  };

  const updatedRel: NpcRelationship = {
    ...current,
    met: markMet ? true : current.met,
    metrics: updatedMetrics,
    lastInteractionDay: state.gameDate.dayCount,
    interactionCount: current.interactionCount + 1,
  };

  const nextRomance = evaluateRomanceProgression(state.romance[npcId], updatedRel, state);
  updatedRel.label = deriveRelationshipLabel(updatedRel, nextRomance);

  return {
    ...state,
    relationships: {
      ...state.relationships,
      [npcId]: updatedRel,
    },
    romance: nextRomance
      ? {
          ...state.romance,
          [npcId]: nextRomance,
        }
      : state.romance,
  };
}

/**
 * Evaluates slow, earned romance progression.
 * Never auto-promotes purely from interaction count.
 * Enforces eligibility (age-peer students only, never adults/professors/under-11 Ginny in 1991).
 */
export function evaluateRomanceProgression(
  entry: RomanceEntry | undefined,
  rel: NpcRelationship,
  _state: GameState
): RomanceEntry | undefined {
  if (!entry) return undefined;
  const npc = NPCS[rel.npcId];
  if (!npc || !npc.romanceEligible || !entry.eligible) {
    return { ...entry, eligible: false, stage: 'stranger' };
  }
  if (!rel.met) return entry;
  if (entry.stage === 'broken_up') return entry;

  const m = rel.metrics;
  let stage: RomanceStage = entry.stage;

  // Check if strain/rift occurs
  if (
    ['dating', 'courting', 'deep_love', 'reconciled'].includes(stage) &&
    (m.trust < 15 || m.hostility >= 35 || entry.jealousyLevel >= 65)
  ) {
    stage = 'strained';
  } else if (stage === 'strained' && m.trust >= 40 && m.affection >= 45 && entry.jealousyLevel < 30) {
    stage = 'reconciled';
  } else if (stage === 'acquaintance' || stage === 'stranger') {
    if (m.affection >= 15) stage = 'fond';
    else stage = 'acquaintance';
  } else if (stage === 'fond') {
    if (m.affection >= 30 && m.trust >= 20) stage = 'friend';
  } else if (stage === 'friend') {
    if (m.affection >= 45 && m.trust >= 35 && m.intimacy >= 30) stage = 'close_friend';
    if (entry.playerInterested && m.attraction >= 35 && m.affection >= 40 && m.trust >= 30) {
      stage = 'crush';
    }
  } else if (stage === 'close_friend') {
    if ((entry.playerInterested || m.attraction >= 40) && m.affection >= 52 && m.trust >= 42) {
      stage = 'crush';
    }
  } else if (stage === 'crush') {
    if (entry.playerInterested && m.attraction < 25 && m.affection < 45 && entry.dates.length > 0) {
      stage = 'unrequited';
    } else if (m.attraction >= 55 && m.affection >= 62 && m.trust >= 50 && entry.dates.length >= 1) {
      stage = 'courting';
    }
  } else if (stage === 'courting') {
    if (m.attraction >= 70 && m.affection >= 75 && m.trust >= 65 && entry.dates.length >= 2) {
      stage = 'dating';
    }
  } else if (stage === 'dating') {
    if (m.attraction >= 85 && m.affection >= 88 && m.trust >= 80 && m.intimacy >= 75 && entry.dates.length >= 4) {
      stage = 'deep_love';
    }
  }

  // Generate subtle observable cue (never omniscient mind-reading)
  const signs = [...entry.npcSubtleSigns];
  if (m.attraction >= 30 && signs.length === 0) {
    signs.push(`${npc.name} thỉnh thoảng nhìn sang phía bạn rồi vội quay đi khi ánh mắt chạm nhau.`);
  }
  if (m.attraction >= 50 && signs.length === 1) {
    signs.push(`${npc.name} có vẻ chú ý đặc biệt tới những chuyện nhỏ bạn từng nhắc qua.`);
  }
  if (entry.jealousyLevel >= 40 && !signs.some((s) => s.includes('trầm hẳn'))) {
    signs.push(`${npc.name} bỗng trầm hẳn xuống khi nghe nhắc tới người bạn khác gần gũi với bạn.`);
  }

  return {
    ...entry,
    stage,
    npcSubtleSigns: signs.slice(-4),
  };
}

export function getRomanceDateActivities(locationCompatible = true): {
  id: string;
  label: string;
  locationId: string;
  description: string;
  minAffection: number;
}[] {
  if (!locationCompatible) return [];
  return [
    {
      id: 'date_black_lake',
      label: 'Đi dạo quanh Hồ Đen',
      locationId: 'black_lake',
      description: 'Tản bộ dọc bờ hồ lặng gió lúc chiều tà và trò chuyện riêng tư.',
      minAffection: 25,
    },
    {
      id: 'date_library_study',
      label: 'Cùng học trong Thư viện',
      locationId: 'library',
      description: 'Ngồi chung bàn dưới ánh đèn dầu xanh, trao đổi ghi chú và ánh nhìn kín đáo.',
      minAffection: 15,
    },
    {
      id: 'date_great_hall_meal',
      label: 'Ngồi cạnh nhau trong Đại Sảnh Đường',
      locationId: 'great_hall',
      description: 'Chia sẻ bữa tối dưới bầu trời sao phù phép giữa tiếng trò chuyện rì rầm.',
      minAffection: 20,
    },
    {
      id: 'date_spell_practice',
      label: 'Cùng luyện phép thuật',
      locationId: 'classrooms',
      description: 'Thực hành bùa chú cơ bản cùng nhau trong phòng học trống cuối giờ.',
      minAffection: 20,
    },
    {
      id: 'date_courtyard_walk',
      label: 'Dạo trong khuôn viên trường',
      locationId: 'courtyard',
      description: 'Đi chậm qua những mái vòm đá cổ dưới ánh hoàng hôn.',
      minAffection: 25,
    },
  ];
}

export function performDateActivity(
  state: GameState,
  npcId: string,
  activityId: string
): { state: GameState; summary: string; outcome: 'warm' | 'awkward' | 'memorable' | 'tense' } {
  const npc = NPCS[npcId];
  const rel = state.relationships[npcId];
  const rom = state.romance[npcId];
  const activities = getRomanceDateActivities();
  const act = activities.find((a) => a.id === activityId);

  if (!npc || !rel || !rom || !rom.eligible || !act) {
    return {
      state,
      summary: 'Không thể thực hiện buổi hẹn này trong bối cảnh hiện tại.',
      outcome: 'awkward',
    };
  }

  if (state.currentChapter < 5) {
    return {
      state,
      summary: 'Bạn cần hoàn tất Lễ Phân Loại và bắt đầu tuần học đầu tiên tại Hogwarts trước khi hẹn hò trong trường.',
      outcome: 'awkward',
    };
  }

  if (!rel.met || rel.metrics.affection < act.minAffection) {
    return {
      state,
      summary: `${npc.name} lịch sự từ chối lời mời vì hai người chưa đủ thân thiết cho một buổi đi riêng như vậy.`,
      outcome: 'tense',
    };
  }

  // Check jealousy from any other romantic interest
  let nextState = { ...state };
  const otherInterested = Object.values(state.romance).filter(
    (r) => r.npcId !== npcId && r.eligible && (r.playerInterested || ['crush', 'courting', 'dating'].includes(r.stage))
  );

  let outcome: 'warm' | 'awkward' | 'memorable' | 'tense' = 'warm';
  let summary = '';

  if (rom.stage === 'strained') {
    outcome = 'tense';
    summary = `Buổi ${act.label.toLowerCase()} với ${npc.name} mở đầu hơi gượng gạo vì khúc mắc cũ, nhưng việc hai người chịu ngồi lại lắng nghe đã làm dịu bớt căng thẳng.`;
    nextState = updateRelationshipMetrics(nextState, npcId, {
      affection: 5,
      trust: 8,
      intimacy: 5,
    });
  } else if (rel.metrics.trust >= 40 && rel.metrics.affection >= 45) {
    outcome = 'memorable';
    summary = `${act.label} cùng ${npc.name} diễn ra tự nhiên và ấm áp hơn mong đợi. ${npc.romanceStyle}`;
    nextState = updateRelationshipMetrics(nextState, npcId, {
      affection: 8,
      trust: 6,
      intimacy: 8,
      attraction: 9,
    });
  } else {
    outcome = 'warm';
    summary = `Bạn và ${npc.name} có khoảng thời gian dễ chịu khi ${act.label.toLowerCase()}, đủ để cả hai hiểu thêm về thói quen của nhau.`;
    nextState = updateRelationshipMetrics(nextState, npcId, {
      affection: 6,
      trust: 4,
      intimacy: 5,
      attraction: 5,
    });
  }

  // Apply realistic jealousy ripple to another romantic interest if they notice
  if (otherInterested.length > 0) {
    const jealousOne = otherInterested[0];
    const jNpc = NPCS[jealousOne.npcId];
    if (jNpc) {
      const updatedRom = {
        ...nextState.romance[jNpc.id],
        jealousyLevel: Math.min(100, nextState.romance[jNpc.id].jealousyLevel + 18),
        misunderstanding: `Bắt gặp bạn đi riêng với ${npc.name} (${act.label}).`,
      };
      nextState = {
        ...nextState,
        romance: {
          ...nextState.romance,
          [jNpc.id]: updatedRom,
        },
      };
      nextState.npcMemories = addNpcMemory(
        nextState.npcMemories,
        jNpc.id,
        'emotional',
        `Nhìn thấy ${state.player?.fullName} đi cùng ${npc.name} tại ${act.label}.`,
        state.gameDate,
        act.locationId,
        -4,
        ['ghen tuông', 'tình cảm']
      );
    }
  }

  const updatedEntry: RomanceEntry = {
    ...nextState.romance[npcId],
    playerInterested: true,
    jealousyLevel: Math.max(0, nextState.romance[npcId].jealousyLevel - 15),
    dates: [
      {
        id: `date_${Date.now()}`,
        npcId,
        activity: act.label,
        locationId: act.locationId,
        day: state.gameDate.dayCount,
        outcome,
        summary,
      },
      ...nextState.romance[npcId].dates,
    ],
  };

  nextState = {
    ...nextState,
    currentLocation: act.locationId,
    romance: {
      ...nextState.romance,
      [npcId]: updatedEntry,
    },
    npcMemories: addNpcMemory(
      nextState.npcMemories,
      npcId,
      'emotional',
      `Buổi hẹn "${act.label}" cùng ${state.player?.fullName}: ${summary}`,
      state.gameDate,
      act.locationId,
      6,
      ['hẹn hò', 'kỷ niệm']
    ),
    diary: [
      {
        id: `diary_date_${Date.now()}`,
        day: state.gameDate.dayCount,
        dateLabel: formatDateLabel(state.gameDate),
        category: 'romance',
        title: `${act.label} cùng ${npc.name}`,
        detail: summary,
        locationId: act.locationId,
      },
      ...nextState.diary,
    ],
  };

  return { state: nextState, summary, outcome };
}

export function triggerAutonomousNpcInitiative(state: GameState): {
  state: GameState;
  notice: string | null;
} {
  if (state.currentChapter < 5 || !state.player) {
    return { state, notice: null };
  }

  // Pick a met eligible peer with decent affection or jealousy
  const candidates = Object.values(state.romance).filter((r) => {
    const rel = state.relationships[r.npcId];
    return r.eligible && rel?.met && r.stage !== 'broken_up';
  });

  if (candidates.length === 0) return { state, notice: null };

  // Check if someone has high jealousy -> sends tense confrontation/letter
  const jealousCandidate = candidates.find((r) => r.jealousyLevel >= 35 && r.letters.length < 3);
  if (jealousCandidate) {
    const npc = NPCS[jealousCandidate.npcId];
    if (!npc) return { state, notice: null };
    const letterId = `letter_jealous_${npc.id}_${state.gameDate.dayCount}`;
    if (jealousCandidate.letters.some((l) => l.id === letterId)) return { state, notice: null };

    const letter = {
      id: letterId,
      fromNpcId: npc.id,
      toPlayer: true,
      title: `Ghi chú ngắn từ ${npc.name}`,
      content: `${state.player.fullName}, dạo này cậu có vẻ hay đi riêng với người khác nhỉ. Nếu mình làm phiền cậu thì cứ nói thẳng, không cần phải tránh mặt đâu.`,
      daySent: state.gameDate.dayCount,
      dateLabel: formatDateLabel(state.gameDate),
    };

    const nextState: GameState = {
      ...state,
      romance: {
        ...state.romance,
        [npc.id]: {
          ...jealousCandidate,
          letters: [letter, ...jealousCandidate.letters],
        },
      },
      diary: [
        {
          id: `diary_init_${Date.now()}`,
          day: state.gameDate.dayCount,
          dateLabel: formatDateLabel(state.gameDate),
          category: 'romance',
          title: `Thư nhắn đầy ẩn ý từ ${npc.name}`,
          detail: letter.content,
          locationId: state.currentLocation,
        },
        ...state.diary,
      ],
    };
    return {
      state: nextState,
      notice: `Một mảnh giấy da gấp vội từ ${npc.name} vừa được kẹp vào sách của bạn.`,
    };
  }

  // Otherwise check warm peer initiative every few interactions
  const warmCandidate = candidates.find((r) => {
    const rel = state.relationships[r.npcId];
    return rel.metrics.affection >= 25 && r.letters.length === 0;
  });

  if (warmCandidate) {
    const npc = NPCS[warmCandidate.npcId];
    if (!npc) return { state, notice: null };
    const letter = {
      id: `letter_warm_${npc.id}_${state.gameDate.dayCount}`,
      fromNpcId: npc.id,
      toPlayer: true,
      title: `Lời mời từ ${npc.name}`,
      content: `Chào ${state.player.fullName}, chiều nay nếu rảnh sau giờ học, cậu có muốn ra bờ Hồ Đen hoặc ghé Thư viện một lát không? Mình muốn hỏi chuyện cậu chút.`,
      daySent: state.gameDate.dayCount,
      dateLabel: formatDateLabel(state.gameDate),
    };

    const nextState: GameState = {
      ...state,
      romance: {
        ...state.romance,
        [npc.id]: {
          ...warmCandidate,
          letters: [letter, ...warmCandidate.letters],
        },
      },
      diary: [
        {
          id: `diary_warm_${Date.now()}`,
          day: state.gameDate.dayCount,
          dateLabel: formatDateLabel(state.gameDate),
          category: 'romance',
          title: `Lời mời chủ động từ ${npc.name}`,
          detail: letter.content,
          locationId: state.currentLocation,
        },
        ...state.diary,
      ],
    };
    return {
      state: nextState,
      notice: `${npc.name} vừa chủ động gửi cho bạn một lời nhắn mời gặp mặt.`,
    };
  }

  return { state, notice: null };
}

import { STORY_NODES } from '../data/chapters';
import { CATALOG_ITEMS, INITIAL_INVENTORY, INITIAL_QUESTS, INITIAL_SUBJECTS } from '../data/itemsQuests';
import { getHomeCommonRoomId, LOCATIONS } from '../data/locations';
import {
  createInitialRelationships,
  createInitialRomanceState,
  getNpcsAtLocation,
  NPCS,
} from '../data/npcs';
import { matchWandForProfile } from '../data/sortingQuiz';
import type {
  GameDate,
  GameState,
  InventoryItem,
  PlayerProfile,
  Quest,
  SceneChoice,
  SubjectId,
} from '../types/game';
import { addNpcMemory, formatDateLabel } from './npcMemoryManager';
import { triggerAutonomousNpcInitiative, updateRelationshipMetrics } from './romanceManager';

const WEEKDAYS = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ Nhật'];
const DAYS_IN_MONTH: Record<number, number> = {
  7: 31,
  8: 31,
  9: 30,
  10: 31,
  11: 30,
  12: 31,
  1: 31,
  2: 29, // 1992 is leap year
  3: 31,
  4: 30,
  5: 31,
  6: 30,
};

export function advanceGameTime(date: GameDate, steps = 1): GameDate {
  const order: GameDate['timeOfDay'][] = ['morning', 'noon', 'afternoon', 'evening', 'night'];
  let idx = order.indexOf(date.timeOfDay);
  let { day, month, year, weekday, dayCount } = date;

  for (let i = 0; i < steps; i++) {
    idx++;
    if (idx >= order.length) {
      idx = 0;
      day++;
      dayCount++;
      const wIdx = WEEKDAYS.indexOf(weekday);
      weekday = WEEKDAYS[(wIdx + 1) % WEEKDAYS.length];
      const maxDays = DAYS_IN_MONTH[month] || 30;
      if (day > maxDays) {
        day = 1;
        month++;
        if (month > 12) {
          month = 1;
          year++;
        }
      }
    }
  }

  return {
    day,
    month,
    year,
    weekday,
    timeOfDay: order[idx],
    dayCount,
  };
}

export function createInitialGameState(player: PlayerProfile): GameState {
  const initialDate: GameDate = {
    day: 31,
    month: 7,
    year: 1991,
    weekday: 'Thứ Tư',
    timeOfDay: 'morning',
    dayCount: 1,
  };

  const startNode = STORY_NODES.ch1_letter_arrival;
  const introText = startNode.buildNarrative({
    player,
  } as GameState);

  return {
    version: 1,
    profileLocked: true,
    player,
    house: null,
    sortingCompleted: false,
    sortingMonologue: '',
    currentChapter: 1,
    currentSceneId: startNode.id,
    currentLocation: startNode.locationId,
    activeNpcId: null,
    gameDate: initialDate,
    inventory: INITIAL_INVENTORY.map((item) => ({ ...item })),
    relationships: createInitialRelationships(),
    romance: createInitialRomanceState(),
    npcMemories: {},
    quests: INITIAL_QUESTS.map((q) => ({
      ...q,
      objectives: q.objectives.map((o) => ({ ...o })),
    })),
    skills: structuredClone(INITIAL_SUBJECTS),
    housePoints: {
      gryffindor: 0,
      slytherin: 0,
      ravenclaw: 0,
      hufflepuff: 0,
    },
    storyFlags: {
      opened_letter: false,
      visited_ollivanders: false,
      boarded_express: false,
    },
    eventHistory: ['Bắt đầu hành trình năm 1991 với hồ sơ nhân vật độc lập.'],
    pendingEvents: [],
    diary: [
      {
        id: 'diary_start_1991',
        day: 1,
        dateLabel: formatDateLabel(initialDate),
        category: 'story',
        title: 'Bức thư từ Trường Hogwarts',
        detail: `${player.fullName} nhận được lá thư nhập học Hogwarts năm 1991.`,
        locationId: 'home',
      },
    ],
    dialogueLog: [
      {
        id: `turn_${Date.now()}`,
        speaker: startNode.speaker,
        mood: 'mysterious',
        text: introText,
        timestamp: new Date().toISOString(),
        sourceMode: 'story_engine',
      },
    ],
    currentChoices: startNode.choices.map((c) => ({ ...c })),
    usedChoiceIds: [],
    canonTimelineStatus: 'canon',
    settings: {
      aiEnabled: true,
      soundEnabled: true,
      connectionStatus: 'untested',
      lastConnectionMessage: 'Chưa kiểm tra kết nối.',
    },
  };
}

export function addInventoryItem(
  inventory: InventoryItem[],
  catalogKey: string,
  quantity = 1
): InventoryItem[] {
  const def = CATALOG_ITEMS[catalogKey];
  if (!def) return inventory;
  const existingIdx = inventory.findIndex((i) => i.id === def.id);
  if (existingIdx >= 0) {
    return inventory.map((item, idx) =>
      idx === existingIdx ? { ...item, quantity: item.quantity + quantity } : item
    );
  }
  return [...inventory, { ...def, quantity, equipped: false }];
}

export function completeQuestObjective(
  quests: Quest[],
  questId: string,
  objectiveId: string
): Quest[] {
  return quests.map((q) => {
    if (q.id !== questId) return q;
    const nextObjectives = q.objectives.map((o) =>
      o.id === objectiveId ? { ...o, done: true } : o
    );
    const allDone = nextObjectives.every((o) => o.done);
    return {
      ...q,
      status: allDone ? 'completed' : q.status === 'locked' ? 'active' : q.status,
      objectives: nextObjectives,
    };
  });
}

export function unlockQuest(quests: Quest[], questId: string): Quest[] {
  return quests.map((q) =>
    q.id === questId && q.status === 'locked' ? { ...q, status: 'active' } : q
  );
}

export function syncDynamicQuests(state: GameState): GameState {
  let quests = [...state.quests];
  const totalLessons = Object.values(state.skills).reduce((acc, s) => acc + s.lessonsAttended, 0);
  if (totalLessons >= 2) {
    quests = completeQuestObjective(quests, 'quest_first_week', 'obj_class_2');
  }
  const metStudents = Object.values(state.relationships).filter((r) => {
    const npc = NPCS[r.npcId];
    return r.met && npc && (npc.role === 'student_first_year' || npc.role === 'student_older');
  }).length;
  if (metStudents >= 2) {
    quests = completeQuestObjective(quests, 'quest_first_week', 'obj_friend');
  }
  const hasCloseBond = Object.values(state.relationships).some((r) => {
    const npc = NPCS[r.npcId];
    return (
      r.met &&
      npc &&
      npc.romanceEligible &&
      (r.metrics.affection >= 25 || r.metrics.trust >= 20)
    );
  });
  if (hasCloseBond) {
    quests = completeQuestObjective(quests, 'quest_friendship_bond', 'obj_bond');
  }
  return { ...state, quests };
}

export function validateStateConsistency(state: GameState): GameState {
  if (!state.player) return state;
  let safeLocation = state.currentLocation;
  if (!LOCATIONS[safeLocation]) {
    safeLocation = state.sortingCompleted ? 'great_hall' : 'home';
  }
  // Ensure active NPC exists
  const safeNpcId =
    state.activeNpcId && NPCS[state.activeNpcId] ? state.activeNpcId : null;

  return syncDynamicQuests({
    ...state,
    currentLocation: safeLocation,
    activeNpcId: safeNpcId,
  });
}

function generateFreeExploreChoices(state: GameState): SceneChoice[] {
  const loc = LOCATIONS[state.currentLocation] || LOCATIONS.great_hall;
  const presentNpcs = getNpcsAtLocation(
    state.currentLocation,
    state.gameDate.timeOfDay,
    state.currentChapter,
    state.house
  );

  const choices: SceneChoice[] = [];
  const stamp = `${state.gameDate.dayCount}_${state.gameDate.timeOfDay}_${state.dialogueLog.length}`;

  if (presentNpcs.length > 0) {
    const targetNpc =
      (state.activeNpcId && presentNpcs.find((n) => n.id === state.activeNpcId)) ||
      presentNpcs[0];
    const altNpc = presentNpcs.find((n) => n.id !== targetNpc.id);

    choices.push({
      id: `free_talk_${targetNpc.id}_${stamp}`,
      text: `Bắt chuyện với ${targetNpc.name} đang ở ${loc.name}.`,
      intent: `talk:${targetNpc.id}`,
    });

    if (altNpc) {
      choices.push({
        id: `free_talk_${altNpc.id}_${stamp}`,
        text: `Quay sang hỏi thăm ${altNpc.name}.`,
        intent: `talk:${altNpc.id}`,
      });
    }
  }

  for (const act of loc.actions.slice(0, 2)) {
    choices.push({
      id: `free_act_${act.id}_${stamp}`,
      text: act.label,
      intent: `loc_action:${act.id}`,
    });
  }

  choices.push({
    id: `free_advance_time_${stamp}`,
    text: 'Nghỉ ngơi hoặc di chuyển sang khung giờ tiếp theo trong ngày.',
    intent: 'advance_time',
  });

  return choices.slice(0, 4);
}

export function processStoryChoice(
  prevState: GameState,
  choice: SceneChoice
): { state: GameState; triggerSortingCeremony?: boolean; toastMessage?: string } {
  const player = prevState.player;
  if (!player) return { state: prevState };
  // Prevent duplicate execution of same choice ID
  if (prevState.usedChoiceIds.includes(choice.id)) {
    return { state: prevState };
  }

  let state: GameState = {
    ...prevState,
    usedChoiceIds: [...prevState.usedChoiceIds, choice.id],
    currentChoices: [], // Clear old choices immediately per §9.1
  };

  let triggerSortingCeremony = false;
  let toastMessage: string | undefined;

  // Handle chapter-specific triggers and side effects
  switch (choice.intent) {
    case 'accept_eager':
    case 'ask_family':
    case 'guarded_secret': {
      state.storyFlags = { ...state.storyFlags, opened_letter: true, ch1_stance: choice.intent };
      state.quests = completeQuestObjective(state.quests, 'quest_ch1_arrival', 'obj_letter');
      state.gameDate = advanceGameTime(state.gameDate, 1);
      break;
    }
    case 'advance_chapter_2': {
      state.currentChapter = 2;
      state.currentLocation = 'diagon_alley';
      state.gameDate = {
        day: 12,
        month: 8,
        year: 1991,
        weekday: 'Thứ Hai',
        timeOfDay: 'afternoon',
        dayCount: 2,
      };
      break;
    }
    case 'buy_supplies': {
      state.inventory = addInventoryItem(state.inventory, 'item_school_robes');
      state.inventory = addInventoryItem(state.inventory, 'item_textbooks_y1');
      state.inventory = addInventoryItem(state.inventory, 'item_cauldron_brass');
      state.inventory = addInventoryItem(state.inventory, 'item_quill_ink');
      state.activeNpcId = 'draco_malfoy';
      state = updateRelationshipMetrics(state, 'draco_malfoy', { respect: 2 });
      break;
    }
    case 'draco_neutral_calm': {
      state = updateRelationshipMetrics(state, 'draco_malfoy', { respect: 5, affection: 2 });
      state.npcMemories = addNpcMemory(
        state.npcMemories,
        'draco_malfoy',
        'short_term',
        `Gặp ${player.fullName} tại tiệm Phu nhân Malkin; đối phương đáp lại rất điềm tĩnh.`,
        state.gameDate,
        'diagon_alley',
        1
      );
      break;
    }
    case 'draco_pushback': {
      state = updateRelationshipMetrics(state, 'draco_malfoy', {
        affection: -10,
        rivalry: 15,
        hostility: 10,
      });
      state.npcMemories = addNpcMemory(
        state.npcMemories,
        'draco_malfoy',
        'emotional',
        `${player.fullName} phản bác thẳng quan điểm của mình tại tiệm áo choàng.`,
        state.gameDate,
        'diagon_alley',
        -5
      );
      break;
    }
    case 'draco_agree': {
      state = updateRelationshipMetrics(state, 'draco_malfoy', {
        affection: 8,
        trust: 5,
        respect: 5,
      });
      state.npcMemories = addNpcMemory(
        state.npcMemories,
        'draco_malfoy',
        'relationship',
        `${player.fullName} đồng tình về tầm quan trọng của tham vọng tại Hẻm Xéo.`,
        state.gameDate,
        'diagon_alley',
        4
      );
      break;
    }
    case 'visit_ollivanders': {
      // Ensure supplies are bought if player rushed to Ollivanders
      state.inventory = addInventoryItem(state.inventory, 'item_school_robes');
      state.inventory = addInventoryItem(state.inventory, 'item_textbooks_y1');
      state.inventory = addInventoryItem(state.inventory, 'item_cauldron_brass');
      state.inventory = addInventoryItem(state.inventory, 'item_quill_ink');
      break;
    }
    case 'claim_wand_advance_ch3': {
      const wand = matchWandForProfile(player);
      state.player = { ...player, wand };
      state.inventory = [
        {
          id: 'item_player_wand',
          name: `Đũa phép ${wand.wood}`,
          category: 'wand',
          description: wand.description,
          quantity: 1,
          usable: true,
          equipped: true,
          source: 'Tiệm đũa phép Ollivanders – Hẻm Xéo',
          iconType: 'wand',
        },
        ...state.inventory,
      ];
      state.storyFlags = { ...state.storyFlags, visited_ollivanders: true };
      state.quests = completeQuestObjective(state.quests, 'quest_ch1_arrival', 'obj_wand');
      state.currentChapter = 3;
      state.currentLocation = 'platform_934';
      state.activeNpcId = null;
      state.gameDate = {
        day: 1,
        month: 9,
        year: 1991,
        weekday: 'Chủ Nhật',
        timeOfDay: 'morning',
        dayCount: 3,
      };
      state.diary = [
        {
          id: `diary_wand_${Date.now()}`,
          day: state.gameDate.dayCount,
          dateLabel: formatDateLabel(state.gameDate),
          category: 'item',
          title: 'Sở hữu cây đũa phép đầu tiên',
          detail: wand.description,
          locationId: 'diagon_alley',
        },
        ...state.diary,
      ];
      break;
    }
    case 'train_neville_hermione': {
      state.inventory = addInventoryItem(state.inventory, 'item_chocolate_frog', 2);
      state.activeNpcId = 'hermione_granger';
      state = updateRelationshipMetrics(state, 'neville_longbottom', { affection: 10, trust: 8 });
      state = updateRelationshipMetrics(state, 'hermione_granger', { respect: 5, affection: 5 });
      state.quests = completeQuestObjective(state.quests, 'quest_ch1_arrival', 'obj_express');
      break;
    }
    case 'train_eleanor_julian': {
      state.inventory = addInventoryItem(state.inventory, 'item_bertie_beans', 1);
      state.activeNpcId = 'eleanor_finch';
      state = updateRelationshipMetrics(state, 'eleanor_finch', { affection: 10, trust: 8 });
      state = updateRelationshipMetrics(state, 'julian_sterling', { affection: 10, trust: 8 });
      state.quests = completeQuestObjective(state.quests, 'quest_ch1_arrival', 'obj_express');
      break;
    }
    case 'train_harry_ron': {
      state.inventory = addInventoryItem(state.inventory, 'item_chocolate_frog', 1);
      state.activeNpcId = 'ron_weasley';
      state = updateRelationshipMetrics(state, 'harry_potter', { affection: 6, trust: 5 });
      state = updateRelationshipMetrics(state, 'ron_weasley', { affection: 6, trust: 5 });
      state.quests = completeQuestObjective(state.quests, 'quest_ch1_arrival', 'obj_express');
      break;
    }
    case 'train_weasley_twins': {
      state.inventory = addInventoryItem(state.inventory, 'item_bertie_beans', 1);
      state.activeNpcId = 'fred_weasley';
      state = updateRelationshipMetrics(state, 'fred_weasley', { affection: 8, trust: 5 });
      state = updateRelationshipMetrics(state, 'george_weasley', { affection: 8, trust: 5 });
      state = updateRelationshipMetrics(state, 'ginny_weasley', { affection: 6 });
      state.quests = completeQuestObjective(state.quests, 'quest_ch1_arrival', 'obj_express');
      break;
    }
    case 'bond_neville_hermione': {
      state = updateRelationshipMetrics(state, 'neville_longbottom', { affection: 12, trust: 10, intimacy: 6 });
      state.npcMemories = addNpcMemory(
        state.npcMemories,
        'neville_longbottom',
        'emotional',
        `${player.fullName} đã kiên nhẫn tìm Trevor cùng mình và chia Sô-cô-la Ếch trên tàu.`,
        state.gameDate,
        'platform_934',
        6
      );
      break;
    }
    case 'impress_hermione': {
      state = updateRelationshipMetrics(state, 'hermione_granger', { respect: 12, admiration: 8, affection: 6 });
      state.npcMemories = addNpcMemory(
        state.npcMemories,
        'hermione_granger',
        'relationship',
        `${player.fullName} đã đọc trước sách Bùa chú và trao đổi rất nghiêm túc trên tàu.`,
        state.gameDate,
        'platform_934',
        5
      );
      break;
    }
    case 'bond_eleanor_julian': {
      state = updateRelationshipMetrics(state, 'eleanor_finch', { affection: 8, trust: 10, intimacy: 8 });
      state = updateRelationshipMetrics(state, 'julian_sterling', { affection: 10, trust: 10, intimacy: 8 });
      break;
    }
    case 'curious_eleanor': {
      state = updateRelationshipMetrics(state, 'eleanor_finch', { respect: 10, intimacy: 6, affection: 6 });
      break;
    }
    case 'respect_harry_ron': {
      state = updateRelationshipMetrics(state, 'harry_potter', { affection: 10, trust: 10, respect: 8 });
      state = updateRelationshipMetrics(state, 'ron_weasley', { affection: 8, trust: 8 });
      state.npcMemories = addNpcMemory(
        state.npcMemories,
        'harry_potter',
        'relationship',
        `${player.fullName} đối xử với mình rất tự nhiên trên tàu Hogwarts Express, không soi mói vết sẹo.`,
        state.gameDate,
        'platform_934',
        6
      );
      break;
    }
    case 'independent_leave': {
      state = updateRelationshipMetrics(state, 'harry_potter', { respect: 5 });
      break;
    }
    case 'bond_twins': {
      state = updateRelationshipMetrics(state, 'fred_weasley', { affection: 10, trust: 8 });
      state = updateRelationshipMetrics(state, 'george_weasley', { affection: 10, trust: 8 });
      break;
    }
    case 'enter_great_hall': {
      state.currentChapter = 4;
      state.currentLocation = 'great_hall';
      state.activeNpcId = 'minerva_mcgonagall';
      state.gameDate = {
        ...state.gameDate,
        timeOfDay: 'evening',
      };
      break;
    }
    case 'trigger_sorting_ceremony': {
      triggerSortingCeremony = true;
      break;
    }
    case 'advance_chapter_5': {
      state.currentChapter = 5;
      state.currentLocation = getHomeCommonRoomId(state.house);
      state.activeNpcId = null;
      state.gameDate = advanceGameTime(state.gameDate, 2); // Next morning Sep 2, 1991
      state.quests = unlockQuest(state.quests, 'quest_first_week');
      state.quests = unlockQuest(state.quests, 'quest_friendship_bond');
      break;
    }
    case 'attend_charms_intro': {
      state.skills.charms.lessonsAttended += 1;
      state.skills.charms.xp += 20;
      state = updateRelationshipMetrics(state, 'filius_flitwick', { respect: 8, affection: 6 });
      if (state.house) {
        state.housePoints[state.house] += 5;
      }
      toastMessage = 'Giáo sư Flitwick khen ngợi cổ tay vững vàng của bạn (+5 điểm Nhà).';
      break;
    }
    case 'visit_library_intro': {
      state.quests = completeQuestObjective(state.quests, 'quest_first_week', 'obj_library');
      state.skills.history.xp += 15;
      state = updateRelationshipMetrics(state, 'hermione_granger', { respect: 6 });
      break;
    }
    case 'socialize_morning': {
      state = updateRelationshipMetrics(state, 'julian_sterling', { affection: 6, trust: 5 });
      state = updateRelationshipMetrics(state, 'neville_longbottom', { affection: 6, trust: 5 });
      break;
    }
    case 'potions_precision': {
      state.skills.potions.lessonsAttended += 1;
      state.skills.potions.xp += 20;
      state = updateRelationshipMetrics(state, 'severus_snape', { respect: 8 });
      state.currentChapter = 6;
      state.quests = unlockQuest(state.quests, 'quest_night_secret');
      state.gameDate = { ...state.gameDate, timeOfDay: 'night' };
      break;
    }
    case 'potions_help_neville': {
      state.skills.potions.lessonsAttended += 1;
      state.skills.potions.xp += 15;
      state = updateRelationshipMetrics(state, 'neville_longbottom', { affection: 12, trust: 12 });
      state = updateRelationshipMetrics(state, 'severus_snape', { affection: -6, hostility: 8 });
      if (state.house) {
        state.housePoints[state.house] = Math.max(0, state.housePoints[state.house] - 5);
      }
      state.currentChapter = 6;
      state.quests = unlockQuest(state.quests, 'quest_night_secret');
      state.gameDate = { ...state.gameDate, timeOfDay: 'night' };
      toastMessage = 'Bạn cứu được vạc của Neville nhưng bị Snape trừ 5 điểm vì nói chuyện trong lớp.';
      break;
    }
    case 'discover_secret_parchment': {
      state.inventory = addInventoryItem(state.inventory, 'item_secret_parchment', 1);
      state.storyFlags = { ...state.storyFlags, discovered_room_of_requirement: true, ch6_secret_found: true };
      state.quests = completeQuestObjective(state.quests, 'quest_night_secret', 'obj_explore');
      state.quests = completeQuestObjective(state.quests, 'quest_night_secret', 'obj_clue');
      state.diary = [
        {
          id: `diary_secret_${Date.now()}`,
          day: state.gameDate.dayCount,
          dateLabel: formatDateLabel(state.gameDate),
          category: 'secret',
          title: 'Trang nhật ký 1978 và Tầng Bảy',
          detail: 'Tìm thấy trang giấy da giấu sau tấm thảm tầng hai, hé lộ manh mối về Phòng Cần Thiết.',
          locationId: 'corridors',
        },
        ...state.diary,
      ];
      state.gameDate = advanceGameTime(state.gameDate, 1);
      break;
    }
    case 'safe_retreat': {
      state.quests = completeQuestObjective(state.quests, 'quest_night_secret', 'obj_explore');
      if (state.house) state.housePoints[state.house] += 5;
      state.gameDate = advanceGameTime(state.gameDate, 1);
      break;
    }
    case 'investigate_clue': {
      state.storyFlags = { ...state.storyFlags, heard_fluffy_clue: true };
      state.quests = completeQuestObjective(state.quests, 'quest_night_secret', 'obj_explore');
      state.quests = completeQuestObjective(state.quests, 'quest_night_secret', 'obj_clue');
      state = updateRelationshipMetrics(state, 'argus_filch', { hostility: 8 });
      state.diary = [
        {
          id: `diary_clue3_${Date.now()}`,
          day: state.gameDate.dayCount,
          dateLabel: formatDateLabel(state.gameDate),
          category: 'secret',
          title: 'Tiếng gầm từ hành lang tầng ba',
          detail: 'Nghe thấy tiếng thở nặng nề kỳ lạ phía sau cánh cửa bị cấm ở tầng ba trước khi thoát khỏi Filch.',
          locationId: 'corridors',
        },
        ...state.diary,
      ];
      state.gameDate = advanceGameTime(state.gameDate, 1);
      break;
    }
    default: {
      // Free roam sandbox intents
      if (choice.intent === 'free_explore' || choice.intent === 'advance_time') {
        state.gameDate = advanceGameTime(state.gameDate, 1);
        const initRes = triggerAutonomousNpcInitiative(state);
        state = initRes.state;
        if (initRes.notice) toastMessage = initRes.notice;
      } else if (choice.intent === 'free_library') {
        state.currentLocation = 'library';
        state.quests = completeQuestObjective(state.quests, 'quest_first_week', 'obj_library');
        state.skills.history.xp += 12;
      } else if (choice.intent === 'free_social') {
        const peers = getNpcsAtLocation(
          state.currentLocation,
          state.gameDate.timeOfDay,
          state.currentChapter,
          state.house
        );
        const npc = peers[0] || NPCS.julian_sterling;
        state.activeNpcId = npc.id;
        state = updateRelationshipMetrics(state, npc.id, { affection: 4, trust: 3 });
      } else if (choice.intent.startsWith('talk:')) {
        const targetId = choice.intent.replace('talk:', '');
        const npc = NPCS[targetId];
        if (npc) {
          state.activeNpcId = targetId;
          state = updateRelationshipMetrics(state, targetId, { affection: 3, trust: 2 });
          const greeting = npc.greetings[state.dialogueLog.length % npc.greetings.length];
          state.dialogueLog = [
            ...state.dialogueLog,
            {
              id: `turn_${Date.now()}`,
              speaker: npc.name,
              speakerNpcId: npc.id,
              mood: 'happy',
              text: greeting,
              timestamp: new Date().toISOString(),
              sourceMode: 'story_engine',
              playerActionText: choice.text,
            },
          ];
          state.currentChoices = generateFreeExploreChoices(state);
          return { state: validateStateConsistency(state), triggerSortingCeremony, toastMessage };
        }
      } else if (choice.intent.startsWith('loc_action:')) {
        const actId = choice.intent.replace('loc_action:', '');
        const loc = LOCATIONS[state.currentLocation];
        const act = loc?.actions.find((a) => a.id === actId);
        if (state.currentLocation === 'library') {
          state.quests = completeQuestObjective(state.quests, 'quest_first_week', 'obj_library');
          state.skills.charms.xp += 10;
        } else if (state.currentLocation === 'greenhouses') {
          state.skills.herbology.xp += 12;
          state.inventory = addInventoryItem(state.inventory, 'item_moon_herb', 1);
        } else if (state.currentLocation === 'corridors' && state.gameDate.timeOfDay === 'night') {
          state.storyFlags = { ...state.storyFlags, discovered_room_of_requirement: true };
          state.quests = completeQuestObjective(state.quests, 'quest_night_secret', 'obj_explore');
        }
        state.dialogueLog = [
          ...state.dialogueLog,
          {
            id: `turn_${Date.now()}`,
            speaker: 'Người dẫn chuyện',
            mood: 'thoughtful',
            text: `Tại ${loc?.name || 'Hogwarts'}, bạn thực hiện: ${act?.label || choice.text}. ${act?.description || ''} Bạn cảm nhận rõ bầu không khí cổ kính của lâu đài đang dần trở nên quen thuộc.`,
            timestamp: new Date().toISOString(),
            sourceMode: 'story_engine',
            playerActionText: choice.text,
          },
        ];
        state.currentChoices = generateFreeExploreChoices(state);
        return { state: validateStateConsistency(state), triggerSortingCeremony, toastMessage };
      }
      break;
    }
  }

  // Transition to next scripted story node if present (except when sorting modal needs to run first)
  if (!triggerSortingCeremony && choice.nextSceneId && STORY_NODES[choice.nextSceneId]) {
    const nextNode = STORY_NODES[choice.nextSceneId];
    state.currentSceneId = nextNode.id;
    state.currentLocation = nextNode.locationId;
    if (nextNode.speakerNpcId) {
      state.activeNpcId = nextNode.speakerNpcId;
    }
    const narrative = nextNode.buildNarrative(state);
    state.dialogueLog = [
      ...state.dialogueLog,
      {
        id: `turn_${Date.now()}`,
        speaker: nextNode.speaker,
        speakerNpcId: nextNode.speakerNpcId,
        mood: 'neutral',
        text: narrative,
        timestamp: new Date().toISOString(),
        sourceMode: 'story_engine',
        playerActionText: choice.text,
      },
    ];
    state.currentChoices = nextNode.choices.map((c) => ({ ...c }));
  } else if (!triggerSortingCeremony) {
    const loc = LOCATIONS[state.currentLocation] || LOCATIONS.great_hall;
    state.dialogueLog = [
      ...state.dialogueLog,
      {
        id: `turn_${Date.now()}`,
        speaker: 'Người dẫn chuyện',
        mood: 'neutral',
        text: `Thời gian chuyển sang ${formatDateLabel(state.gameDate)}. Bạn hiện đang ở ${loc.name}. ${loc.description}`,
        timestamp: new Date().toISOString(),
        sourceMode: 'story_engine',
        playerActionText: choice.text,
      },
    ];
    state.currentChoices = generateFreeExploreChoices(state);
  }

  state.diary = [
    {
      id: `diary_choice_${Date.now()}`,
      day: state.gameDate.dayCount,
      dateLabel: formatDateLabel(state.gameDate),
      category: 'choice',
      title: choice.text.slice(0, 60),
      detail: `Đã chọn tại ${LOCATIONS[state.currentLocation]?.name || 'Hogwarts'}: ${choice.text}`,
      locationId: state.currentLocation,
    },
    ...state.diary,
  ];

  return {
    state: validateStateConsistency(state),
    triggerSortingCeremony,
    toastMessage,
  };
}

export function processOfflineFreeAction(prevState: GameState, playerText: string): GameState {
  const player = prevState.player;
  if (!player) return prevState;
  const trimmed = playerText.trim();
  const lower = trimmed.toLowerCase();
  let state: GameState = {
    ...prevState,
    currentChoices: [],
  };

  const presentNpcs = getNpcsAtLocation(
    state.currentLocation,
    state.gameDate.timeOfDay,
    state.currentChapter,
    state.house
  );
  const targetNpc =
    (state.activeNpcId && NPCS[state.activeNpcId]) || presentNpcs[0] || null;

  // Check if player wants to leave conversation
  if (lower.includes('rời đi') || lower.includes('tạm biệt') || lower.includes('bỏ đi')) {
    state.activeNpcId = null;
    state.dialogueLog = [
      ...state.dialogueLog,
      {
        id: `turn_${Date.now()}`,
        speaker: 'Người dẫn chuyện',
        mood: 'neutral',
        text: `Bạn khép lại cuộc trò chuyện và lùi bước ra khoảng không yên tĩnh của ${LOCATIONS[state.currentLocation]?.name || 'lâu đài'}.`,
        timestamp: new Date().toISOString(),
        sourceMode: 'story_engine',
        playerActionText: trimmed,
      },
    ];
    state.currentChoices =
      state.currentChapter < 6 && STORY_NODES[state.currentSceneId]
        ? STORY_NODES[state.currentSceneId].choices.filter((c) => !state.usedChoiceIds.includes(c.id))
        : generateFreeExploreChoices(state);
    if (state.currentChoices.length === 0) {
      state.currentChoices = generateFreeExploreChoices(state);
    }
    return validateStateConsistency(state);
  }

  let responseText = '';
  let speaker = 'Người dẫn chuyện';
  let speakerNpcId: string | undefined;
  let mood: 'neutral' | 'happy' | 'thoughtful' | 'shy' | 'angry' | 'surprised' | 'worried' | 'mysterious' = 'thoughtful';

  if (targetNpc) {
    speaker = targetNpc.name;
    speakerNpcId = targetNpc.id;
    const rel = state.relationships[targetNpc.id];

    // Evaluate realistic Canon-faithful reaction
    if (lower.includes('hòn đá') || lower.includes('voldemort') || lower.includes('tầng ba')) {
      if (targetNpc.id === 'albus_dumbledore' || targetNpc.id === 'severus_snape') {
        mood = 'mysterious';
        responseText = `${targetNpc.name} nhìn thẳng vào mắt bạn trong giây lát. "Có những điều ở Hogwarts không dành cho sự tò mò của học sinh năm Nhất, ${player.fullName}. Hãy tập trung vào việc học của trò."`;
        state = updateRelationshipMetrics(state, targetNpc.id, { respect: 1, trust: -2 });
      } else {
        mood = 'worried';
        responseText = `${targetNpc.name} nhíu mày đầy nghi hoặc: "Mình không rõ cậu nghe chuyện đó từ đâu, nhưng tốt nhất đừng nói lớn giữa hành lang."`;
      }
    } else if (
      lower.includes('tỏ tình') ||
      lower.includes('thích cậu') ||
      lower.includes('yêu') ||
      lower.includes('hẹn hò')
    ) {
      if (!targetNpc.romanceEligible) {
        mood = 'angry';
        responseText = `${targetNpc.name} nghiêm mặt lùi lại một bước: "Giữ đúng chừng mực học đường của trò đi, ${player.fullName}."`;
        state = updateRelationshipMetrics(state, targetNpc.id, { affection: -8, trust: -8 });
      } else if (rel && rel.metrics.affection < 30) {
        mood = 'surprised';
        responseText = `${targetNpc.name} khẽ sững người, hơi bối rối trước lời bộc lộ quá đột ngột. "Chúng ta mới chỉ quen nhau chưa lâu mà... Mình cần thêm thời gian, đừng vội."`;
        state = updateRelationshipMetrics(state, targetNpc.id, { intimacy: -2, affection: -1 });
      } else {
        mood = 'shy';
        responseText = `${targetNpc.name} thoáng đỏ tai rồi khẽ quay mặt đi để giấu vẻ lúng túng. "Mình... không ngờ cậu lại nói thẳng như vậy. Thật ra, được ở bên cậu dạo này cũng rất dễ chịu."`;
        state = updateRelationshipMetrics(state, targetNpc.id, { affection: 5, attraction: 8, intimacy: 5 });
        state.romance = {
          ...state.romance,
          [targetNpc.id]: { ...state.romance[targetNpc.id], playerInterested: true },
        };
      }
    } else if (lower.includes('xúc phạm') || lower.includes('ngu') || lower.includes('ghét') || lower.includes('tấn công')) {
      mood = 'angry';
      responseText = `${targetNpc.name} siết chặt tay cầm đũa phép, ánh mắt lạnh hẳn lại. "Nếu cậu muốn gây hấn thì cậu tìm nhầm người rồi đấy!"`;
      state = updateRelationshipMetrics(state, targetNpc.id, { affection: -12, trust: -10, hostility: 15, rivalry: 10 });
      state.npcMemories = addNpcMemory(
        state.npcMemories,
        targetNpc.id,
        'emotional',
        `${player.fullName} đã nói lời gay gắt khiến mình tức giận tại ${LOCATIONS[state.currentLocation]?.name}.`,
        state.gameDate,
        state.currentLocation,
        -7
      );
    } else if (lower.includes('cảm ơn') || lower.includes('giúp') || lower.includes('khen') || lower.includes('bạn')) {
      mood = 'happy';
      responseText = `${targetNpc.name} khẽ mỉm cười, ánh mắt dịu lại rõ rệt. "Nghe cậu nói vậy thật sự dễ chịu hơn hẳn. Ở Hogwarts này, có một người đáng tin cậy như cậu không phải chuyện nhỏ đâu."`;
      state = updateRelationshipMetrics(state, targetNpc.id, { affection: 5, trust: 4, intimacy: 3 });
      state.npcMemories = addNpcMemory(
        state.npcMemories,
        targetNpc.id,
        'short_term',
        `Trò chuyện chân thành với ${player.fullName}: "${trimmed.slice(0, 60)}"`,
        state.gameDate,
        state.currentLocation,
        3
      );
    } else {
      mood = 'thoughtful';
      responseText = `${targetNpc.name} lắng nghe kỹ điều bạn nói ("${trimmed}") rồi đáp lại đúng với tính cách của mình: "${targetNpc.greetings[state.dialogueLog.length % targetNpc.greetings.length]}"`;
      state = updateRelationshipMetrics(state, targetNpc.id, { affection: 2, trust: 1 });
      state.npcMemories = addNpcMemory(
        state.npcMemories,
        targetNpc.id,
        'short_term',
        `${player.fullName} nhắc tới: "${trimmed.slice(0, 65)}"`,
        state.gameDate,
        state.currentLocation,
        1
      );
    }
  } else {
    responseText = `Giữa không gian tĩnh lặng của ${LOCATIONS[state.currentLocation]?.name || 'Hogwarts'}, bạn thực hiện hành động: "${trimmed}". Đôi khi một phép thử nhỏ hoặc bước chân cẩn trọng cũng đủ hé mở góc nhìn mới về ngôi trường ngàn năm tuổi này.`;
  }

  state.dialogueLog = [
    ...state.dialogueLog,
    {
      id: `turn_${Date.now()}`,
      speaker,
      speakerNpcId,
      mood,
      text: responseText,
      timestamp: new Date().toISOString(),
      sourceMode: 'story_engine',
      playerActionText: trimmed,
    },
  ];

  // Keep scripted chapter choices if still in story node, else fresh explore choices
  const scriptedNode = STORY_NODES[state.currentSceneId];
  const remainingScripted = scriptedNode
    ? scriptedNode.choices.filter((c) => !state.usedChoiceIds.includes(c.id))
    : [];
  state.currentChoices =
    remainingScripted.length > 0 ? remainingScripted : generateFreeExploreChoices(state);

  return validateStateConsistency(state);
}

export function attendAcademicSubject(
  prevState: GameState,
  subjectId: SubjectId,
  mode: 'lesson' | 'homework' | 'practice'
): { state: GameState; summary: string } {
  if (prevState.currentChapter < 5 || !prevState.player) {
    return {
      state: prevState,
      summary: 'Các tiết học chính thức chỉ bắt đầu sau Lễ Phân Loại tại Đại Sảnh Đường.',
    };
  }

  const subject = prevState.skills[subjectId];
  if (!subject) return { state: prevState, summary: 'Môn học không hợp lệ.' };

  const xpGain = mode === 'lesson' ? 25 : mode === 'practice' ? 18 : 15;
  const newXp = subject.xp + xpGain;
  const newLevel = 1 + Math.floor(newXp / 50);

  const spellUnlocks: Record<SubjectId, string[]> = {
    charms: ['Lumos (Ánh sáng đầu đũa)', 'Wingardium Leviosa (Bay lơ lửng)', 'Alohomora (Mở khóa cơ bản)'],
    transfiguration: ['Biến que diêm thành kim', 'Biến cúc áo thành bọ cánh cứng'],
    potions: ['Thuốc Trị Mụn nhọt', 'Thuốc Chống Bùn Độc cơ bản'],
    herbology: ['Chăm sóc Bẫy Quỷ (Devil’s Snare)', 'Cắt tỉa Ngải cứu'],
    dada: ['Bùa phòng vệ tia lửa đỏ (Verdimillious)', 'Phản xạ né tia nguyền cơ bản'],
    history: ['Khảo cứu Cuộc nổi dậy Yêu tinh', 'Ký ức Bốn Nhà sáng lập'],
    astronomy: ['Bản đồ Sao mùa Thu 1991', 'Quan sát Quỹ đạo Sao Mộc'],
    flying: ['Triệu hồi chổi ("Lên!")', 'Giữ thăng bằng độ cao thấp'],
  };

  const availableSpells = spellUnlocks[subjectId] || [];
  const nextSpells = [...subject.learnedSpells];
  if (newLevel >= 2 && availableSpells[1] && !nextSpells.includes(availableSpells[1])) {
    nextSpells.push(availableSpells[1]);
  } else if (availableSpells[0] && !nextSpells.includes(availableSpells[0])) {
    nextSpells.push(availableSpells[0]);
  }

  const grade: typeof subject.grade =
    newXp >= 150 ? 'O' : newXp >= 90 ? 'E' : newXp >= 40 ? 'A' : 'P';

  let nextState: GameState = {
    ...prevState,
    skills: {
      ...prevState.skills,
      [subjectId]: {
        ...subject,
        level: newLevel,
        xp: newXp,
        grade,
        lessonsAttended: subject.lessonsAttended + (mode === 'lesson' ? 1 : 0),
        assignmentsDone: subject.assignmentsDone + (mode === 'homework' ? 1 : 0),
        learnedSpells: nextSpells,
      },
    },
    gameDate: advanceGameTime(prevState.gameDate, 1),
  };

  // House points reward on solid lesson performance
  let pointNote = '';
  if (mode === 'lesson' && nextState.house) {
    const delta = subjectId === 'potions' ? 2 : 5;
    nextState.housePoints = {
      ...nextState.housePoints,
      [nextState.house]: nextState.housePoints[nextState.house] + delta,
    };
    pointNote = ` Nhà ${nextState.house.toUpperCase()} được cộng ${delta} điểm.`;
  }

  const actionLabel =
    mode === 'lesson' ? 'tham dự tiết học' : mode === 'homework' ? 'hoàn thành bài tập' : 'luyện tập thực hành';
  const summary = `Bạn đã ${actionLabel} môn ${subject.name} cùng ${subject.professor} (+${xpGain} kinh nghiệm, cấp ${newLevel}).${pointNote}`;

  nextState.diary = [
    {
      id: `diary_acad_${Date.now()}`,
      day: nextState.gameDate.dayCount,
      dateLabel: formatDateLabel(nextState.gameDate),
      category: 'academic',
      title: `${subject.name}: ${actionLabel}`,
      detail: summary,
      locationId: 'classrooms',
    },
    ...nextState.diary,
  ];

  return { state: validateStateConsistency(nextState), summary };
}

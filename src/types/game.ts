export type HogwartsHouse = 'gryffindor' | 'slytherin' | 'ravenclaw' | 'hufflepuff';

export type BloodStatus = 'pureblood' | 'halfblood' | 'muggleborn';

export type Temperament = 'introvert' | 'extrovert' | 'ambivert';

export type TimeOfDay = 'morning' | 'noon' | 'afternoon' | 'evening' | 'night';

export type NpcMood =
  | 'neutral'
  | 'happy'
  | 'thoughtful'
  | 'shy'
  | 'angry'
  | 'surprised'
  | 'worried'
  | 'mysterious';

export interface WandInfo {
  wood: string;
  core: string;
  length: string;
  flexibility: string;
  description: string;
}

export interface PlayerProfile {
  id: string;
  createdAt: string;
  // Thông tin cơ bản
  fullName: string;
  gender: string;
  pronouns: string;
  birthDate: string;
  age: number;
  appearance: string;
  height: string;
  hairColor: string;
  eyeColor: string;
  distinguishingMarks: string;
  // Tính cách
  temperament: Temperament;
  strengths: string;
  weaknesses: string;
  virtues: string;
  flaws: string;
  fears: string;
  ambitions: string;
  coreValues: string;
  // Gia đình & xuất thân
  bloodStatus: BloodStatus;
  familyBackground: string;
  parentRelationship: string;
  siblings: string;
  familyTradition: string;
  // Quá khứ & bí mật
  childhood: string;
  keyExperiences: string;
  personalSecret: string;
  formativeEvents: string;
  hiddenTruth: string;
  // Đặc điểm phép thuật
  initialAptitude: string;
  favoriteMagicFields: string;
  specialAbility: string;
  magicWeakness: string;
  // Đũa phép (nhận ở Hẻm Xéo)
  wand: WandInfo | null;
}

export interface GameDate {
  day: number;
  month: number;
  year: number;
  weekday: string;
  timeOfDay: TimeOfDay;
  dayCount: number;
}

export interface RelationshipMetrics {
  affection: number;   // Thiện cảm (-100..100)
  trust: number;       // Lòng tin (-100..100)
  respect: number;     // Sự tôn trọng (-100..100)
  intimacy: number;    // Sự thân thiết (0..100)
  rivalry: number;     // Cạnh tranh (0..100)
  hostility: number;   // Thù địch (0..100)
  admiration: number;  // Ngưỡng mộ (0..100)
  attraction: number;  // Sức hấp dẫn (0..100)
}

export type RelationshipLabel =
  | 'stranger'
  | 'acquaintance'
  | 'friend'
  | 'close_friend'
  | 'rival'
  | 'competitor'
  | 'hostile'
  | 'admiring'
  | 'trusted'
  | 'distrusted'
  | 'romantic';

export interface NpcRelationship {
  npcId: string;
  met: boolean;
  label: RelationshipLabel;
  metrics: RelationshipMetrics;
  lastInteractionDay: number;
  interactionCount: number;
  sharedSecrets: string[];
  promisesKept: number;
  promisesBroken: number;
}

export type RomanceStage =
  | 'stranger'
  | 'acquaintance'
  | 'fond'
  | 'friend'
  | 'close_friend'
  | 'crush'
  | 'unrequited'
  | 'courting'
  | 'dating'
  | 'deep_love'
  | 'strained'
  | 'broken_up'
  | 'reconciled';

export interface RomanceLetter {
  id: string;
  fromNpcId: string;
  toPlayer: boolean;
  title: string;
  content: string;
  daySent: number;
  dateLabel: string;
  isMisdirected?: boolean;
}

export interface RomanceDateRecord {
  id: string;
  npcId: string;
  activity: string;
  locationId: string;
  day: number;
  outcome: 'warm' | 'awkward' | 'memorable' | 'tense';
  summary: string;
}

export interface RomanceEntry {
  npcId: string;
  eligible: boolean;
  stage: RomanceStage;
  playerInterested: boolean;
  npcSubtleSigns: string[];
  jealousyLevel: number;
  misunderstanding: string | null;
  rivalSuitorId: string | null;
  dates: RomanceDateRecord[];
  giftsGiven: string[];
  letters: RomanceLetter[];
  endedReason: string | null;
  specialEventsTriggered: string[];
}

export type MemoryCategory =
  | 'short_term'
  | 'long_term'
  | 'emotional'
  | 'relationship'
  | 'important_event';

export interface NPCMemoryItem {
  id: string;
  npcId: string;
  category: MemoryCategory;
  summary: string;
  gameDay: number;
  dateLabel: string;
  locationId: string;
  emotionalWeight: number; // -10..10
  tags: string[];
}

export type ItemCategory =
  | 'wand'
  | 'textbook'
  | 'robe'
  | 'uniform'
  | 'study_tool'
  | 'personal'
  | 'gift'
  | 'letter'
  | 'quest'
  | 'ingredient'
  | 'secret';

export interface InventoryItem {
  id: string;
  name: string;
  category: ItemCategory;
  description: string;
  quantity: number;
  usable: boolean;
  equipped: boolean;
  source: string;
  iconType: string;
}

export type QuestType =
  | 'main'
  | 'side'
  | 'academic'
  | 'personal'
  | 'friendship'
  | 'romance'
  | 'exploration'
  | 'secret';

export interface QuestObjective {
  id: string;
  text: string;
  done: boolean;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  type: QuestType;
  status: 'locked' | 'active' | 'completed' | 'failed';
  objectives: QuestObjective[];
  rewardText: string;
  consequenceText: string;
}

export type SubjectId =
  | 'charms'
  | 'transfiguration'
  | 'potions'
  | 'herbology'
  | 'dada'
  | 'history'
  | 'astronomy'
  | 'flying';

export interface SubjectProgress {
  id: SubjectId;
  name: string;
  professor: string;
  level: number;
  xp: number;
  grade: 'O' | 'E' | 'A' | 'P' | 'D' | 'T' | 'Chưa xếp loại';
  lessonsAttended: number;
  assignmentsDone: number;
  learnedSpells: string[];
}

export type HousePointsMap = Record<HogwartsHouse, number>;

export interface SceneChoice {
  id: string;
  text: string;
  intent: string;
  nextSceneId?: string;
  requiresFlag?: string;
  excludesFlag?: string;
}

export interface DialogueTurn {
  id: string;
  speaker: string;
  speakerNpcId?: string;
  mood: NpcMood;
  text: string;
  timestamp: string;
  sourceMode: 'story_engine' | 'ai_gemini';
  playerActionText?: string;
}

export interface DiaryEntry {
  id: string;
  day: number;
  dateLabel: string;
  category: 'story' | 'relationship' | 'romance' | 'academic' | 'item' | 'secret' | 'choice';
  title: string;
  detail: string;
  locationId: string;
}

export interface PendingEvent {
  id: string;
  triggerDay: number;
  title: string;
  description: string;
  npcId?: string;
  type: 'letter' | 'invitation' | 'rumor' | 'consequence' | 'canon_milestone';
  resolved: boolean;
}

export interface GameSettings {
  aiEnabled: boolean;
  soundEnabled: boolean;
  connectionStatus: 'untested' | 'connected' | 'fallback' | 'error';
  lastConnectionMessage: string;
}

export interface GameState {
  version: number;
  profileLocked: boolean;
  player: PlayerProfile | null;
  house: HogwartsHouse | null;
  sortingCompleted: boolean;
  sortingMonologue: string;
  currentChapter: number;
  currentSceneId: string;
  currentLocation: string;
  activeNpcId: string | null;
  gameDate: GameDate;
  inventory: InventoryItem[];
  relationships: Record<string, NpcRelationship>;
  romance: Record<string, RomanceEntry>;
  npcMemories: Record<string, NPCMemoryItem[]>;
  quests: Quest[];
  skills: Record<SubjectId, SubjectProgress>;
  housePoints: HousePointsMap;
  storyFlags: Record<string, boolean | string | number>;
  eventHistory: string[];
  pendingEvents: PendingEvent[];
  diary: DiaryEntry[];
  dialogueLog: DialogueTurn[];
  currentChoices: SceneChoice[];
  usedChoiceIds: string[];
  canonTimelineStatus: 'canon' | 'minor_divergence';
  settings: GameSettings;
}

export interface SaveSlotMetadata {
  slotId: string;
  label: string;
  savedAt: string;
  playerName: string;
  house: HogwartsHouse | null;
  chapter: number;
  locationName: string;
  dateLabel: string;
}

export interface SaveSlotRecord {
  meta: SaveSlotMetadata;
  state: GameState;
}

export type GameTabId =
  | 'story'
  | 'profile'
  | 'relationships'
  | 'romance'
  | 'inventory'
  | 'map'
  | 'quests'
  | 'academics'
  | 'diary'
  | 'save_load'
  | 'settings';

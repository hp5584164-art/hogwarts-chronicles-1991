import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Award,
  Backpack,
  BookMarked,
  BookOpen,
  Compass,
  Heart,
  Map as MapIcon,
  Save,
  ScrollText,
  Settings,
  User,
  Users,
} from 'lucide-react';
import { CharacterCreation } from './components/CharacterCreation';
import { SortingCeremony } from './components/SortingCeremony';
import { StoryStage } from './components/StoryStage';
import { AcademicsTab } from './components/tabs/AcademicsTab';
import { DiaryTab } from './components/tabs/DiaryTab';
import { InventoryTab } from './components/tabs/InventoryTab';
import { MapTab } from './components/tabs/MapTab';
import { ProfileTab } from './components/tabs/ProfileTab';
import { QuestsTab } from './components/tabs/QuestsTab';
import { RelationshipsTab } from './components/tabs/RelationshipsTab';
import { RomanceTab } from './components/tabs/RomanceTab';
import { SaveLoadTab } from './components/tabs/SaveLoadTab';
import { SettingsTab } from './components/tabs/SettingsTab';
import { STORY_NODES } from './data/chapters';
import { LOCATIONS } from './data/locations';
import { NPCS } from './data/npcs';
import { HOUSE_INFO } from './data/sortingQuiz';
import { runAiInteraction } from './services/aiClient';
import { addNpcMemory, formatDateLabel } from './services/npcMemoryManager';
import { performDateActivity, updateRelationshipMetrics } from './services/romanceManager';
import { playChime } from './services/soundEffects';
import {
  deleteSaveSlot,
  listSaveSlots,
  loadGameFromSlot,
  parseImportedSave,
  saveGameToSlot,
} from './services/storageManager';
import {
  attendAcademicSubject,
  completeQuestObjective,
  createInitialGameState,
  processStoryChoice,
  validateStateConsistency,
} from './services/storyEngine';
import type {
  GameState,
  GameTabId,
  HogwartsHouse,
  PlayerProfile,
  SaveSlotRecord,
  SceneChoice,
  SubjectId,
} from './types/game';

const TABS: { id: GameTabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'story', label: 'Câu chuyện', icon: BookOpen },
  { id: 'profile', label: 'Hồ sơ', icon: User },
  { id: 'relationships', label: 'Quan hệ', icon: Users },
  { id: 'romance', label: 'Romance', icon: Heart },
  { id: 'inventory', label: 'Túi đồ', icon: Backpack },
  { id: 'map', label: 'Bản đồ', icon: MapIcon },
  { id: 'quests', label: 'Nhiệm vụ', icon: ScrollText },
  { id: 'academics', label: 'Học tập', icon: Award },
  { id: 'diary', label: 'Nhật ký', icon: BookMarked },
  { id: 'save_load', label: 'Lưu/Tải', icon: Save },
  { id: 'settings', label: 'Cài đặt', icon: Settings },
];

export default function App() {
  const [savedSlots, setSavedSlots] = useState<Record<string, SaveSlotRecord>>(() => listSaveSlots());
  const [gameState, setGameState] = useState<GameState | null>(() => {
    // Automatically restore autosave on page reload so player never loses progress
    const loaded = loadGameFromSlot('autosave');
    if (loaded.ok && loaded.state) {
      return validateStateConsistency(loaded.state);
    }
    return null;
  });

  const [activeTab, setActiveTab] = useState<GameTabId>('story');
  const [showSortingCeremony, setShowSortingCeremony] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [toast, setToast] = useState<{ id: number; text: string; tone: 'info' | 'warning' } | null>(null);

  // Action lock ref prevents rapid double-clicks from duplicating actions
  const actionLockRef = useRef(false);

  const showToast = useCallback((text: string, tone: 'info' | 'warning' = 'info') => {
    const id = Date.now();
    setToast({ id, text, tone });
    setTimeout(() => {
      setToast((curr) => (curr && curr.id === id ? null : curr));
    }, 5200);
  }, []);

  const commitState = useCallback(
    (nextState: GameState, skipAutosave = false) => {
      const validated = validateStateConsistency(nextState);
      setGameState(validated);
      if (!skipAutosave && validated.player) {
        const res = saveGameToSlot('autosave', validated);
        setSavedSlots(res.slots);
      }
    },
    []
  );

  // Sync toast if autosave failed
  useEffect(() => {
    if (gameState && gameState.player && !savedSlots.autosave) {
      const res = saveGameToSlot('autosave', gameState);
      setSavedSlots(res.slots);
    }
  }, [gameState, savedSlots.autosave]);

  const handleCreateCharacter = (profile: PlayerProfile) => {
    const initial = createInitialGameState(profile);
    playChime('page', initial.settings.soundEnabled);
    commitState(initial);
    setActiveTab('story');
    showToast(`Chào mừng ${profile.fullName} đến với năm học 1991.`);
  };

  const handleLoadSlot = (slotId: string) => {
    const res = loadGameFromSlot(slotId);
    if (res.ok && res.state) {
      playChime('page', res.state.settings?.soundEnabled ?? true);
      setGameState(validateStateConsistency(res.state));
      setShowSortingCeremony(false);
      setActiveTab('story');
      showToast(res.message);
    } else {
      showToast(res.message, 'warning');
    }
  };

  const handleSelectChoice = async (choice: SceneChoice) => {
    if (!gameState || actionLockRef.current || isProcessing) return;
    actionLockRef.current = true;
    setIsProcessing(true);

    try {
      playChime('page', gameState.settings.soundEnabled);
      const outcome = processStoryChoice(gameState, choice);
      commitState(outcome.state);
      if (outcome.toastMessage) {
        showToast(outcome.toastMessage);
      }
      if (outcome.triggerSortingCeremony) {
        setShowSortingCeremony(true);
      }
    } finally {
      actionLockRef.current = false;
      setIsProcessing(false);
    }
  };

  const handleSubmitFreeAction = async (text: string) => {
    if (!gameState || actionLockRef.current || isProcessing) return;
    actionLockRef.current = true;
    setIsProcessing(true);

    try {
      const result = await runAiInteraction(gameState, text, true);
      playChime('page', result.state.settings.soundEnabled);
      commitState(result.state);
      if (result.notice) {
        showToast(result.notice, 'warning');
      }
    } finally {
      actionLockRef.current = false;
      setIsProcessing(false);
    }
  };

  const handleCompleteSorting = (house: HogwartsHouse, monologue: string) => {
    if (!gameState) return;
    const feastNode = STORY_NODES.ch4_post_sorting_feast;
    const nextState: GameState = {
      ...gameState,
      house,
      sortingCompleted: true,
      sortingMonologue: monologue,
      currentSceneId: feastNode.id,
      currentLocation: 'great_hall',
      housePoints: {
        ...gameState.housePoints,
        [house]: gameState.housePoints[house] + 10,
      },
      quests: completeQuestObjective(gameState.quests, 'quest_ch1_arrival', 'obj_sorting'),
      diary: [
        {
          id: `diary_sort_${Date.now()}`,
          day: gameState.gameDate.dayCount,
          dateLabel: formatDateLabel(gameState.gameDate),
          category: 'story',
          title: `Lễ Phân Loại: Nhà ${HOUSE_INFO[house].name}`,
          detail: monologue,
          locationId: 'great_hall',
        },
        ...gameState.diary,
      ],
    };

    const feastNarrative = feastNode.buildNarrative(nextState);
    nextState.dialogueLog = [
      ...nextState.dialogueLog,
      {
        id: `turn_${Date.now()}`,
        speaker: feastNode.speaker,
        speakerNpcId: feastNode.speakerNpcId,
        mood: 'happy',
        text: feastNarrative,
        timestamp: new Date().toISOString(),
        sourceMode: 'story_engine',
        playerActionText: 'Đội Chiếc Mũ Phân Loại lên đầu',
      },
    ];
    nextState.currentChoices = feastNode.choices.map((c) => ({ ...c }));

    setShowSortingCeremony(false);
    commitState(nextState);
    showToast(`Chiếc Mũ Phân Loại đã gọi tên Nhà ${HOUSE_INFO[house].name}! (+10 điểm Nhà)`);
  };

  const handleTravel = (locationId: string) => {
    if (!gameState) return;
    const loc = LOCATIONS[locationId];
    if (!loc) return;
    const access = loc.accessCheck ? loc.accessCheck(gameState) : { allowed: true };
    if (!access.allowed) {
      showToast(access.reason || 'Không thể tới địa điểm này lúc này.', 'warning');
      return;
    }

    playChime('page', gameState.settings.soundEnabled);
    let next: GameState = {
      ...gameState,
      currentLocation: locationId,
      activeNpcId: null,
      dialogueLog: [
        ...gameState.dialogueLog,
        {
          id: `turn_move_${Date.now()}`,
          speaker: 'Người dẫn chuyện',
          mood: 'neutral',
          text: `Bạn di chuyển tới ${loc.name}. ${loc.description}`,
          timestamp: new Date().toISOString(),
          sourceMode: 'story_engine',
        },
      ],
    };
    if (locationId === 'library' && next.currentChapter >= 5) {
      next.quests = completeQuestObjective(next.quests, 'quest_first_week', 'obj_library');
    }
    commitState(next);
    setActiveTab('story');
    showToast(`Đã đến ${loc.name}.`);
  };

  const handleAttendSubject = (subjectId: SubjectId, mode: 'lesson' | 'homework' | 'practice') => {
    if (!gameState) return;
    const res = attendAcademicSubject(gameState, subjectId, mode);
    playChime('spell', gameState.settings.soundEnabled);
    commitState(res.state);
    showToast(res.summary);
  };

  const handleUseItem = (itemId: string) => {
    if (!gameState) return;
    const item = gameState.inventory.find((i) => i.id === itemId);
    if (!item) return;

    playChime('spell', gameState.settings.soundEnabled);
    let msg = `Bạn xem xét kỹ "${item.name}": ${item.description}`;
    let nextState = { ...gameState };

    if (item.id === 'item_secret_parchment') {
      nextState.storyFlags = { ...nextState.storyFlags, discovered_room_of_requirement: true };
      msg = 'Trang nhật ký 1978 nhắc tới bức thảm Barnabas ở tầng Bảy — Phòng Cần Thiết đã được đánh dấu trên Bản đồ!';
    }
    showToast(msg);
    commitState(nextState);
  };

  const handleGiftItem = (itemId: string, npcId: string) => {
    if (!gameState) return;
    const item = gameState.inventory.find((i) => i.id === itemId);
    const npc = NPCS[npcId];
    if (!item || !npc) return;

    const nextInventory = gameState.inventory
      .map((i) => (i.id === itemId ? { ...i, quantity: i.quantity - 1 } : i))
      .filter((i) => i.quantity > 0);

    let nextState = updateRelationshipMetrics(
      { ...gameState, inventory: nextInventory },
      npcId,
      { affection: 8, trust: 5, intimacy: 4 }
    );

    nextState.npcMemories = addNpcMemory(
      nextState.npcMemories,
      npcId,
      'emotional',
      `${gameState.player?.fullName} đã tặng mình món quà "${item.name}".`,
      gameState.gameDate,
      gameState.currentLocation,
      5,
      ['quà tặng']
    );

    if (nextState.romance[npcId]) {
      nextState.romance = {
        ...nextState.romance,
        [npcId]: {
          ...nextState.romance[npcId],
          giftsGiven: [item.name, ...nextState.romance[npcId].giftsGiven],
        },
      };
    }

    nextState.diary = [
      {
        id: `diary_gift_${Date.now()}`,
        day: gameState.gameDate.dayCount,
        dateLabel: formatDateLabel(gameState.gameDate),
        category: 'relationship',
        title: `Tặng ${item.name} cho ${npc.name}`,
        detail: `${npc.name} đón nhận món quà và ghi nhớ thiện ý của bạn.`,
        locationId: gameState.currentLocation,
      },
      ...nextState.diary,
    ];

    playChime('page', gameState.settings.soundEnabled);
    commitState(nextState);
    showToast(`Đã tặng "${item.name}" cho ${npc.name} (+8 Thiện cảm).`);
  };

  const handleStartDate = (npcId: string, activityId: string) => {
    if (!gameState) return;
    const res = performDateActivity(gameState, npcId, activityId);
    playChime('page', gameState.settings.soundEnabled);
    commitState(res.state);
    showToast(res.summary, res.outcome === 'tense' || res.outcome === 'awkward' ? 'warning' : 'info');
  };

  const handleToggleInterest = (npcId: string) => {
    if (!gameState || !gameState.romance[npcId]) return;
    const curr = gameState.romance[npcId];
    commitState({
      ...gameState,
      romance: {
        ...gameState.romance,
        [npcId]: { ...curr, playerInterested: !curr.playerInterested },
      },
    });
  };

  const handleStartConversationFromTab = (npcId: string) => {
    if (!gameState) return;
    const npc = NPCS[npcId];
    if (!npc) return;
    commitState({
      ...gameState,
      activeNpcId: npcId,
    });
    setActiveTab('story');
    showToast(`Đã hướng sự chú ý tới ${npc.name} trong khung cảnh.`);
  };

  // Screen 1: Character Creation (Blank Initial Form)
  if (!gameState || !gameState.player) {
    return (
      <CharacterCreation
        onStartGame={handleCreateCharacter}
        savedSlots={savedSlots}
        onLoadSlot={handleLoadSlot}
      />
    );
  }

  // Screen 2: Interactive Sorting Quiz & Hat Ceremony
  if (showSortingCeremony && !gameState.sortingCompleted) {
    return (
      <SortingCeremony
        player={gameState.player}
        soundEnabled={gameState.settings.soundEnabled}
        onCompleteSorting={handleCompleteSorting}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0A09] text-[#EAE0D0]">
      {/* 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#C59B27]/20 bg-[#0B0A09]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 md:px-6">
          <button
            type="button"
            onClick={() => setActiveTab('story')}
            className="shrink-0 whitespace-nowrap font-display text-base font-bold tracking-wide text-[#F5ECD8] md:text-lg"
          >
            Biên Niên Sử Hogwarts
          </button>

          <div className="hidden items-center gap-3 text-xs text-[#C9BDA9] md:flex">
            <span>{gameState.player.fullName}</span>
            <span aria-hidden="true">·</span>
            <span>
              {gameState.house ? HOUSE_INFO[gameState.house].name : 'Chưa Phân Loại'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">Chương {gameState.currentChapter}</span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const res = saveGameToSlot('slot_1', gameState);
                setSavedSlots(res.slots);
                playChime('save', gameState.settings.soundEnabled);
                showToast(res.message, res.ok ? 'info' : 'warning');
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#C59B27] px-3.5 py-1.5 text-xs font-semibold text-[#0B0A09] transition-colors hover:bg-[#E0BA53]"
            >
              <Save className="h-3.5 w-3.5" />
              Lưu nhanh
            </button>
          </div>
        </div>

        {/* Navigation Tab Bar */}
        <nav className="border-t border-[#C59B27]/12 bg-[#12100E]">
          <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-3 py-1.5 md:px-6">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#C59B27]/20 text-[#F5ECD8]'
                      : 'text-[#A99E8D] hover:bg-[#1B1814] hover:text-[#EAE0D0]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Toast Feedback */}
      {toast && (
        <div className="mx-auto mt-4 max-w-7xl px-4 md:px-6">
          <div
            role="status"
            className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
              toast.tone === 'warning'
                ? 'border-[#D97706]/50 bg-[#451A03]/45 text-[#FDE68A]'
                : 'border-[#C59B27]/40 bg-[#1B1814] text-[#F5ECD8]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Compass className="h-4 w-4 shrink-0 text-[#E0BA53]" />
              <span>{toast.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-xs text-[#A99E8D] hover:text-white"
            >
              Đóng
            </button>
          </div>
        </div>
      )}

      {/* Main Content Viewport */}
      <main className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-8">
        {activeTab === 'story' && (
          <StoryStage
            state={gameState}
            isProcessing={isProcessing}
            onSelectChoice={handleSelectChoice}
            onSubmitFreeAction={handleSubmitFreeAction}
            onSelectNpc={(npcId) => commitState({ ...gameState, activeNpcId: npcId }, true)}
          />
        )}
        {activeTab === 'profile' && (
          <ProfileTab
            state={gameState}
            onResetToCreateNew={() => {
              setGameState(null);
              setShowSortingCeremony(false);
              setActiveTab('story');
            }}
          />
        )}
        {activeTab === 'relationships' && (
          <RelationshipsTab
            state={gameState}
            onStartConversation={handleStartConversationFromTab}
          />
        )}
        {activeTab === 'romance' && (
          <RomanceTab
            state={gameState}
            onStartDate={handleStartDate}
            onToggleInterest={handleToggleInterest}
          />
        )}
        {activeTab === 'inventory' && (
          <InventoryTab
            state={gameState}
            onUseItem={handleUseItem}
            onGiftItem={handleGiftItem}
          />
        )}
        {activeTab === 'map' && <MapTab state={gameState} onTravel={handleTravel} />}
        {activeTab === 'quests' && <QuestsTab state={gameState} />}
        {activeTab === 'academics' && (
          <AcademicsTab state={gameState} onAttendSubject={handleAttendSubject} />
        )}
        {activeTab === 'diary' && <DiaryTab state={gameState} />}
        {activeTab === 'save_load' && (
          <SaveLoadTab
            state={gameState}
            savedSlots={savedSlots}
            onSaveToSlot={(slotId) => {
              const res = saveGameToSlot(slotId, gameState);
              setSavedSlots(res.slots);
              playChime('save', gameState.settings.soundEnabled);
              showToast(res.message, res.ok ? 'info' : 'warning');
            }}
            onLoadFromSlot={handleLoadSlot}
            onDeleteSlot={(slotId) => {
              const updated = deleteSaveSlot(slotId);
              setSavedSlots(updated);
              showToast('Đã xóa ô lưu.');
            }}
            onImportJson={(jsonText) => {
              const parsed = parseImportedSave(jsonText);
              if (parsed.ok && parsed.state) {
                commitState(parsed.state);
                setActiveTab('story');
                showToast(parsed.message);
              } else {
                showToast(parsed.message, 'warning');
              }
            }}
          />
        )}
        {activeTab === 'settings' && (
          <SettingsTab
            state={gameState}
            onUpdateSettings={(partial) =>
              commitState({
                ...gameState,
                settings: { ...gameState.settings, ...partial },
              })
            }
          />
        )}
      </main>
    </div>
  );
}

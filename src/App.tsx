import React, { useState, useRef } from 'react';
import { Sparkles, Settings } from 'lucide-react';
import { useRoutineClock } from './hooks/useRoutineClock';
import { useAppStorage } from './hooks/useAppStorage';
import { getRoutineItemImage } from './data/defaultRoutines';
import { FeedbackMessage, KidProfile, RoutineCatalogItem, CollectibleToken } from './types/routine';
import {
  createEncouragementFeedback,
  playSoftPop,
  playSuccessChime,
  speakEncouragement,
  stopSpeech,
} from './utils/soundAndSpeech';
import { triggerTaskCompletedCelebration } from './utils/celebrationEffects';
import { Header } from './components/Header';
import { ProfileSelector } from './components/ProfileSelector';
import { RoutineCard } from './components/RoutineCard';
import { CelebrationToast } from './components/CelebrationToast';
import { AllDoneModal } from './components/AllDoneModal';
import { ParentGateModal } from './components/ParentGateModal';
import { EditModeModal } from './components/EditModeModal';
import { TokenUnlockedModal } from './components/TokenUnlockedModal';
import { TokenCollectionModal } from './components/TokenCollectionModal';
import {
  TaskCelebrationOverlay,
  CelebrationKind,
  ALL_CELEBRATION_KINDS,
} from './components/TaskCelebrationOverlay';

export const App: React.FC = () => {
  const {
    systemTimeOfDay,
    activeTimeOfDay,
    activePeriodKey,
    formattedTime,
    nextTransitionLabel,
    setManualTimeOfDay,
    isManualOverride,
  } = useRoutineClock();

  const {
    kids,
    activeKid,
    selectedKidId,
    setSelectedKidId,
    allCatalogItems,
    getCompletedItemIds,
    setItemCompleted,
    resetKidPeriodProgress,
    addOrUpdateKid,
    deleteKid,
    addCustomCatalogItem,
    soundEnabled,
    setSoundEnabled,
    voiceEnabled,
    setVoiceEnabled,
    parentPin,
    setParentPin,
    kidStats,
    getKidTokenInfo,
    setKidStarCount,
    toggleKidToken,
    resetKidTokenStats,
  } = useAppStorage();

  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);
  const [showAllDoneModal, setShowAllDoneModal] = useState(false);
  const [showParentGate, setShowParentGate] = useState(false);
  const [showEditMode, setShowEditMode] = useState(false);
  const [showTokenCollection, setShowTokenCollection] = useState(false);
  const [newlyUnlockedToken, setNewlyUnlockedToken] = useState<CollectibleToken | null>(null);
  const [activeCelebration, setActiveCelebration] = useState<{
    id: number;
    kind: CelebrationKind;
  } | null>(null);
  const lastCelebrationKindRef = useRef<CelebrationKind | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const isMorning = activeTimeOfDay === 'morning';

  // Active routine items for the currently selected kid and time of day
  const activeItemIds =
    activeTimeOfDay === 'morning'
      ? activeKid.morningItemIds
      : activeKid.eveningItemIds;

  const activeRoutineItems: RoutineCatalogItem[] = activeItemIds
    .map((id) => allCatalogItems.find((item) => item.id === id))
    .filter((item): item is RoutineCatalogItem => Boolean(item))
    .map((item) => ({
      ...item,
      imageUrl: getRoutineItemImage(item, activeKid.gender),
    }));

  const completedIds = getCompletedItemIds(activePeriodKey, activeKid.id);

  // Determine the first uncompleted item ("Up Next!")
  const firstUncompletedItem = activeRoutineItems.find(
    (item) => !completedIds.includes(item.id)
  );

  const getKidProgress = (kid: KidProfile) => {
    const ids =
      activeTimeOfDay === 'morning' ? kid.morningItemIds : kid.eveningItemIds;
    const validIds = ids.filter((id) =>
      allCatalogItems.some((item) => item.id === id)
    );
    const kidDoneIds = getCompletedItemIds(activePeriodKey, kid.id);
    const done = validIds.filter((id) => kidDoneIds.includes(id)).length;
    return { completed: done, total: validIds.length };
  };

  const activeKidTokenInfo = getKidTokenInfo(activeKid.id);

  const handleToggleRoutineItem = (
    item: RoutineCatalogItem,
    nextCompleted: boolean,
    cardRect?: DOMRect | null
  ) => {
    const unlockedToken = setItemCompleted(
      activePeriodKey,
      activeKid.id,
      item.id,
      nextCompleted
    );

    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }

    if (!nextCompleted) {
      if (soundEnabled) playSoftPop();
      setFeedback(null);
      return;
    }

    // If this completed task unlocked a new 15-task milestone token, celebrate it!
    if (unlockedToken) {
      window.setTimeout(() => {
        setNewlyUnlockedToken(unlockedToken);
      }, 750);
    }

    // Compute remaining uncompleted items after checking this item
    const nextCompletedSet = new Set([...completedIds, item.id]);
    const remainingItems = activeRoutineItems.filter(
      (r) => !nextCompletedSet.has(r.id)
    );
    const isAllFinished = remainingItems.length === 0;

    // Dynamic celebration animations: pick a completely different animation from previous!
    let chosenKind: CelebrationKind | undefined;
    if (!isAllFinished) {
      const availableKinds = ALL_CELEBRATION_KINDS.filter(
        (k) => k !== lastCelebrationKindRef.current
      );
      chosenKind =
        availableKinds[Math.floor(Math.random() * availableKinds.length)];
      lastCelebrationKindRef.current = chosenKind;

      setActiveCelebration({
        id: Date.now(),
        kind: chosenKind,
      });

      // Only trigger canvas confetti if the chosen celebration is confetti
      if (chosenKind === 'confetti') {
        triggerTaskCompletedCelebration(cardRect);
      }
    }

    if (soundEnabled) {
      playSuccessChime(isAllFinished, chosenKind);
    }

    const message = createEncouragementFeedback(
      activeKid.name,
      item,
      remainingItems
    );
    setFeedback(message);

    if (voiceEnabled) {
      speakEncouragement(`${message.headline}. ${message.subtext}`);
    }

    if (isAllFinished) {
      window.setTimeout(() => {
        setShowAllDoneModal(true);
      }, 450);
    }

    toastTimerRef.current = window.setTimeout(() => {
      setFeedback(null);
    }, 6500);
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-500 pb-24 ${
        isMorning
          ? 'bg-gradient-to-b from-[#FFFDF7] via-[#FFF9EC] to-[#F4FBF7] text-slate-800'
          : 'bg-gradient-to-b from-[#17153B] via-[#1E1B4B] to-[#2E236C] text-indigo-50'
      }`}
    >
      {/* Compact Top App Bar */}
      <Header
        activeTimeOfDay={activeTimeOfDay}
        systemTimeOfDay={systemTimeOfDay}
        formattedTime={formattedTime}
        nextTransitionLabel={nextTransitionLabel}
        isManualOverride={isManualOverride}
        onSelectTimeOfDay={setManualTimeOfDay}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        voiceEnabled={voiceEnabled}
        onToggleVoice={() => {
          setVoiceEnabled((prev) => {
            const next = !prev;
            if (next) {
              speakEncouragement('Voice encouragement is on!');
            } else {
              stopSpeech();
            }
            return next;
          });
        }}
        onOpenEditMode={() => setShowParentGate(true)}
      />

      {/* Compact Kid Profile Switcher + Slim Progress Bar */}
      <ProfileSelector
        kids={kids}
        activeKidId={activeKid.id}
        activeTimeOfDay={activeTimeOfDay}
        getKidProgress={getKidProgress}
        onSelectKid={(id) => {
          setSelectedKidId(id);
          setFeedback(null);
        }}
        onAddKidClick={() => setShowParentGate(true)}
        onResetActiveKid={() => {
          resetKidPeriodProgress(activePeriodKey, activeKid.id);
          setFeedback(null);
        }}
        onCelebrateClick={() => setShowAllDoneModal(true)}
        onOpenTreasureBox={() => setShowTokenCollection(true)}
        unlockedTokensCount={activeKidTokenInfo.unlockedCount}
      />

      {/* Main Kid Routine Board — Dense multi-column grid so 6+ items are visible at once */}
      <main className="w-full px-3 pt-2">
        {activeRoutineItems.length === 0 ? (
          <div
            className={`rounded-3xl p-8 text-center border-2 border-dashed ${
              isMorning
                ? 'bg-white/80 border-amber-300 text-slate-700'
                : 'bg-indigo-950/60 border-indigo-700 text-indigo-200'
            }`}
          >
            <Sparkles className="w-8 h-8 mx-auto mb-2 text-amber-400" />
            <h3 className="text-lg font-bold font-display mb-1">
              No routine items added yet!
            </h3>
            <p className="text-xs sm:text-sm mb-3">
              Open Parent Edit Mode to pick tasks from the pre-defined routine
              list for {activeKid.name}.
            </p>
            <button
              type="button"
              onClick={() => setShowParentGate(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold text-xs cursor-pointer"
            >
              <Settings className="w-4 h-4" />
              <span>Customize {activeKid.name}&apos;s Routine</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-3">
            {activeRoutineItems.map((item, idx) => {
              const isCompleted = completedIds.includes(item.id);
              const isNextUp =
                !isCompleted && firstUncompletedItem?.id === item.id;

              return (
                <RoutineCard
                  key={item.id}
                  item={item}
                  stepNumber={idx + 1}
                  isCompleted={isCompleted}
                  isNextUp={isNextUp}
                  activeTimeOfDay={activeTimeOfDay}
                  onToggle={handleToggleRoutineItem}
                />
              );
            })}
          </div>
        )}
      </main>

      {/* Dynamic Screen Celebration Animations (Rocket, Balloons, Stars, Stamp, Rainbow, Confetti) */}
      <TaskCelebrationOverlay
        celebration={activeCelebration}
        onFinished={() => setActiveCelebration(null)}
      />

      {/* Positive Feedback & "Next Task" Encouragement Toast */}
      <CelebrationToast
        feedback={feedback}
        onDismiss={() => setFeedback(null)}
      />

      {/* Grand Finale All-Done Modal */}
      <AllDoneModal
        isOpen={showAllDoneModal}
        kid={activeKid}
        activeTimeOfDay={activeTimeOfDay}
        onClose={() => setShowAllDoneModal(false)}
        onResetRoutine={() =>
          resetKidPeriodProgress(activePeriodKey, activeKid.id)
        }
        onOpenTreasureBox={() => setShowTokenCollection(true)}
      />

      {/* 15-Task Milestone Token Unlocked Celebration Modal */}
      <TokenUnlockedModal
        token={newlyUnlockedToken}
        kid={activeKid}
        soundEnabled={soundEnabled}
        voiceEnabled={voiceEnabled}
        onClose={() => setNewlyUnlockedToken(null)}
        onOpenCollection={() => setShowTokenCollection(true)}
      />

      {/* Kid's Treasure Box / Token Collection Modal */}
      <TokenCollectionModal
        isOpen={showTokenCollection}
        kid={activeKid}
        totalTasksCompleted={activeKidTokenInfo.totalTasksCompleted}
        unlockedTokenIds={kidStats[activeKid.id]?.unlockedTokenIds ?? []}
        soundEnabled={soundEnabled}
        voiceEnabled={voiceEnabled}
        onClose={() => setShowTokenCollection(false)}
      />

      {/* Kid-Proof Parent Gate before entering Edit Mode */}
      <ParentGateModal
        isOpen={showParentGate}
        savedPin={parentPin}
        onSetPin={setParentPin}
        onClose={() => setShowParentGate(false)}
        onUnlocked={() => {
          setShowParentGate(false);
          setShowEditMode(true);
        }}
      />

      {/* Full Parent Edit Mode Modal */}
      <EditModeModal
        isOpen={showEditMode}
        kids={kids}
        initialSelectedKidId={selectedKidId}
        allCatalogItems={allCatalogItems}
        kidStats={kidStats}
        onClose={() => setShowEditMode(false)}
        onSaveKid={addOrUpdateKid}
        onDeleteKid={deleteKid}
        onAddCustomCatalogItem={addCustomCatalogItem}
        onResetKidProgress={(kidId) =>
          resetKidPeriodProgress(activePeriodKey, kidId)
        }
        onSetKidStarCount={setKidStarCount}
        onToggleKidToken={toggleKidToken}
        onResetKidTokens={resetKidTokenStats}
        onChangeParentPin={setParentPin}
      />
    </div>
  );
};

export default App;

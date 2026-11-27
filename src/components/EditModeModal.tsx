import React, { useState } from 'react';
import {
  X,
  Camera,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Sun,
  Moon,
  Check,
  Sparkles,
  RotateCcw,
  UserPlus,
  Star,
  Gift,
  KeyRound,
} from 'lucide-react';
import {
  KidProfile,
  KidThemeColor,
  RoutineCatalogItem,
  RoutineCategory,
  RoutineTimeOfDay,
  KidTokenStats,
} from '../types/routine';
import {
  DEFAULT_AVATAR_PRESETS,
  DEFAULT_EVENING_ITEM_IDS,
  DEFAULT_MORNING_ITEM_IDS,
  getRoutineItemImage,
  KID_THEME_PALETTES,
} from '../data/defaultRoutines';
import { COLLECTIBLE_TOKENS } from '../data/collectibleTokens';
import { CameraModal } from './CameraModal';

interface EditModeModalProps {
  isOpen: boolean;
  kids: KidProfile[];
  initialSelectedKidId: string;
  allCatalogItems: RoutineCatalogItem[];
  kidStats: Record<string, KidTokenStats>;
  onClose: () => void;
  onSaveKid: (kid: KidProfile) => void;
  onDeleteKid: (kidId: string) => void;
  onAddCustomCatalogItem: (item: RoutineCatalogItem) => void;
  onResetKidProgress: (kidId: string) => void;
  onSetKidStarCount: (kidId: string, count: number) => void;
  onToggleKidToken: (kidId: string, tokenId: string) => void;
  onResetKidTokens: (kidId: string) => void;
  onChangeParentPin: (newPin: string) => void;
}

export const EditModeModal: React.FC<EditModeModalProps> = ({
  isOpen,
  kids,
  initialSelectedKidId,
  allCatalogItems,
  kidStats,
  onClose,
  onSaveKid,
  onDeleteKid,
  onAddCustomCatalogItem,
  onResetKidProgress,
  onSetKidStarCount,
  onToggleKidToken,
  onResetKidTokens,
  onChangeParentPin,
}) => {
  const [editingKidId, setEditingKidId] = useState<string>(
    initialSelectedKidId || kids[0]?.id || ''
  );
  const [routineTab, setRoutineTab] = useState<RoutineTimeOfDay>('morning');
  const [cameraModalTarget, setCameraModalTarget] = useState<
    'kid-avatar' | 'custom-item' | null
  >(null);
  const [customStars, setCustomStars] = useState('');
  const [newParentPin, setNewParentPin] = useState('');
  const [pinSavedMessage, setPinSavedMessage] = useState(false);

  // New Custom Item Form State
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customSubtitle, setCustomSubtitle] = useState('');
  const [customCategory, setCustomCategory] = useState<RoutineCategory>('both');
  const [customImageUrl, setCustomImageUrl] = useState(
    '/images/routines/vitamin_medicine.svg'
  );

  if (!isOpen) return null;

  const currentKid =
    kids.find((k) => k.id === editingKidId) ?? kids[0];

  const currentKidStats = kidStats[currentKid.id] ?? {
    totalTasksCompleted: 0,
    unlockedTokenIds: [],
  };

  const unlockedCount = COLLECTIBLE_TOKENS.filter(
    (t) =>
      currentKidStats.unlockedTokenIds.includes(t.id) ||
      currentKidStats.totalTasksCompleted >= t.requiredTasks
  ).length;

  const activeItemIds =
    routineTab === 'morning'
      ? currentKid.morningItemIds
      : currentKid.eveningItemIds;

  const updateCurrentKid = (patch: Partial<KidProfile>) => {
    onSaveKid({
      ...currentKid,
      ...patch,
    });
  };

  const handleCreateNewKid = () => {
    const newKid: KidProfile = {
      id: `kid-${Date.now()}`,
      name: `Kid ${kids.length + 1}`,
      avatarUrl:
        DEFAULT_AVATAR_PRESETS[kids.length % DEFAULT_AVATAR_PRESETS.length].url,
      themeColor: (
        ['sunshine', 'mint', 'lavender', 'berry', 'peach', 'sky'] as KidThemeColor[]
      )[kids.length % 6],
      gender: kids.length % 2 === 0 ? 'female' : 'male',
      morningItemIds: [...DEFAULT_MORNING_ITEM_IDS],
      eveningItemIds: [...DEFAULT_EVENING_ITEM_IDS],
    };
    onSaveKid(newKid);
    setEditingKidId(newKid.id);
  };

  const handleToggleRoutineItem = (itemId: string) => {
    const exists = activeItemIds.includes(itemId);
    const nextIds = exists
      ? activeItemIds.filter((id) => id !== itemId)
      : [...activeItemIds, itemId];

    if (routineTab === 'morning') {
      updateCurrentKid({ morningItemIds: nextIds });
    } else {
      updateCurrentKid({ eveningItemIds: nextIds });
    }
  };

  const handleMoveItem = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= activeItemIds.length) return;
    const copy = [...activeItemIds];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, moved);

    if (routineTab === 'morning') {
      updateCurrentKid({ morningItemIds: copy });
    } else {
      updateCurrentKid({ eveningItemIds: copy });
    }
  };

  const handleCreateCustomItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;

    const newItem: RoutineCatalogItem = {
      id: `custom-${Date.now()}`,
      title: customTitle.trim(),
      subtitle: customSubtitle.trim() || 'Complete this routine step',
      imageUrl: customImageUrl,
      category: customCategory,
      encouragementPhrases: [
        `Awesome job with ${customTitle.trim()}!`,
        `Way to go! You completed ${customTitle.trim()}!`,
      ],
      isCustom: true,
    };

    onAddCustomCatalogItem(newItem);

    // Also automatically add it to the currently edited kid's active routine
    if (routineTab === 'morning') {
      updateCurrentKid({
        morningItemIds: [...currentKid.morningItemIds, newItem.id],
      });
    } else {
      updateCurrentKid({
        eveningItemIds: [...currentKid.eveningItemIds, newItem.id],
      });
    }

    setCustomTitle('');
    setCustomSubtitle('');
    setShowCustomForm(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-mode-title"
    >
      <div className="bg-[#FFFDF9] rounded-[2rem] max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl border-4 border-amber-300 overflow-hidden">
        {/* Modal Top Header */}
        <div className="px-5 py-4 bg-amber-50/90 border-b border-amber-200 flex items-center justify-between">
          <div>
            <h2
              id="edit-mode-title"
              className="text-xl sm:text-2xl font-bold font-display text-slate-900"
            >
              Parent Edit Mode — Kids & Routines
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Add profiles, snap a camera picture, and customize Morning &amp;
              Evening routine tasks for each child.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Done</span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* 1. Kid Selector & "+ Add New Kid" Bar */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              1. Select Kid Profile to Edit
            </label>
            <div className="flex items-center gap-2.5 flex-wrap">
              {kids.map((kid) => {
                const isSelected = kid.id === currentKid.id;
                return (
                  <button
                    key={kid.id}
                    type="button"
                    onClick={() => setEditingKidId(kid.id)}
                    className={`flex items-center gap-2.5 px-3.5 py-2 rounded-2xl border-2 font-bold text-sm transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-amber-100 border-amber-400 text-amber-950 shadow-xs'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-amber-300'
                    }`}
                  >
                    <img
                      src={kid.avatarUrl}
                      alt={kid.name}
                      className="w-8 h-8 rounded-full object-cover border border-white"
                    />
                    <span>{kid.name}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={handleCreateNewKid}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl border-2 border-dashed border-emerald-400 text-emerald-700 hover:bg-emerald-50 font-bold text-sm cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>+ Add Kid Profile</span>
              </button>
            </div>
          </div>

          {/* 2. Kid Profile Details Card (Photo from Camera, Name, Theme Color) */}
          <div className="bg-white rounded-3xl p-4 sm:p-5 border-2 border-slate-200/90 shadow-xs">
            <div className="flex flex-col sm:flex-row items-center gap-5">
              {/* Avatar + Camera Button */}
              <div className="flex flex-col items-center gap-2">
                <div className="relative w-24 h-24 rounded-full overflow-hidden border-4 border-amber-300 shadow-md bg-amber-50">
                  <img
                    src={currentKid.avatarUrl}
                    alt={currentKid.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setCameraModalTarget('kid-avatar')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold text-xs shadow-2xs cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Camera / Photo</span>
                </button>
              </div>

              {/* Name & Color Theme */}
              <div className="flex-1 w-full space-y-3">
                <div>
                  <label
                    htmlFor="kid-name-input"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1"
                  >
                    Child&apos;s Name
                  </label>
                  <input
                    id="kid-name-input"
                    type="text"
                    value={currentKid.name}
                    onChange={(e) =>
                      updateCurrentKid({ name: e.target.value })
                    }
                    placeholder="Enter kid's name"
                    className="w-full sm:max-w-xs px-3.5 py-2 rounded-xl border-2 border-slate-200 font-bold text-slate-900 focus:outline-none focus:border-amber-400"
                  />
                </div>

                {/* Color Palette Picker */}
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Profile Color Theme
                  </span>
                  <div className="flex items-center gap-2 flex-wrap">
                    {(Object.keys(KID_THEME_PALETTES) as KidThemeColor[]).map(
                      (colorKey) => {
                        const p = KID_THEME_PALETTES[colorKey];
                        const isPicked = currentKid.themeColor === colorKey;
                        return (
                          <button
                            key={colorKey}
                            type="button"
                            onClick={() =>
                              updateCurrentKid({ themeColor: colorKey })
                            }
                            className={`px-3 py-1 rounded-full text-xs font-bold border-2 transition-all cursor-pointer ${
                              isPicked
                                ? `${p.bgSoft} ${p.border} ${p.text} ring-2 ${p.ring}`
                                : 'bg-slate-50 border-slate-200 text-slate-600'
                            }`}
                          >
                            {p.label}
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>

                {/* Child Gender / Task Pictures Picker */}
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Child Gender (Task Pictures)
                  </span>
                  <div className="inline-flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => updateCurrentKid({ gender: 'female' })}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border-2 transition-all cursor-pointer ${
                        currentKid.gender === 'female'
                          ? 'bg-pink-50 border-pink-400 text-pink-900 ring-2 ring-pink-300'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-pink-300'
                      }`}
                    >
                      <span className="text-sm">👧</span>
                      <span>Female Kid Pictures</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => updateCurrentKid({ gender: 'male' })}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border-2 transition-all cursor-pointer ${
                        (currentKid.gender ?? 'male') === 'male'
                          ? 'bg-sky-50 border-sky-400 text-sky-900 ring-2 ring-sky-300'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-sky-300'
                      }`}
                    >
                      <span className="text-sm">👦</span>
                      <span>Male Kid Pictures</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Reset Checks & Delete Kid Actions */}
              <div className="flex sm:flex-col gap-2 self-stretch sm:self-center justify-end">
                <button
                  type="button"
                  onClick={() => onResetKidProgress(currentKid.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Checks</span>
                </button>
                {kids.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      const remaining = kids.filter(
                        (k) => k.id !== currentKid.id
                      );
                      onDeleteKid(currentKid.id);
                      if (remaining[0]) {
                        setEditingKidId(remaining[0].id);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove Kid</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 3. Stars & Collectible Tokens Manager */}
          <div className="bg-white rounded-3xl p-4 sm:p-5 border-2 border-slate-200/90 shadow-xs space-y-3">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center font-bold shrink-0">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold font-display text-slate-900 leading-tight">
                    3. Stars & Collectible Tokens
                  </h3>
                  <p className="text-xs text-slate-500">
                    Adjust star counts or manually unlock/lock figurines for {currentKid.name}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (
                    window.confirm(
                      `Are you sure you want to reset all lifetime stars and tokens for ${currentKid.name}?`
                    )
                  ) {
                    onResetKidTokens(currentKid.id);
                  }
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Stars & Tokens</span>
              </button>
            </div>

            {/* Current Star Count & Quick Adjust Buttons */}
            <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-3 sm:p-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                    Lifetime Stars Earned
                  </span>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-3xl font-black font-display text-amber-950">
                      {currentKidStats.totalTasksCompleted}
                    </span>
                    <span className="text-xs font-bold text-amber-700">
                      ⭐ stars ({unlockedCount} / {COLLECTIBLE_TOKENS.length} tokens unlocked)
                    </span>
                  </div>
                </div>

                {/* Quick Add / Remove Buttons */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() =>
                      onSetKidStarCount(
                        currentKid.id,
                        currentKidStats.totalTasksCompleted - 15
                      )
                    }
                    className="px-2.5 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-900 hover:bg-amber-100 font-bold text-xs cursor-pointer shadow-2xs"
                  >
                    -15
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onSetKidStarCount(
                        currentKid.id,
                        currentKidStats.totalTasksCompleted - 1
                      )
                    }
                    className="px-2.5 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-900 hover:bg-amber-100 font-bold text-xs cursor-pointer shadow-2xs"
                  >
                    -1
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onSetKidStarCount(
                        currentKid.id,
                        currentKidStats.totalTasksCompleted + 1
                      )
                    }
                    className="px-2.5 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-900 hover:bg-amber-100 font-bold text-xs cursor-pointer shadow-2xs"
                  >
                    +1
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onSetKidStarCount(
                        currentKid.id,
                        currentKidStats.totalTasksCompleted + 15
                      )
                    }
                    className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-500 hover:to-yellow-400 text-amber-950 font-black text-xs cursor-pointer shadow-2xs flex items-center gap-1"
                  >
                    <Gift className="w-3.5 h-3.5" />
                    <span>+15 (Next Token!)</span>
                  </button>
                </div>
              </div>

              {/* Exact Star Count Input */}
              <div className="mt-3 pt-3 border-t border-amber-200/60 flex items-center gap-2 flex-wrap">
                <label
                  htmlFor="custom-star-input"
                  className="text-xs font-bold text-amber-950"
                >
                  Set Exact Star Count:
                </label>
                <input
                  id="custom-star-input"
                  type="number"
                  min="0"
                  placeholder={String(currentKidStats.totalTasksCompleted)}
                  value={customStars}
                  onChange={(e) => setCustomStars(e.target.value)}
                  className="w-24 px-3 py-1 rounded-xl bg-white border border-amber-300 font-bold text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    const parsed = parseInt(customStars, 10);
                    if (!isNaN(parsed)) {
                      onSetKidStarCount(currentKid.id, parsed);
                      setCustomStars('');
                    }
                  }}
                  className="px-3 py-1 rounded-xl bg-amber-400 hover:bg-amber-500 text-amber-950 font-bold text-xs cursor-pointer shadow-2xs"
                >
                  Apply
                </button>
                <span className="text-[11px] text-amber-700/80">
                  (Tokens automatically unlock / lock to match the stars)
                </span>
              </div>
            </div>

            {/* Individual Tokens Manual Override Grid */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Individual Tokens (Tap to Add or Remove)
                </span>
                <span className="text-xs text-slate-400 font-semibold">
                  {unlockedCount} / {COLLECTIBLE_TOKENS.length} Owned
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2 max-h-56 overflow-y-auto pr-1">
                {COLLECTIBLE_TOKENS.map((token) => {
                  const isUnlocked =
                    currentKidStats.unlockedTokenIds.includes(token.id) ||
                    currentKidStats.totalTasksCompleted >= token.requiredTasks;

                  return (
                    <button
                      key={token.id}
                      type="button"
                      onClick={() => onToggleKidToken(currentKid.id, token.id)}
                      title={`Tap to ${isUnlocked ? 'lock' : 'unlock'} ${token.name}`}
                      className={`p-2 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2 select-none ${
                        isUnlocked
                          ? 'bg-emerald-50 border-emerald-300 text-slate-900 shadow-2xs hover:bg-emerald-100'
                          : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <span className="text-xl shrink-0">{token.icon}</span>
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-bold truncate leading-tight">
                          {token.name}
                        </div>
                        <div className="text-[9px] font-semibold text-slate-500 flex items-center justify-between">
                          <span>⭐ {token.requiredTasks}</span>
                          <span
                            className={
                              isUnlocked
                                ? 'text-emerald-600 font-bold'
                                : 'text-slate-400'
                            }
                          >
                            {isUnlocked ? '✓ Owned' : 'Locked'}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 4. Customize Morning & Evening Routine Items */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex rounded-2xl p-1 bg-slate-100 border border-slate-200">
                <button
                  type="button"
                  onClick={() => setRoutineTab('morning')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all cursor-pointer ${
                    routineTab === 'morning'
                      ? 'bg-amber-400 text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Sun className="w-4 h-4" />
                  <span>
                    {currentKid.name}&apos;s Morning Routine (
                    {currentKid.morningItemIds.length})
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setRoutineTab('evening')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all cursor-pointer ${
                    routineTab === 'evening'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Moon className="w-4 h-4" />
                  <span>
                    {currentKid.name}&apos;s Evening Routine (
                    {currentKid.eveningItemIds.length})
                  </span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowCustomForm((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-bold text-xs sm:text-sm cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Create Custom Routine Item</span>
              </button>
            </div>

            {/* Optional Custom Routine Item Builder */}
            {showCustomForm && (
              <form
                onSubmit={handleCreateCustomItem}
                className="bg-sky-50/90 border-2 border-sky-200 rounded-3xl p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-bold font-display text-sky-950 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-sky-600" />
                    <span>Add a Custom Routine Task</span>
                  </h4>
                  <button
                    type="button"
                    onClick={() => setShowCustomForm(false)}
                    className="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    Close
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 items-center">
                  <div className="flex flex-col items-center gap-1.5">
                    <img
                      src={customImageUrl}
                      alt="Custom task preview"
                      className="w-20 h-20 rounded-2xl object-cover border-2 border-white shadow-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setCameraModalTarget('custom-item')}
                      className="text-xs font-bold px-2.5 py-1 rounded-lg bg-white border border-sky-300 text-sky-900 cursor-pointer"
                    >
                      Change Picture
                    </button>
                  </div>

                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3 w-full">
                    <div>
                      <label className="block text-xs font-bold text-sky-900 mb-1">
                        Routine Task Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={customTitle}
                        onChange={(e) => setCustomTitle(e.target.value)}
                        placeholder="e.g. Feed the Dog"
                        className="w-full px-3 py-2 rounded-xl border border-sky-300 bg-white text-sm font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-sky-900 mb-1">
                        Short Helper Description
                      </label>
                      <input
                        type="text"
                        value={customSubtitle}
                        onChange={(e) => setCustomSubtitle(e.target.value)}
                        placeholder="e.g. Give fresh water"
                        className="w-full px-3 py-2 rounded-xl border border-sky-300 bg-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-sky-900 mb-1">
                        Routine Time
                      </label>
                      <select
                        value={customCategory}
                        onChange={(e) =>
                          setCustomCategory(e.target.value as RoutineCategory)
                        }
                        className="w-full px-3 py-2 rounded-xl border border-sky-300 bg-white text-sm font-bold text-slate-800"
                      >
                        <option value="both">Morning &amp; Evening</option>
                        <option value="morning">Morning Only</option>
                        <option value="evening">Evening Only</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm cursor-pointer shrink-0"
                  >
                    Add Task
                  </button>
                </div>
              </form>
            )}

            {/* Active Ordered Routine Steps for Selected Kid */}
            <div className="bg-white rounded-3xl p-4 border-2 border-slate-200">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                Active Steps Order ({activeItemIds.length} items — tap arrows to
                reorder)
              </h4>
              {activeItemIds.length === 0 ? (
                <p className="text-sm text-slate-500 py-4 text-center">
                  No routine items selected yet. Tap items from the pre-defined
                  list below to add them!
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activeItemIds.map((id, idx) => {
                    const item = allCatalogItems.find((i) => i.id === id);
                    if (!item) return null;
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2.5 p-2.5 rounded-2xl bg-amber-50/60 border border-amber-200"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-6 h-6 rounded-full bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <img
                            src={getRoutineItemImage(item, currentKid.gender)}
                            alt={item.title}
                            className="w-11 h-11 rounded-xl object-cover border border-white shrink-0"
                          />
                          <span className="font-bold text-sm text-slate-800 truncate">
                            {item.title}
                          </span>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => handleMoveItem(idx, -1)}
                            className="p-1.5 rounded-lg bg-white hover:bg-slate-100 disabled:opacity-30 text-slate-700 border border-slate-200 cursor-pointer"
                            title="Move step earlier"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === activeItemIds.length - 1}
                            onClick={() => handleMoveItem(idx, 1)}
                            className="p-1.5 rounded-lg bg-white hover:bg-slate-100 disabled:opacity-30 text-slate-700 border border-slate-200 cursor-pointer"
                            title="Move step later"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleRoutineItem(item.id)}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer"
                            title="Remove from routine"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Pre-defined Routine Catalog Picker */}
            <div className="bg-white rounded-3xl p-4 border-2 border-slate-200">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                Pre-defined Routine List (Tap to add or remove for{' '}
                {currentKid.name})
              </h4>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {allCatalogItems.map((item) => {
                  const isSelected = activeItemIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleToggleRoutineItem(item.id)}
                      className={`group relative flex flex-col items-center text-center p-2.5 rounded-2xl border-2 transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-50 border-emerald-400 shadow-xs'
                          : 'bg-slate-50/70 border-slate-200 hover:border-amber-300 hover:bg-white'
                      }`}
                    >
                      <div className="relative w-full aspect-square rounded-xl overflow-hidden mb-2 border border-white">
                        <img
                          src={getRoutineItemImage(item, currentKid.gender)}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                        {isSelected && (
                          <div className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow">
                            <Check className="w-4 h-4 stroke-[3]" />
                          </div>
                        )}
                      </div>
                      <span className="font-bold text-xs sm:text-sm text-slate-800 leading-tight">
                        {item.title}
                      </span>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mt-0.5">
                        {item.category === 'both'
                          ? 'Morning & Evening'
                          : item.category}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 5. Parent Gate PIN Settings */}
          <div className="bg-white rounded-3xl p-4 sm:p-5 border-2 border-slate-200/90 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold font-display text-slate-900 leading-tight">
                    5. Parent Security PIN
                  </h3>
                  <p className="text-xs text-slate-500">
                    Stored privately on this device only (never committed to code)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <input
                  type="password"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  value={newParentPin}
                  onChange={(e) => {
                    setPinSavedMessage(false);
                    setNewParentPin(e.target.value.replace(/\D/g, '').slice(0, 6));
                  }}
                  placeholder="New 6-digit PIN"
                  aria-label="New 6-digit Parent PIN"
                  className="w-36 px-3 py-1.5 rounded-xl border border-slate-300 font-bold text-xs tracking-widest text-slate-900 focus:outline-none focus:border-amber-400"
                />
                <button
                  type="button"
                  disabled={newParentPin.length !== 6}
                  onClick={() => {
                    if (newParentPin.length === 6) {
                      onChangeParentPin(newParentPin);
                      setNewParentPin('');
                      setPinSavedMessage(true);
                    }
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-500 disabled:opacity-40 text-amber-950 font-bold text-xs cursor-pointer shadow-2xs"
                >
                  Update PIN
                </button>
                {pinSavedMessage && (
                  <span className="text-xs font-bold text-emerald-600">
                    ✓ PIN Updated!
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Camera / Photo Upload Modal for Kid Avatar or Custom Task */}
      <CameraModal
        isOpen={cameraModalTarget !== null}
        currentImageUrl={
          cameraModalTarget === 'kid-avatar'
            ? currentKid.avatarUrl
            : customImageUrl
        }
        title={
          cameraModalTarget === 'kid-avatar'
            ? `${currentKid.name}'s Profile Picture`
            : 'Custom Routine Picture'
        }
        onClose={() => setCameraModalTarget(null)}
        onCaptureImage={(dataUrl) => {
          if (cameraModalTarget === 'kid-avatar') {
            updateCurrentKid({ avatarUrl: dataUrl });
          } else if (cameraModalTarget === 'custom-item') {
            setCustomImageUrl(dataUrl);
          }
        }}
      />
    </div>
  );
};

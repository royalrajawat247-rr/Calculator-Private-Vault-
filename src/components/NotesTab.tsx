import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, FileLock2, Plus, Tag, Trash2, X } from 'lucide-react';
import type {
  DecryptedNote,
  NoteFilter,
  NoteKind,
  NoteTagFilter,
  NoteTagPreset,
} from '../types/vault';
import type { TranslationDict } from '../i18n/translations';
import { createItemId, formatTodayDate } from '../utils/storage';
import { triggerHaptic } from '../utils/haptics';
import { ConfirmDialog } from './ConfirmDialog';
import { Photorealistic3DIcon } from './Photorealistic3DIcon';

interface NotesTabProps {
  notes: DecryptedNote[];
  isLoading?: boolean;
  t: TranslationDict;
  onSaveNote: (note: DecryptedNote) => Promise<boolean>;
  onDeleteNote: (id: string) => void;
  onNotify: (msg: string) => void;
}

const PRESET_TAGS: NoteTagPreset[] = ['work', 'personal', 'ideas', 'passwords'];

const GLOSSY_SAPPHIRE =
  'relative overflow-hidden bg-gradient-to-b from-sky-400 via-blue-600 to-indigo-700 text-white border border-sky-300/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.58),0_4px_14px_rgba(59,130,246,0.36)] hover:brightness-110 active:scale-[0.98] btn-light-sweep';

const GLOSSY_CRIMSON =
  'relative overflow-hidden bg-gradient-to-b from-rose-400 via-rose-600 to-red-700 text-white border border-rose-300/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.55),0_4px_12px_rgba(244,63,94,0.35)] hover:brightness-110 active:scale-[0.98] btn-light-sweep';

const GLOSSY_CHROME =
  'relative overflow-hidden bg-gradient-to-b from-white/15 via-white/8 to-white/5 text-slate-100 border border-white/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_3px_10px_rgba(0,0,0,0.45)] hover:bg-white/15 active:scale-[0.98] btn-light-sweep';

const SMOKED_AMBER =
  'relative overflow-hidden bg-gradient-to-br from-amber-400/18 via-amber-500/10 to-[rgba(10,10,15,0.72)] backdrop-blur-md text-white border border-amber-400/40 shadow-[inset_0_1px_1px_rgba(254,243,199,0.28),0_4px_16px_rgba(245,158,11,0.16)] hover:border-amber-300/65 hover:from-amber-400/24 active:scale-[0.98] transition-all btn-light-sweep';

const SMOKED_SKY_INDIGO =
  'relative overflow-hidden bg-gradient-to-br from-sky-400/18 via-indigo-500/12 to-[rgba(10,10,15,0.72)] backdrop-blur-md text-white border border-sky-400/40 shadow-[inset_0_1px_1px_rgba(224,242,254,0.28),0_4px_16px_rgba(99,102,241,0.18)] hover:border-sky-300/65 hover:from-sky-400/24 active:scale-[0.98] transition-all btn-light-sweep';

const SMOKED_MINT_TEAL =
  'relative overflow-hidden bg-gradient-to-br from-emerald-400/18 via-teal-500/12 to-[rgba(10,10,15,0.72)] backdrop-blur-md text-white border border-emerald-400/40 shadow-[inset_0_1px_1px_rgba(209,250,229,0.28),0_4px_16px_rgba(16,185,129,0.18)] hover:border-emerald-300/65 hover:from-emerald-400/24 active:scale-[0.98] transition-all btn-light-sweep';

export const NotesTab: React.FC<NotesTabProps> = ({
  notes,
  isLoading = false,
  t,
  onSaveNote,
  onDeleteNote,
  onNotify,
}) => {
  const [filter, setFilter] = useState<NoteFilter>('all');
  const [tagFilter, setTagFilter] = useState<NoteTagFilter>('all');

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<DecryptedNote | null>(null);
  const [kind, setKind] = useState<NoteKind>('note');
  const [title, setTitle] = useState('');
  const [entryDate, setEntryDate] = useState(formatTodayDate());
  const [body, setBody] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [customTagInput, setCustomTagInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [autoSaveState, setAutoSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [deleteTarget, setDeleteTarget] = useState<DecryptedNote | null>(null);
  const lastSavedSnapshotRef = useRef<string>('');
  const savedBadgeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (savedBadgeTimerRef.current) {
        window.clearTimeout(savedBadgeTimerRef.current);
      }
    };
  }, []);

  const getTagDisplayLabel = (tag: string): string => {
    if (tag === 'work') return t.notes.tagPresets.work;
    if (tag === 'personal') return t.notes.tagPresets.personal;
    if (tag === 'ideas') return t.notes.tagPresets.ideas;
    if (tag === 'passwords') return t.notes.tagPresets.passwords;
    return tag;
  };

  const availableFilterTags = useMemo(() => {
    const customSet = new Set<string>();
    for (const note of notes) {
      for (const tag of note.tags || []) {
        if (!PRESET_TAGS.includes(tag as NoteTagPreset)) {
          customSet.add(tag);
        }
      }
    }
    return [...PRESET_TAGS, ...Array.from(customSet)];
  }, [notes]);

  const filteredNotes = useMemo(
    () =>
      notes
        .filter((n) => (filter === 'all' ? true : n.kind === filter))
        .filter((n) =>
          tagFilter === 'all' ? true : Array.isArray(n.tags) && n.tags.includes(tagFilter)
        )
        .sort((a, b) => {
          if (a.kind === 'diary' && b.kind === 'diary' && a.entryDate !== b.entryDate) {
            return b.entryDate.localeCompare(a.entryDate);
          }
          return b.updatedAt - a.updatedAt;
        }),
    [filter, notes, tagFilter]
  );

  const buildDraftSnapshot = (
    draftKind: NoteKind,
    draftTitle: string,
    draftBody: string,
    draftTags: string[],
    draftDate: string
  ) =>
    JSON.stringify({
      kind: draftKind,
      title: draftTitle.trim(),
      body: draftBody.trim(),
      tags: draftTags,
      entryDate: draftKind === 'diary' ? draftDate || formatTodayDate() : formatTodayDate(),
    });

  const openCreateEditor = (opts?: {
    presetKind?: NoteKind;
    presetTags?: string[];
    presetTitle?: string;
  }) => {
    const nextKind = opts?.presetKind || (filter === 'diary' ? 'diary' : 'note');
    const nextTitle = opts?.presetTitle || '';
    const nextDate = formatTodayDate();
    const nextTags = opts?.presetTags || (tagFilter !== 'all' ? [tagFilter] : []);
    setEditingNote(null);
    setKind(nextKind);
    setTitle(nextTitle);
    setEntryDate(nextDate);
    setBody('');
    setTags(nextTags);
    setCustomTagInput('');
    setAutoSaveState('idle');
    lastSavedSnapshotRef.current = buildDraftSnapshot(nextKind, nextTitle, '', nextTags, nextDate);
    setEditorOpen(true);
  };

  const openEditEditor = (note: DecryptedNote) => {
    const nextDate = note.entryDate || formatTodayDate();
    const nextTags = Array.isArray(note.tags) ? note.tags : [];
    setEditingNote(note);
    setKind(note.kind);
    setTitle(note.title);
    setEntryDate(nextDate);
    setBody(note.body);
    setTags(nextTags);
    setCustomTagInput('');
    setAutoSaveState('idle');
    lastSavedSnapshotRef.current = buildDraftSnapshot(
      note.kind,
      note.title,
      note.body,
      nextTags,
      nextDate
    );
    setEditorOpen(true);
  };

  const toggleEditorTag = (tag: string) => {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const handleAddCustomTag = () => {
    const cleaned = customTagInput.trim().toLowerCase().replace(/^#/, '');
    if (!cleaned) return;
    if (!tags.includes(cleaned)) {
      setTags((prev) => [...prev, cleaned]);
    }
    setCustomTagInput('');
  };

  const persistCurrentDraft = async (closeAfterSave: boolean): Promise<boolean> => {
    if (!title.trim() && !body.trim()) {
      if (closeAfterSave) {
        onNotify(t.notes.emptyFieldsToast);
      }
      return false;
    }

    const currentSnapshot = buildDraftSnapshot(kind, title, body, tags, entryDate);
    if (!closeAfterSave && currentSnapshot === lastSavedSnapshotRef.current) {
      return false;
    }

    if (closeAfterSave) {
      setIsSaving(true);
    } else {
      setAutoSaveState('saving');
    }

    try {
      const now = Date.now();
      const nextNote: DecryptedNote = {
        id: editingNote ? editingNote.id : createItemId(),
        kind,
        title: title.trim(),
        body: body.trim(),
        tags,
        entryDate: kind === 'diary' ? entryDate || formatTodayDate() : formatTodayDate(),
        createdAt: editingNote ? editingNote.createdAt : now,
        updatedAt: now,
      };

      const ok = await onSaveNote(nextNote);
      if (ok) {
        lastSavedSnapshotRef.current = currentSnapshot;
        setEditingNote(nextNote);
        if (closeAfterSave) {
          setEditorOpen(false);
          onNotify(t.notes.savedToast);
        } else {
          setAutoSaveState('saved');
          if (savedBadgeTimerRef.current) {
            window.clearTimeout(savedBadgeTimerRef.current);
          }
          savedBadgeTimerRef.current = window.setTimeout(() => {
            setAutoSaveState((prev) => (prev === 'saved' ? 'idle' : prev));
          }, 2600);
        }
      } else if (!closeAfterSave) {
        setAutoSaveState('idle');
      }
      return ok;
    } finally {
      if (closeAfterSave) {
        setIsSaving(false);
      }
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await persistCurrentDraft(true);
  };

  const handleTextareaBlur = () => {
    if (!editorOpen || isSaving) return;
    void persistCurrentDraft(false);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    onDeleteNote(deleteTarget.id);
    if (editingNote?.id === deleteTarget.id) {
      setEditorOpen(false);
    }
    setDeleteTarget(null);
    onNotify(t.notes.deletedToast);
  };

  return (
    <div className="space-y-2.5 pb-24">
      {/* AMOLED Smoked Glass Header Card */}
      <section className="rounded-2xl border border-white/10 bg-[rgba(10,10,15,0.56)] backdrop-blur-[10px] p-3 shadow-lg active-glow">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <Photorealistic3DIcon type="notes" size={44} />
            <div className="min-w-0">
              <h2 className="text-xs sm:text-sm font-bold tracking-tight bg-gradient-to-r from-amber-300 via-sky-400 to-violet-400 bg-clip-text text-transparent leading-tight truncate">
                {t.notes.heading}
              </h2>
              <p className="truncate text-[11px] text-slate-400 leading-tight">
                {t.notes.subheading}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              triggerHaptic(12);
              openCreateEditor();
            }}
            className={`inline-flex h-8 shrink-0 items-center justify-center gap-1 rounded-full px-3 text-[11px] font-bold whitespace-nowrap cursor-pointer ${GLOSSY_SAPPHIRE}`}
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
            <span>{t.notes.newEntryBtn}</span>
          </button>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1.5 pt-2 border-t border-white/10">
          <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 border border-sky-500/30 px-2 py-0.5 font-mono tabular-nums text-[10px] font-semibold text-sky-300">
            <FileLock2 className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
            <span>{t.notes.countChip(notes.length)}</span>
          </span>

          <div className="inline-flex items-center gap-0.5 rounded-full border border-white/15 bg-black/70 p-0.5">
            {(
              [
                { key: 'all', label: t.notes.filterAll },
                { key: 'note', label: t.notes.filterNotes },
                { key: 'diary', label: t.notes.filterDiary },
              ] as const
            ).map((tab) => {
              const active = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    triggerHaptic(10);
                    setFilter(tab.key);
                  }}
                  className={`h-6 rounded-full px-2.5 text-[10px] font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-gradient-to-b from-sky-400 via-blue-600 to-indigo-700 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.5)]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Horizontal Tag Filter Control */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
        <button
          type="button"
          onClick={() => {
            triggerHaptic(10);
            setTagFilter('all');
          }}
          className={`inline-flex h-6.5 shrink-0 items-center gap-1 rounded-full px-2.5 text-[10px] font-semibold transition-all whitespace-nowrap cursor-pointer ${
            tagFilter === 'all'
              ? GLOSSY_SAPPHIRE
              : 'border border-white/10 bg-[rgba(10,10,15,0.56)] text-slate-300 hover:text-white'
          }`}
        >
          <Tag className="h-2.5 w-2.5" aria-hidden="true" />
          <span>{t.notes.allTagsFilter}</span>
        </button>

        {availableFilterTags.map((tagKey) => {
          const active = tagFilter === tagKey;
          return (
            <button
              key={tagKey}
              type="button"
              onClick={() => {
                triggerHaptic(10);
                setTagFilter(active ? 'all' : tagKey);
              }}
              className={`inline-flex h-6.5 shrink-0 items-center rounded-full px-2.5 text-[10px] font-semibold transition-all whitespace-nowrap cursor-pointer ${
                active
                  ? GLOSSY_SAPPHIRE
                  : 'border border-white/10 bg-[rgba(10,10,15,0.56)] text-slate-300 hover:border-sky-400/40 hover:text-white'
              }`}
            >
              #{getTagDisplayLabel(tagKey)}
            </button>
          );
        })}
      </div>

      {/* Refined Smoked-Glass Quick-Create Action Tiles (44x44 Multi-Pass 3D Studio Icons) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => {
            triggerHaptic(12);
            openCreateEditor({ presetKind: 'note', presetTags: ['work'] });
          }}
          className={`flex items-center gap-2.5 rounded-2xl p-2 text-left cursor-pointer group ${SMOKED_AMBER}`}
        >
          <Photorealistic3DIcon type="quickNote" size={44} />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-amber-100 leading-tight truncate">{t.notes.quickNote}</p>
            <p className="text-[10px] text-slate-300/85 leading-tight truncate">Instant encrypted memo</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            triggerHaptic(12);
            openCreateEditor({ presetKind: 'diary', presetTags: ['personal'] });
          }}
          className={`flex items-center gap-2.5 rounded-2xl p-2 text-left cursor-pointer group ${SMOKED_SKY_INDIGO}`}
        >
          <Photorealistic3DIcon type="personalDiary" size={44} />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-sky-100 leading-tight truncate">{t.notes.personalDiary}</p>
            <p className="text-[10px] text-slate-300/85 leading-tight truncate">Dated private journal</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            triggerHaptic(12);
            openCreateEditor({
              presetKind: 'note',
              presetTags: ['passwords'],
              presetTitle: t.notes.passwordTemplateTitle,
            });
          }}
          className={`flex items-center gap-2.5 rounded-2xl p-2 text-left cursor-pointer group ${SMOKED_MINT_TEAL}`}
        >
          <Photorealistic3DIcon type="passwordMemo" size={44} />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-emerald-100 leading-tight truncate">{t.notes.passwordMemo}</p>
            <p className="text-[10px] text-slate-300/85 leading-tight truncate">AES-256 credential card</p>
          </div>
        </button>
      </div>

      {/* Skeleton Loader OR Empty State OR Note Cards */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-white/10 bg-[rgba(10,10,15,0.56)] p-3 animate-pulse space-y-2"
            >
              <div className="h-3.5 bg-white/10 rounded w-3/4" />
              <div className="h-2.5 bg-white/10 rounded w-1/2" />
              <div className="h-6 bg-white/10 rounded w-full" />
            </div>
          ))}
        </div>
      ) : filteredNotes.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[rgba(10,10,15,0.56)] backdrop-blur-[10px] p-3 shadow-lg active-glow">
          <div className="flex items-center gap-2.5">
            <Photorealistic3DIcon type="notesEmpty" size={44} />
            <div className="min-w-0 flex-1">
              <h3 className="text-xs font-bold text-white leading-tight">{t.notes.emptyTitle}</h3>
              <p className="mt-0.5 text-[11px] text-slate-400 truncate">{t.notes.emptyBody}</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {filteredNotes.map((note, idx) => (
            <div
              key={note.id}
              style={{ animationDelay: `${Math.min(idx * 35, 420)}ms` }}
              className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[rgba(10,10,15,0.56)] backdrop-blur-[10px] p-2.5 shadow-lg transition-all active-glow group animate-stagger-item"
            >
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(10);
                  openEditEditor(note);
                }}
                className="w-full text-left focus-visible:outline-2 focus-visible:outline-sky-500 rounded-xl cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Photorealistic3DIcon
                      type={
                        note.kind === 'diary'
                          ? 'personalDiary'
                          : note.tags?.includes('passwords')
                            ? 'passwordMemo'
                            : 'quickNote'
                      }
                      size={44}
                    />
                    <div className="min-w-0">
                      <h3 className="truncate text-xs font-bold text-white leading-tight">
                        {note.title || t.notes.untitled}
                      </h3>
                      <p className="mt-0.5 text-[10px] text-slate-400 font-mono tabular-nums leading-tight">
                        {note.kind === 'diary' ? t.notes.kindDiary : t.notes.kindNote} ·{' '}
                        {note.kind === 'diary'
                          ? note.entryDate
                          : new Date(note.updatedAt).toLocaleDateString()}{' '}
                        · {t.notes.encryptedBadge}
                      </p>
                    </div>
                  </div>
                </div>

                {note.body && (
                  <p className="mt-2 line-clamp-2 text-[11px] leading-snug text-slate-300">
                    {note.body}
                  </p>
                )}

                {note.tags && note.tags.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap items-center gap-1 text-[10px] font-semibold text-sky-400">
                    {note.tags.map((tag) => (
                      <span key={tag}>#{getTagDisplayLabel(tag)}</span>
                    ))}
                  </div>
                )}
              </button>

              <div className="mt-2 flex items-center justify-end border-t border-white/10 pt-1.5">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(note)}
                  className="inline-flex h-6 items-center gap-1 rounded-full px-2 text-[10px] font-medium text-slate-400 hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
                  aria-label={`${t.notes.deleteBtn}: ${note.title || t.notes.untitled}`}
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                  <span>{t.common.delete}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Portaled Encrypted Note / Diary Editor Sheet (Sharp centered card, crisp dim backdrop, zero blur freeze) */}
      {editorOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-3 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="note-editor-title"
          >
            <form
              onSubmit={(e) => void handleSave(e)}
              className="flex max-h-[90dvh] w-full max-w-lg flex-col rounded-[24px] border border-white/15 bg-[#0A0A0F] p-4 shadow-2xl text-white"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <h3 id="note-editor-title" className="text-sm font-bold text-white truncate">
                    {editingNote ? t.notes.editorEditTitle : t.notes.editorCreateTitle}
                  </h3>
                  {autoSaveState !== 'idle' && (
                    <span
                      role="status"
                      aria-live="polite"
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap ${
                        autoSaveState === 'saved'
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                      }`}
                    >
                      {autoSaveState === 'saved' && (
                        <Check className="h-2.5 w-2.5 stroke-[2.5]" aria-hidden="true" />
                      )}
                      <span>
                        {autoSaveState === 'saving'
                          ? t.notes.autoSavingLabel
                          : t.notes.autoSavedLabel}
                      </span>
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-slate-300 hover:bg-white/20 cursor-pointer"
                  aria-label={t.common.close}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 flex-1 space-y-2.5 overflow-y-auto pr-0.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">
                      {t.notes.typeLabel}
                    </label>
                    <select
                      value={kind}
                      onChange={(e) => setKind(e.target.value as NoteKind)}
                      className="h-9.5 w-full rounded-xl border border-white/15 bg-black px-2.5 text-xs font-medium text-white focus:border-blue-500 focus:outline-none"
                    >
                      <option value="note">{t.notes.kindNote}</option>
                      <option value="diary">{t.notes.kindDiary}</option>
                    </select>
                  </div>

                  {kind === 'diary' && (
                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1">
                        {t.notes.dateLabel}
                      </label>
                      <input
                        type="date"
                        value={entryDate}
                        onChange={(e) => setEntryDate(e.target.value)}
                        className="h-9.5 w-full rounded-xl border border-white/15 bg-black px-2.5 text-xs text-white font-mono focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    {t.notes.titleLabel}
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={t.notes.titlePlaceholder}
                    className="h-9.5 w-full rounded-xl border border-white/15 bg-black px-3 text-xs text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    {t.notes.tagsLabel}
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {PRESET_TAGS.map((preset) => {
                      const selected = tags.includes(preset);
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => toggleEditorTag(preset)}
                          className={`h-6.5 rounded-full px-2.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                            selected
                              ? GLOSSY_SAPPHIRE
                              : 'border border-white/15 bg-black text-slate-300'
                          }`}
                        >
                          #{getTagDisplayLabel(preset)}
                        </button>
                      );
                    })}
                    {tags
                      .filter((tag) => !PRESET_TAGS.includes(tag as NoteTagPreset))
                      .map((custom) => (
                        <button
                          key={custom}
                          type="button"
                          onClick={() => toggleEditorTag(custom)}
                          className={`inline-flex h-6.5 items-center gap-1 rounded-full px-2.5 text-[10px] font-semibold cursor-pointer ${GLOSSY_SAPPHIRE}`}
                        >
                          <span>#{custom}</span>
                          <X className="h-2.5 w-2.5" aria-hidden="true" />
                        </button>
                      ))}
                  </div>

                  <div className="mt-1.5 flex items-center gap-1.5">
                    <input
                      type="text"
                      value={customTagInput}
                      onChange={(e) => setCustomTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddCustomTag();
                        }
                      }}
                      placeholder={t.notes.customTagPlaceholder}
                      className="h-8.5 flex-1 rounded-xl border border-white/15 bg-black px-2.5 text-xs text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomTag}
                      className={`h-8.5 rounded-xl px-3 text-xs font-semibold cursor-pointer ${GLOSSY_CHROME}`}
                    >
                      {t.notes.addTagBtn}
                    </button>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="block text-xs font-medium text-slate-400">
                      {t.notes.bodyLabel}
                    </label>
                    {autoSaveState === 'saved' && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                        <Check className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />
                        <span>{t.notes.autoSavedLabel}</span>
                      </span>
                    )}
                  </div>
                  <textarea
                    rows={5}
                    value={body}
                    onChange={(e) => {
                      setBody(e.target.value);
                      if (autoSaveState === 'saved') {
                        setAutoSaveState('idle');
                      }
                    }}
                    onBlur={handleTextareaBlur}
                    placeholder={t.notes.bodyPlaceholder}
                    className="w-full rounded-xl border border-white/15 bg-black px-3 py-2 text-xs leading-relaxed text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none resize-y"
                  />
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2 pt-2.5 border-t border-white/10">
                {editingNote && (
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(editingNote)}
                    className={`inline-flex h-9 items-center justify-center rounded-xl px-3 text-xs font-semibold cursor-pointer ${GLOSSY_CRIMSON}`}
                    aria-label={t.notes.deleteBtn}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className={`h-9 flex-1 rounded-xl px-3 text-xs font-semibold whitespace-nowrap cursor-pointer ${GLOSSY_CHROME}`}
                >
                  {t.notes.cancelBtn}
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className={`h-9 flex-1 rounded-xl px-3 text-xs font-semibold disabled:opacity-50 whitespace-nowrap cursor-pointer ${GLOSSY_SAPPHIRE}`}
                >
                  {t.notes.saveBtn}
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}

      <ConfirmDialog
        open={!!deleteTarget}
        title={t.notes.confirmDeleteTitle}
        body={t.notes.confirmDeleteBody}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        destructive
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

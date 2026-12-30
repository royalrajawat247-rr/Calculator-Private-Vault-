import type { DecryptedNote, GalleryItem, VaultBackupBundle } from '../types/vault';

export type MergeStrategy = 'merge' | 'replace';

export interface SyncMergeResult<T> {
  merged: T[];
  addedCount: number;
  updatedCount: number;
}

export interface SyncBundleSummary {
  mediaCount: number;
  notesCount: number;
  imageCount: number;
  videoCount: number;
  pdfCount: number;
  totalSizeBytes: number;
  exportedAt: number;
}

function stringToBase64(str: string): string {
  try {
    return btoa(unescape(encodeURIComponent(str)));
  } catch {
    const bytes = new TextEncoder().encode(str);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }
}

function base64ToString(b64: string): string {
  try {
    return decodeURIComponent(escape(atob(b64)));
  } catch {
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  }
}

const SYNC_TOKEN_HEADER = '---BEGIN ROYAL VAULT SYNC TOKEN---';
const SYNC_TOKEN_FOOTER = '---END ROYAL VAULT SYNC TOKEN---';

/**
 * Wraps an encrypted payload string into an armored sync token suitable for copy/pasting.
 */
export function formatSyncToken(rawEncryptedJson: string): string {
  const clean = rawEncryptedJson.trim();
  const b64 = stringToBase64(clean);
  return `${SYNC_TOKEN_HEADER}\n${b64}\n${SYNC_TOKEN_FOOTER}`;
}

/**
 * Extracts and decodes raw encrypted JSON from either an armored sync token or raw JSON string.
 */
export function parseSyncToken(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) {
    throw new Error('Empty sync token input');
  }

  // Check if armored token
  if (trimmed.includes(SYNC_TOKEN_HEADER) && trimmed.includes(SYNC_TOKEN_FOOTER)) {
    const start = trimmed.indexOf(SYNC_TOKEN_HEADER) + SYNC_TOKEN_HEADER.length;
    const end = trimmed.indexOf(SYNC_TOKEN_FOOTER);
    const b64 = trimmed.substring(start, end).replace(/\s+/g, '');
    try {
      const decoded = base64ToString(b64);
      return decoded.trim();
    } catch {
      throw new Error('Malformed base64 sync token');
    }
  }

  // Check if it's already a JSON string
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    return trimmed;
  }

  // Try raw base64 decode
  try {
    const decoded = base64ToString(trimmed);
    if (decoded.trim().startsWith('{')) {
      return decoded.trim();
    }
  } catch {}

  throw new Error('Unrecognized sync payload format');
}

/**
 * Summarizes the contents of an incoming vault backup or sync bundle.
 */
export function computeSyncBundleSummary(bundle: VaultBackupBundle): SyncBundleSummary {
  const gallery = Array.isArray(bundle.gallery) ? bundle.gallery : [];
  const notes = Array.isArray(bundle.notes) ? bundle.notes : [];

  let imageCount = 0;
  let videoCount = 0;
  let pdfCount = 0;
  let totalSizeBytes = 0;

  for (const item of gallery) {
    if (item.kind === 'video' || item.mimeType?.startsWith('video/')) {
      videoCount++;
    } else if (item.kind === 'pdf' || item.mimeType === 'application/pdf') {
      pdfCount++;
    } else {
      imageCount++;
    }
    totalSizeBytes += item.sizeBytes || 0;
  }

  return {
    mediaCount: gallery.length,
    notesCount: notes.length,
    imageCount,
    videoCount,
    pdfCount,
    totalSizeBytes,
    exportedAt: bundle.exportedAt || Date.now(),
  };
}

/**
 * Merges incoming notes with existing notes based on the chosen strategy.
 * In 'merge' mode, notes with matching IDs are updated if incoming has newer updatedAt.
 * Non-matching IDs are appended.
 */
export function mergeNotesList(
  existingNotes: DecryptedNote[],
  incomingNotes: DecryptedNote[],
  strategy: MergeStrategy = 'merge'
): SyncMergeResult<DecryptedNote> {
  if (strategy === 'replace') {
    return {
      merged: [...incomingNotes],
      addedCount: incomingNotes.length,
      updatedCount: 0,
    };
  }

  const existingMap = new Map<string, DecryptedNote>();
  for (const n of existingNotes) {
    if (n && n.id) {
      existingMap.set(n.id, { ...n });
    }
  }

  let addedCount = 0;
  let updatedCount = 0;

  for (const inc of incomingNotes) {
    if (!inc || !inc.id) continue;
    const existing = existingMap.get(inc.id);

    if (!existing) {
      existingMap.set(inc.id, {
        ...inc,
        tags: Array.isArray(inc.tags) ? Array.from(new Set(inc.tags)) : [],
      });
      addedCount++;
    } else {
      // If incoming note was updated more recently or equals
      const incUpdated = inc.updatedAt || inc.createdAt || 0;
      const existUpdated = existing.updatedAt || existing.createdAt || 0;

      if (incUpdated > existUpdated) {
        existingMap.set(inc.id, {
          ...inc,
          tags: Array.isArray(inc.tags) ? Array.from(new Set(inc.tags)) : [],
        });
        updatedCount++;
      } else {
        // Merge tags if needed without overwriting body
        const mergedTags = Array.from(
          new Set([...(existing.tags || []), ...(inc.tags || [])])
        );
        existing.tags = mergedTags;
      }
    }
  }

  // Return sorted by entryDate or createdAt descending
  const merged = Array.from(existingMap.values()).sort(
    (a, b) => (b.createdAt || 0) - (a.createdAt || 0)
  );

  return { merged, addedCount, updatedCount };
}

/**
 * Merges incoming media items with existing gallery items based on the chosen strategy.
 * Items with duplicate IDs are kept as-is (existing preserved).
 */
export function mergeMediaList(
  existingMedia: GalleryItem[],
  incomingMedia: GalleryItem[],
  strategy: MergeStrategy = 'merge'
): SyncMergeResult<GalleryItem> {
  if (strategy === 'replace') {
    return {
      merged: [...incomingMedia],
      addedCount: incomingMedia.length,
      updatedCount: 0,
    };
  }

  const existingIds = new Set(existingMedia.map((m) => m.id));
  const newItems: GalleryItem[] = [];

  for (const item of incomingMedia) {
    if (item && item.id && !existingIds.has(item.id)) {
      newItems.push(item);
      existingIds.add(item.id);
    }
  }

  return {
    merged: [...newItems, ...existingMedia],
    addedCount: newItems.length,
    updatedCount: 0,
  };
}

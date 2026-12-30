import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatSyncToken,
  parseSyncToken,
  computeSyncBundleSummary,
  mergeNotesList,
  mergeMediaList,
} from './syncUtils';
import type { DecryptedNote, GalleryItem, VaultBackupBundle } from '../types/vault';

test('formatSyncToken and parseSyncToken roundtrip cleanly', () => {
  const sampleJson = JSON.stringify({
    app: 'RoyalCalculatorVault',
    version: 2,
    data: 'test-crypto-payload',
  });

  const token = formatSyncToken(sampleJson);
  assert.ok(token.includes('---BEGIN ROYAL VAULT SYNC TOKEN---'));
  assert.ok(token.includes('---END ROYAL VAULT SYNC TOKEN---'));

  const parsed = parseSyncToken(token);
  assert.equal(parsed, sampleJson);
});

test('parseSyncToken accepts raw JSON strings directly', () => {
  const sampleJson = '{"app":"RoyalCalculatorVault","data":"raw"}';
  const parsed = parseSyncToken(sampleJson);
  assert.equal(parsed, sampleJson);
});

test('parseSyncToken throws on invalid inputs', () => {
  assert.throws(() => parseSyncToken(''), /Empty sync token input/);
  assert.throws(() => parseSyncToken('not-json-or-token'), /Unrecognized sync payload format/);
});

test('computeSyncBundleSummary accurately tallies counts and sizes', () => {
  const bundle: VaultBackupBundle = {
    app: 'RoyalCalculatorVault',
    version: 2,
    exportedAt: 1700000000000,
    gallery: [
      {
        id: 'img1',
        name: 'photo.jpg',
        kind: 'image',
        mimeType: 'image/jpeg',
        sizeBytes: 1024,
        createdAt: 1700000000000,
      },
      {
        id: 'vid1',
        name: 'clip.mp4',
        kind: 'video',
        mimeType: 'video/mp4',
        sizeBytes: 4096,
        createdAt: 1700000000000,
      },
      {
        id: 'doc1',
        name: 'doc.pdf',
        kind: 'pdf',
        mimeType: 'application/pdf',
        sizeBytes: 2048,
        createdAt: 1700000000000,
      },
    ],
    notes: [
      {
        id: 'n1',
        kind: 'note',
        title: 'Secret 1',
        body: 'Body 1',
        tags: ['work'],
        entryDate: '2026-12-30',
        createdAt: 1700000000000,
        updatedAt: 1700000000000,
      },
    ],
  };

  const summary = computeSyncBundleSummary(bundle);
  assert.equal(summary.mediaCount, 3);
  assert.equal(summary.notesCount, 1);
  assert.equal(summary.imageCount, 1);
  assert.equal(summary.videoCount, 1);
  assert.equal(summary.pdfCount, 1);
  assert.equal(summary.totalSizeBytes, 7168);
});

test('mergeNotesList in merge mode adds new notes and updates older ones', () => {
  const existingNotes: DecryptedNote[] = [
    {
      id: 'note-1',
      kind: 'note',
      title: 'Old Title',
      body: 'Old Body',
      tags: ['tag1'],
      entryDate: '2026-12-01',
      createdAt: 1000,
      updatedAt: 1000,
    },
    {
      id: 'note-2',
      kind: 'note',
      title: 'Keep Title',
      body: 'Keep Body',
      tags: ['tag2'],
      entryDate: '2026-12-02',
      createdAt: 2000,
      updatedAt: 3000,
    },
  ];

  const incomingNotes: DecryptedNote[] = [
    {
      id: 'note-1',
      kind: 'note',
      title: 'New Title',
      body: 'New Body',
      tags: ['tag1', 'fresh'],
      entryDate: '2026-12-01',
      createdAt: 1000,
      updatedAt: 5000, // Newer!
    },
    {
      id: 'note-3',
      kind: 'diary',
      title: 'Brand New',
      body: 'New entry',
      tags: ['diary'],
      entryDate: '2026-12-30',
      createdAt: 4000,
      updatedAt: 4000,
    },
  ];

  const result = mergeNotesList(existingNotes, incomingNotes, 'merge');
  assert.equal(result.addedCount, 1); // note-3
  assert.equal(result.updatedCount, 1); // note-1

  const note1 = result.merged.find((n) => n.id === 'note-1');
  assert.equal(note1?.title, 'New Title');
  assert.ok(note1?.tags.includes('fresh'));

  const note2 = result.merged.find((n) => n.id === 'note-2');
  assert.equal(note2?.title, 'Keep Title');

  const note3 = result.merged.find((n) => n.id === 'note-3');
  assert.equal(note3?.title, 'Brand New');
});

test('mergeMediaList deduplicates items by ID', () => {
  const existingMedia: GalleryItem[] = [
    {
      id: 'med-1',
      name: 'file1.jpg',
      kind: 'image',
      mimeType: 'image/jpeg',
      sizeBytes: 100,
      createdAt: 1000,
    },
  ];

  const incomingMedia: GalleryItem[] = [
    {
      id: 'med-1', // duplicate
      name: 'duplicate.jpg',
      kind: 'image',
      mimeType: 'image/jpeg',
      sizeBytes: 100,
      createdAt: 1000,
    },
    {
      id: 'med-2', // new
      name: 'file2.jpg',
      kind: 'image',
      mimeType: 'image/jpeg',
      sizeBytes: 200,
      createdAt: 2000,
    },
  ];

  const result = mergeMediaList(existingMedia, incomingMedia, 'merge');
  assert.equal(result.addedCount, 1);
  assert.equal(result.merged.length, 2);
  assert.equal(result.merged.some((m) => m.id === 'med-2'), true);
});

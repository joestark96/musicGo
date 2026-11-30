import { CompositionNote } from '../types';
import { CHORD_DEFINITIONS } from '../components/StaveVisualizer';

const NOTE_BASE_MIDI: Record<string, number> = {
  'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11
};

const pitchToMidi = (pitch: string): number | null => {
  const match = pitch.trim().match(/^([A-G])([#b]?)(\d)$/);
  if (!match) return null;
  const [, letter, acc, octStr] = match;
  let midi = (parseInt(octStr, 10) + 1) * 12 + NOTE_BASE_MIDI[letter];
  if (acc === '#') midi += 1;
  else if (acc === 'b') midi -= 1;
  return Math.max(0, Math.min(127, midi));
};

const encodeVarLen = (value: number): number[] => {
  let buffer = value & 0x7f;
  const bytes: number[] = [];
  while ((value >>= 7) > 0) {
    buffer <<= 8;
    buffer |= (value & 0x7f) | 0x80;
  }
  while (true) {
    bytes.push(buffer & 0xff);
    if (buffer & 0x80) buffer >>= 8;
    else break;
  }
  return bytes;
};

const DURATION_TICKS: Record<string, number> = {
  '1': 1920, // whole (4 * 480)
  '2': 960,  // half (2 * 480)
  '4': 480,  // quarter (1 * 480)
  '8': 240,  // eighth (0.5 * 480)
};

export const exportCompositionToMidi = (title: string, bpm: number, notes: CompositionNote[]): void => {
  const trackEvents: number[] = [];

  // Tempo Meta Event: microseconds per quarter note
  const mpqn = Math.round(60000000 / Math.max(40, Math.min(240, bpm)));
  trackEvents.push(
    0x00, 0xff, 0x51, 0x03,
    (mpqn >> 16) & 0xff,
    (mpqn >> 8) & 0xff,
    mpqn & 0xff
  );

  // Program Change: Acoustic Grand Piano (0) on channel 0
  trackEvents.push(0x00, 0xc0, 0x00);

  let pendingRestTicks = 0;

  for (const item of notes) {
    const ticks = DURATION_TICKS[item.duration || '4'] || 480;

    if (item.pitch === 'REST') {
      pendingRestTicks += ticks;
      continue;
    }

    let pitchList: string[] = [];
    if (item.pitch.startsWith('CHORD_') && CHORD_DEFINITIONS[item.pitch]) {
      pitchList = CHORD_DEFINITIONS[item.pitch].notes;
    } else if (item.pitch.includes(',')) {
      pitchList = item.pitch.split(',');
    } else {
      pitchList = [item.pitch];
    }

    const midiNotes = pitchList
      .map(pitchToMidi)
      .filter((m): m is number => m !== null);

    if (midiNotes.length === 0) {
      pendingRestTicks += ticks;
      continue;
    }

    // Note On events (first note carries any accumulated rest delta)
    midiNotes.forEach((m, idx) => {
      const delta = idx === 0 ? pendingRestTicks : 0;
      trackEvents.push(...encodeVarLen(delta), 0x90, m, 96);
    });
    pendingRestTicks = 0;

    // Note Off events (first note-off carries full duration ticks)
    midiNotes.forEach((m, idx) => {
      const delta = idx === 0 ? ticks : 0;
      trackEvents.push(...encodeVarLen(delta), 0x80, m, 0);
    });
  }

  // End of Track meta event
  trackEvents.push(0x00, 0xff, 0x2f, 0x00);

  const trackLen = trackEvents.length;
  const header = [
    0x4d, 0x54, 0x68, 0x64, // MThd
    0x00, 0x00, 0x00, 0x06, // header length = 6
    0x00, 0x00,             // format 0
    0x00, 0x01,             // 1 track
    0x01, 0xe0              // 480 ticks per quarter note
  ];
  const trackHeader = [
    0x4d, 0x54, 0x72, 0x6b, // MTrk
    (trackLen >> 24) & 0xff,
    (trackLen >> 16) & 0xff,
    (trackLen >> 8) & 0xff,
    trackLen & 0xff
  ];

  const bytes = new Uint8Array([...header, ...trackHeader, ...trackEvents]);
  const blob = new Blob([bytes], { type: 'audio/midi' });
  const url = URL.createObjectURL(blob);

  const safeName = (title || 'melodia')
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-|-$/g, '');

  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeName || 'musicgo'}.mid`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

// Background music (FR-AUD-05): two original, cheerful small-town themes written for Deep Dig.
// Bouncy swing, jazzy seventh chords, walking bass, light drums. Played by systems/music.js.
//
// Format, per bar (8 eighth notes):
//   chords: one chord symbol per bar, or two separated by a space (half a bar each).
//   melody: "NOTE:EIGHTHS" tokens, "r" is a rest. Every bar must add up to 8 (checked in tests).

export const SONGS = Object.freeze({
  main: {
    title: 'Main Street',
    bpm: 112,
    swing: 0.62,          // share of a beat the first eighth takes (0.5 is straight)
    lead: 'pulse25',
    bars: [
      ['Fmaj7', 'C5:2 A4:1 C5:1 F5:3 E5:1'],
      ['Dm7', 'D5:2 C5:1 A4:1 F4:2 r:2'],
      ['Gm7', 'G4:1 A4:1 Bb4:1 D5:1 F5:2 D5:2'],
      ['C7', 'E5:1 D5:1 C5:1 Bb4:1 G4:2 r:2'],
      ['Am7', 'A4:2 C5:1 E5:1 G5:3 E5:1'],
      ['D7', 'F#5:2 E5:1 D5:1 A4:2 C5:2'],
      ['Gm7 C7', 'Bb4:2 D5:2 E5:1 G5:1 E5:1 C5:1'],
      ['Fmaj7', 'F5:4 r:4'],
      ['Bbmaj7', 'D5:1 F5:1 A5:2 G5:1 F5:1 D5:2'],
      ['Bbm6', 'Db5:2 F5:1 Db5:1 Bb4:3 r:1'],
      ['Am7', 'C5:1 E5:1 G5:2 E5:1 C5:1 A4:2'],
      ['D7', 'F#4:1 A4:1 C5:1 D5:1 F#5:2 r:2'],
      ['Gm7', 'G5:2 F5:1 D5:1 Bb4:2 D5:2'],
      ['C7', 'C5:1 D5:1 E5:1 G5:1 Bb5:2 G5:2'],
      ['Fmaj7 D7', 'A5:2 F5:1 C5:1 F#5:2 D5:2'],
      ['Gm7 C7', 'G5:1 r:1 G5:1 F5:1 E5:2 C5:2'],
    ],
  },
  lamplight: {
    title: 'Lamplight Lane',
    bpm: 92,
    swing: 0.66,
    lead: 'triangle',
    bars: [
      ['Gmaj7', 'B4:3 A4:1 G4:2 D4:2'],
      ['E7', 'E4:1 G#4:1 B4:1 D5:1 C5:2 B4:2'],
      ['Am7', 'A4:3 C5:1 E5:2 D5:2'],
      ['D7', 'C5:2 A4:1 F#4:1 A4:4'],
      ['Bm7', 'D5:3 C#5:1 B4:2 F#4:2'],
      ['Bbdim7', 'G4:1 Bb4:1 Db5:1 E5:1 G5:4'],
      ['Am7', 'E5:2 D5:1 C5:1 A4:2 C5:2'],
      ['D7', 'D5:6 r:2'],
      ['Cmaj7', 'E5:3 D5:1 C5:2 B4:2'],
      ['Cm6', 'Eb5:2 C5:1 A4:1 G4:4'],
      ['Bm7', 'B4:1 D5:1 F#5:2 E5:1 D5:1 B4:2'],
      ['E7', 'G#4:2 B4:1 D5:1 E5:2 G#5:2'],
      ['Am7', 'A5:3 G5:1 E5:2 C5:2'],
      ['D7', 'D5:1 E5:1 F#5:1 A5:1 C6:2 A5:2'],
      ['G6', 'G5:4 D5:2 B4:2'],
      ['D7', 'A4:2 F#4:2 r:4'],
    ],
  },
});

export const SONG_ORDER = Object.freeze(['main', 'lamplight']);

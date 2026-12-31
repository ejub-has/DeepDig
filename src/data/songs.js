// Background music (FR-AUD-05): two original mining tunes written for Deep Dig, built to contrast.
//  - Deep Shaft Anthem: slow, heavy and minor. Stomping drums, anvil, pumping bass, power chords.
//  - Ore Rush: a fast, bright major-key mine-cart run. Boom-chuck bass, banjo-style rolls,
//    train-beat snare and a short plucked lead. Played by systems/music.js.
//
// Format, per bar (8 eighth notes):
//   chords: one chord symbol per bar, or two separated by a space (half a bar each).
//   melody: "NOTE:EIGHTHS" tokens, "r" is a rest. Every bar must add up to 8 (checked in tests).
// Style switches: swing (0.5 is straight), lead (wave), pluck (short notes that die away),
// double (lead also an octave down), bass 'drive' | 'boom', comp 'power' | 'roll', drums 'stomp' | 'train'.

export const SONGS = Object.freeze({
  anthem: {
    title: 'Deep Shaft Anthem',
    bpm: 108,
    swing: 0.5,
    lead: 'pulse12',
    double: true,
    bass: 'drive', comp: 'power', drums: 'stomp',
    bars: [
      ['Dm', 'D4:2 D4:1 F4:1 A4:3 G4:1'],
      ['Dm', 'F4:2 E4:1 D4:1 A4:4'],
      ['Bb', 'Bb4:2 A4:1 G4:1 F4:2 D4:2'],
      ['C', 'E4:2 F4:1 G4:1 C5:4'],
      ['Dm', 'D5:2 C5:1 A4:1 F4:2 A4:2'],
      ['F', 'C5:3 A4:1 F4:2 C5:2'],
      ['Gm', 'Bb4:2 A4:1 G4:1 D5:2 Bb4:2'],
      ['A', 'A4:2 C#5:2 E5:4'],
      ['Bb', 'F5:3 D5:1 Bb4:2 D5:2'],
      ['C', 'E5:3 C5:1 G4:2 C5:2'],
      ['Dm', 'D5:2 F5:2 A5:3 F5:1'],
      ['Dm', 'E5:2 D5:2 r:4'],
      ['Gm', 'G5:3 F5:1 D5:2 Bb4:2'],
      ['Bb', 'F5:3 D5:1 Bb4:2 F5:2'],
      ['A', 'E5:2 C#5:1 A4:1 E5:2 G5:2'],
      ['A', 'A5:4 r:2 A4:1 C#5:1'],
    ],
  },
  orerush: {
    title: 'Ore Rush',
    bpm: 168,
    swing: 0.56,
    lead: 'pulse25',
    pluck: true,
    double: false,
    bass: 'boom', comp: 'roll', drums: 'train',
    bars: [
      ['G', 'G4:1 A4:1 B4:2 D5:2 B4:2'],
      ['G', 'G5:3 E5:1 D5:4'],
      ['C', 'E5:1 E5:1 G5:2 E5:2 C5:2'],
      ['G', 'D5:2 B4:2 G4:4'],
      ['G', 'G4:1 A4:1 B4:2 D5:2 B4:2'],
      ['Em', 'E5:2 G5:2 B5:3 A5:1'],
      ['D', 'A5:2 F#5:2 D5:2 E5:1 F#5:1'],
      ['G', 'G5:4 r:2 D5:1 D5:1'],
      ['G', 'G5:2 G5:1 A5:1 B5:2 G5:2'],
      ['G', 'D5:2 B4:1 D5:1 G5:4'],
      ['C', 'E5:2 G5:2 C6:3 B5:1'],
      ['C', 'A5:2 G5:2 E5:4'],
      ['G', 'D5:2 B4:2 G4:2 B4:2'],
      ['Em', 'E5:3 D5:1 B4:4'],
      ['Am D', 'C5:2 E5:2 D5:2 F#5:2'],
      ['G', 'G5:6 r:2'],
      ['C', 'C6:2 G5:2 E5:2 G5:2'],
      ['C', 'C6:1 B5:1 A5:2 G5:4'],
      ['G', 'B5:2 G5:2 D5:2 G5:2'],
      ['G', 'B5:1 A5:1 G5:2 D5:4'],
      ['A', 'A5:2 E5:2 C#5:2 E5:2'],
      ['A', 'A5:1 G5:1 E5:2 C#5:4'],
      ['D', 'D5:1 E5:1 F#5:1 A5:1 D6:4'],
      ['D', 'C6:2 A5:2 F#5:2 D5:2'],
    ],
  },
});

export const SONG_ORDER = Object.freeze(['anthem', 'orerush']);

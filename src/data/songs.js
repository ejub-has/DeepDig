// Background music (FR-AUD-05): two original mining anthems written for Deep Dig. Straight,
// driving 4/4 with stomping drums, an anvil clink, pumping bass and a bold minor-key lead that is
// doubled an octave down. Played by systems/music.js.
//
// Format, per bar (8 eighth notes):
//   chords: one chord symbol per bar, or two separated by a space (half a bar each).
//   melody: "NOTE:EIGHTHS" tokens, "r" is a rest. Every bar must add up to 8 (checked in tests).
// Style switches: swing (0.5 is straight), lead (pulse duty), bass 'drive' | 'walk',
// comp 'power' | 'stab', drums 'stomp' | 'swing'.

export const SONGS = Object.freeze({
  anthem: {
    title: 'Deep Shaft Anthem',
    bpm: 126,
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
    bpm: 104,
    swing: 0.5,
    lead: 'pulse25',
    double: true,
    bass: 'drive', comp: 'power', drums: 'stomp',
    bars: [
      ['Am', 'A4:2 r:1 A4:1 C5:2 E5:2'],
      ['Am', 'D5:1 C5:1 B4:1 A4:1 E4:4'],
      ['F', 'F4:2 A4:2 C5:3 A4:1'],
      ['G', 'B4:2 G4:2 D5:4'],
      ['Am', 'E5:2 r:1 E5:1 D5:2 C5:2'],
      ['Am', 'B4:1 C5:1 D5:1 E5:1 A4:4'],
      ['Esus4 E', 'A4:2 B4:2 G#4:2 B4:2'],
      ['E', 'E5:6 r:2'],
      ['F', 'C5:2 F5:2 A5:3 F5:1'],
      ['G', 'G5:2 D5:2 B4:2 D5:2'],
      ['C', 'E5:3 G5:1 C6:4'],
      ['Am', 'B5:1 A5:1 G5:1 E5:1 A5:4'],
      ['F', 'A5:2 F5:1 C5:1 A4:2 C5:2'],
      ['G', 'D5:2 B4:1 G4:1 D5:2 G5:2'],
      ['Am', 'E5:3 C5:1 A4:2 E5:2'],
      ['E', 'G#5:2 B5:2 E5:2 r:2'],
    ],
  },
});

export const SONG_ORDER = Object.freeze(['anthem', 'orerush']);

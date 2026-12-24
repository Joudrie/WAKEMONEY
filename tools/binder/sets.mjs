// The five styles and the eight color sets, the same names and colors as chat 5's templates (tools/templates/engine/colors.json there)
export const STYLES = [['classic', 'Classic'], ['clean', 'Clean'], ['bold', 'Bold'], ['warm', 'Warm'], ['photo', 'Photo']];
export const COLORS = [
  ['navy', 'Navy and red', '#1b2f5c', '#d8392b'], ['brick', 'Brick and gold', '#a8261c', '#f4b92f'], ['forest', 'Forest and brass', '#1d5a3f', '#e0b354'], ['teal', 'Teal and coral', '#0b6f78', '#ff8b5e'],
  ['plum', 'Plum and peach', '#5f2a6e', '#f5a25d'], ['rose', 'Rose and gold', '#c2215f', '#ffc24b'], ['sun', 'Sunshine and blue', '#ffcf1a', '#12495a'], ['charcoal', 'Charcoal and orange', '#2b2f36', '#ff7a2f']
].map(([id, name, main, second], i) => ({ id, n: i + 1, name, main, second, ink: id == 'sun' ? '#12495a' : '#fff' }));

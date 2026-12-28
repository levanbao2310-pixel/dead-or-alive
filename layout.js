// Vị trí 3 ghế đối diện/hai bên. Ghế của người chơi là camera.
export const SEATS = {
  left:  { id: 'left', x: 62,  y: 140, name: 'ANALYST',      hair: 0x1c222b, shirt: 0x34495c },
  far:   { id: 'far', x: 155, y: 95,  name: 'PSYCHOLOGIST', hair: 0x5a2f35, shirt: 0x4d3b57 },
  right: { id: 'right', x: 418, y: 140, name: 'AGGRESSIVE',   hair: 0xa8742f, shirt: 0x6b2c28 },
};
export const occupied = (n) => ({ 2: ['far'], 3: ['left', 'right'], 4: ['left', 'far', 'right'] })[n];

import { SEATS, occupied } from './layout.js';
export const createState = (count) => ({
  round: 0, history: [],
  players: [{ id: 'me', name: 'Bạn' }, ...occupied(count).map((id) => ({ id, name: SEATS[id].name }))]
    .map((p) => ({ ...p, score: 0, alive: true })),
});

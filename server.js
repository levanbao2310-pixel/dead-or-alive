// Server tĩnh cho Phase 1 (Socket.IO sẽ gắn vào đây ở Phase 6)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Server } from 'socket.io';
import RoomManager from './RoomManager.js';
const root = fileURLToPath(new URL('./public', import.meta.url));
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript' };
const http = createServer(async (req, res) => {
  try {
    const path = new URL(req.url, 'http://x').pathname;
    const file = join(root, normalize(path === '/' ? '/index.html' : path));
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end('Not found'); }
});

const rooms = new RoomManager();
new Server(http).on('connection', (socket) => {
  let me = null;
  const send = (e, d) => socket.emit(e, d);
  const enter = (fn) => { if (me) rooms.leave(me); me = fn(); };
  socket.on('create', (name) => enter(() => rooms.create(name, send)));
  socket.on('join', (d) => enter(() => rooms.join(d?.code, d?.name, send)));
  socket.on('resume', (d) => { me = rooms.resume(d?.code, d?.token, send); });
  socket.on('ready', () => me && rooms.ready(me));
  socket.on('npc', (n) => me && rooms.setNpc(me, n));
  socket.on('start', () => me && rooms.start(me));
  socket.on('submit', (v) => me && rooms.submit(me, v));
  socket.on('leave', () => { if (me) rooms.leave(me); me = null; });
  socket.on('disconnect', () => { if (me && me.p.send === send) rooms.disconnect(me); });
});
http.listen(process.env.PORT || 3000, () => console.log('http://localhost:' + (process.env.PORT || 3000)));

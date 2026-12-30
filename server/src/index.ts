import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import { Server } from 'socket.io';
import { RoomManager } from './roomManager';

const PORT = Number(process.env.PORT ?? 3001);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDistPath = path.resolve(__dirname, '../../client/dist');

const app = express();
app.use(cors());

app.get('/health', (_req, res) => {
  res.json({ ok: true, game: 'Poeira & Chumbo — Edição Dados' });
});

// Em produção, serve o bundle estático do frontend React na mesma porta do Socket.IO
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
}

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

const roomManager = new RoomManager(io);

io.on('connection', (socket) => {
  socket.on('create_room', (payload: { playerName: string }, ack) => {
    const res = roomManager.createRoom(socket.id, payload?.playerName ?? 'Pistoleiro');
    ack?.(res);
  });

  socket.on('join_room', (payload: { code: string; playerName: string }, ack) => {
    const res = roomManager.joinRoom(
      socket.id,
      payload?.code ?? '',
      payload?.playerName ?? 'Pistoleiro'
    );
    ack?.(res);
  });

  socket.on('leave_room', (_payload, ack) => {
    ack?.(roomManager.leaveRoom(socket.id));
  });

  socket.on('add_bot', (_payload, ack) => {
    ack?.(roomManager.addBot(socket.id));
  });

  socket.on('remove_bot', (_payload, ack) => {
    ack?.(roomManager.removeBot(socket.id));
  });

  socket.on('start_game', (_payload, ack) => {
    ack?.(roomManager.startGame(socket.id));
  });

  socket.on('confirm_intro', (_payload, ack) => {
    ack?.(roomManager.handleConfirmIntro(socket.id));
  });

  socket.on('roll_dice', (_payload, ack) => {
    ack?.(roomManager.handleRollDice(socket.id));
  });

  socket.on('toggle_keep_die', (payload: { dieIndex: number }, ack) => {
    ack?.(roomManager.handleToggleKeepDie(socket.id, payload.dieIndex));
  });

  socket.on('finish_rolling', (_payload, ack) => {
    ack?.(roomManager.handleFinishRolling(socket.id));
  });

  socket.on('resolve_action', (payload, ack) => {
    ack?.(roomManager.handleResolveAction(socket.id, payload));
  });

  socket.on('send_chat', (payload: { text: string }) => {
    roomManager.handleSendChat(socket.id, payload?.text ?? '');
  });

  socket.on('disconnect', () => {
    roomManager.handleDisconnect(socket.id);
  });
});

// Fallback SPA compatível com Express 5 para rotas do navegador
if (fs.existsSync(clientDistPath)) {
  const indexHtml = path.join(clientDistPath, 'index.html');
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/socket.io')) {
      next();
      return;
    }
    res.sendFile(indexHtml);
  });
}

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[Poeira & Chumbo] Servidor ouvindo na porta ${PORT}`);
});

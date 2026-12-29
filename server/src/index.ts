import express from 'express';
import http from 'http';
import cors from 'cors';
import { Server } from 'socket.io';
import { RoomManager } from './roomManager';

const PORT = Number(process.env.PORT ?? 3001);

const app = express();
app.use(cors());
app.get('/health', (_req, res) => {
  res.json({ ok: true, game: 'Poeira & Chumbo — Edição Dados' });
});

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

server.listen(PORT, () => {
  console.log(`[Poeira & Chumbo] Servidor Socket.IO ouvindo na porta ${PORT}`);
});

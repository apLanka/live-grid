import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import type { Server, Socket } from 'socket.io';
import type { LeaderboardEntry } from '../leaderboard/leaderboard.types';
import {
  LEADERBOARD_NAMESPACE,
  SUBSCRIBERS_ROOM,
  WS_SUBSCRIBE_EVENT,
  WS_UPDATE_EVENT,
} from './websocket.constants';
import { MetricsService } from '../metrics/metrics.service';

@WebSocketGateway({
  namespace: LEADERBOARD_NAMESPACE,
  cors: { origin: process.env.WS_CORS_ORIGIN?.trim() ?? 'http://localhost:5173' },
  pingInterval: 25000,
  pingTimeout: 60000,
})
export class LeaderboardGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(LeaderboardGateway.name);

  @WebSocketServer()
  server!: Server;

  private activeSubscribers = 0;

  handleConnection(client: Socket) {
    MetricsService.websocketConnections.inc();
    this.logger.debug(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    if (client.data?.subscribed) {
      client.data.subscribed = false;
      this.activeSubscribers = Math.max(0, this.activeSubscribers - 1);
    }
    MetricsService.websocketConnections.dec();

    this.logger.debug(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage(WS_SUBSCRIBE_EVENT)
  handleSubscribe(
    @ConnectedSocket() client: Socket,
    // no payload required by protocol; keep signature flexible
    @MessageBody() _payload: unknown,
  ) {
    if (!client.data?.subscribed) {
      client.data.subscribed = true;
      client.join(SUBSCRIBERS_ROOM);
      this.activeSubscribers += 1;
    }
  }

  // Called by the fan-out service after Redis has been updated.
  broadcastLeaderboardUpdate(entries: LeaderboardEntry[]) {
    if (!this.server) return;

    this.server.to(SUBSCRIBERS_ROOM).emit(WS_UPDATE_EVENT, entries);
    this.logger.debug(`Broadcast leaderboard update to room "${SUBSCRIBERS_ROOM}" (${entries.length} entries)`);
  }

  getActiveSubscriberCount() {
    return this.activeSubscribers;
  }
}

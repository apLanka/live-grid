import type { LeaderboardEntry } from '../leaderboard/leaderboard.types';
import { SUBSCRIBERS_ROOM, WS_UPDATE_EVENT } from './websocket.constants';
import { LeaderboardGateway } from './leaderboard.gateway';

describe('LeaderboardGateway', () => {
  it('broadcastLeaderboardUpdate should emit to subscriber room', () => {
    const emit = jest.fn();
    const to = jest.fn(() => ({ emit }));

    const gateway = new LeaderboardGateway();
    (gateway as any).server = { to };
    (gateway as any).activeSubscribers = 1;

    const entries: LeaderboardEntry[] = [
      { rank: 1, userId: 'usr_1', username: 'Alice', score: 10 },
    ];

    gateway.broadcastLeaderboardUpdate(entries);

    expect(to).toHaveBeenCalledWith(SUBSCRIBERS_ROOM);
    expect(emit).toHaveBeenCalledWith(WS_UPDATE_EVENT, entries);
  });

  it('leaderboard:subscribe should join subscribers room', () => {
    const gateway = new LeaderboardGateway();
    (gateway as any).server = { to: jest.fn() };
    (gateway as any).activeSubscribers = 0;

    const join = jest.fn();
    const client = { id: 'socket1', data: {}, join } as any;

    gateway.handleSubscribe(client, undefined);

    expect(join).toHaveBeenCalledWith(SUBSCRIBERS_ROOM);
    expect((gateway as any).activeSubscribers).toBe(1);
    expect(client.data.subscribed).toBe(true);
  });

  it('handleDisconnect should decrement activeSubscribers when subscribed', () => {
    const gateway = new LeaderboardGateway();
    (gateway as any).activeSubscribers = 2;

    const client = { id: 'socket1', data: { subscribed: true } } as any;
    gateway.handleDisconnect(client);

    expect((gateway as any).activeSubscribers).toBe(1);
  });
});

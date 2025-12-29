import { describe, it, expect } from 'vitest';
import { reduce } from './reducer';
import { EventType, MapEvent } from './types';

describe('Map Reducer', () => {
  it('should handle NODE_CREATED', () => {
    const event: MapEvent = {
      id: '1',
      mapId: 'map1',
      userId: 'user1',
      timestamp: Date.now(),
      seq: 1,
      type: EventType.NODE_CREATED,
      payload: { nodeId: 'node1', text: 'Hello', x: 10, y: 20 },
    };
    const state = reduce([event]);
    expect(state.nodes['node1']).toEqual({ id: 'node1', label: 'Hello', x: 10, y: 20 });
  });

  it('should handle NODE_MOVED', () => {
    const events: MapEvent[] = [
      {
        id: '1',
        mapId: 'map1',
        userId: 'user1',
        timestamp: Date.now(),
        seq: 1,
        type: EventType.NODE_CREATED,
        payload: { nodeId: 'node1', text: 'Hello', x: 10, y: 20 },
      },
      {
        id: '2',
        mapId: 'map1',
        userId: 'user1',
        timestamp: Date.now(),
        seq: 2,
        type: EventType.NODE_MOVED,
        payload: { nodeId: 'node1', x: 30, y: 40 },
      },
    ];
    const state = reduce(events);
    expect(state.nodes['node1']).toEqual({ id: 'node1', label: 'Hello', x: 30, y: 40 });
  });

  it('should handle EDGE_CREATED and NODE_DELETED cascade', () => {
    const events: MapEvent[] = [
      {
        id: '1',
        mapId: 'map1',
        userId: 'user1',
        timestamp: Date.now(),
        seq: 1,
        type: EventType.NODE_CREATED,
        payload: { nodeId: 'n1', text: 'A', x: 0, y: 0 },
      },
      {
        id: '2',
        mapId: 'map1',
        userId: 'user1',
        timestamp: Date.now(),
        seq: 2,
        type: EventType.NODE_CREATED,
        payload: { nodeId: 'n2', text: 'B', x: 100, y: 100 },
      },
      {
        id: '3',
        mapId: 'map1',
        userId: 'user1',
        timestamp: Date.now(),
        seq: 3,
        type: EventType.EDGE_CREATED,
        payload: { edgeId: 'e1', sourceId: 'n1', targetId: 'n2' },
      },
    ];
    let state = reduce(events);
    expect(state.edges['e1']).toBeDefined();

    const deleteEvent: MapEvent = {
        id: '4',
        mapId: 'map1',
        userId: 'user1',
        timestamp: Date.now(),
        seq: 4,
        type: EventType.NODE_DELETED,
        payload: { nodeId: 'n1' },
    };
    state = reduce([deleteEvent], state);
    
    expect(state.nodes['n1']).toBeUndefined();
    expect(state.edges['e1']).toBeUndefined(); // Should be deleted
  });
});

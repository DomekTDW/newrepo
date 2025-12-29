import { z } from "zod";

export const EventType = {
  MAP_CREATED: "MAP_CREATED",
  NODE_CREATED: "NODE_CREATED",
  NODE_UPDATED: "NODE_UPDATED",
  NODE_MOVED: "NODE_MOVED",
  NODE_DELETED: "NODE_DELETED",
  EDGE_CREATED: "EDGE_CREATED",
  EDGE_DELETED: "EDGE_DELETED",
} as const;

export type EventType = typeof EventType[keyof typeof EventType];

export const NodeCreatedPayloadSchema = z.object({
  nodeId: z.string(),
  text: z.string(),
  x: z.number(),
  y: z.number(),
});

export const NodeUpdatedPayloadSchema = z.object({
  nodeId: z.string(),
  patch: z.object({
    text: z.string().optional(),
  }),
});

export const NodeMovedPayloadSchema = z.object({
  nodeId: z.string(),
  x: z.number(),
  y: z.number(),
});

export const NodeDeletedPayloadSchema = z.object({
  nodeId: z.string(),
});

export const EdgeCreatedPayloadSchema = z.object({
  edgeId: z.string(),
  sourceId: z.string(),
  targetId: z.string(),
  label: z.string().optional(),
});

export const EdgeDeletedPayloadSchema = z.object({
  edgeId: z.string(),
});

export interface MapEventBase {
  id: string;
  mapId: string;
  userId: string;
  timestamp: number;
  seq: number;
  clientId?: string;
}

export interface MapCreatedEvent extends MapEventBase {
  type: typeof EventType.MAP_CREATED;
  payload: Record<string, never>;
}

export interface NodeCreatedEvent extends MapEventBase {
  type: typeof EventType.NODE_CREATED;
  payload: z.infer<typeof NodeCreatedPayloadSchema>;
}

export interface NodeUpdatedEvent extends MapEventBase {
  type: typeof EventType.NODE_UPDATED;
  payload: z.infer<typeof NodeUpdatedPayloadSchema>;
}

export interface NodeMovedEvent extends MapEventBase {
  type: typeof EventType.NODE_MOVED;
  payload: z.infer<typeof NodeMovedPayloadSchema>;
}

export interface NodeDeletedEvent extends MapEventBase {
  type: typeof EventType.NODE_DELETED;
  payload: z.infer<typeof NodeDeletedPayloadSchema>;
}

export interface EdgeCreatedEvent extends MapEventBase {
  type: typeof EventType.EDGE_CREATED;
  payload: z.infer<typeof EdgeCreatedPayloadSchema>;
}

export interface EdgeDeletedEvent extends MapEventBase {
  type: typeof EventType.EDGE_DELETED;
  payload: z.infer<typeof EdgeDeletedPayloadSchema>;
}

export type MapEvent =
  | MapCreatedEvent
  | NodeCreatedEvent
  | NodeUpdatedEvent
  | NodeMovedEvent
  | NodeDeletedEvent
  | EdgeCreatedEvent
  | EdgeDeletedEvent;

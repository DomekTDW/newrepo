import {
  NodeCreatedPayloadSchema,
  NodeUpdatedPayloadSchema,
  NodeMovedPayloadSchema,
  NodeDeletedPayloadSchema,
  EdgeCreatedPayloadSchema,
  EdgeDeletedPayloadSchema,
  EventType
} from "@/domain/events/types";
import { z } from "zod";

export const ToolActionSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal(EventType.NODE_CREATED), payload: NodeCreatedPayloadSchema }),
  z.object({ type: z.literal(EventType.NODE_UPDATED), payload: NodeUpdatedPayloadSchema }),
  z.object({ type: z.literal(EventType.NODE_MOVED), payload: NodeMovedPayloadSchema }),
  z.object({ type: z.literal(EventType.NODE_DELETED), payload: NodeDeletedPayloadSchema }),
  z.object({ type: z.literal(EventType.EDGE_CREATED), payload: EdgeCreatedPayloadSchema }),
  z.object({ type: z.literal(EventType.EDGE_DELETED), payload: EdgeDeletedPayloadSchema }),
]);

export type ToolAction = z.infer<typeof ToolActionSchema>;

export const ProposalSchema = z.object({
  rationale: z.string(),
  actions: z.array(ToolActionSchema),
});

export type Proposal = z.infer<typeof ProposalSchema>;

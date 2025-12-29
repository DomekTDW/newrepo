import { NextResponse } from 'next/server';
import { z } from 'zod';
import { Proposal } from '../types';
import { EventType } from '@/domain/events/types';

const RequestSchema = z.object({
  mapId: z.string(),
  recentEventsSummary: z.any(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    RequestSchema.parse(body);

    const proposal: Proposal = {
      rationale: "This is a stub proposal based on recent activity.",
      actions: [
        {
          type: EventType.NODE_CREATED,
          payload: {
            nodeId: `stub-node-${Date.now()}`,
            text: "Suggested Node",
            x: 100,
            y: 100,
          },
        },
      ],
    };

    return NextResponse.json(proposal);
  } catch (error) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}

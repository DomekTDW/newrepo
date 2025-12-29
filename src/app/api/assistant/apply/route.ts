import { NextResponse } from 'next/server';
import { z } from 'zod';
import { ProposalSchema } from '../types';

const RequestSchema = z.object({
  mapId: z.string(),
  proposal: ProposalSchema,
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { mapId, proposal } = RequestSchema.parse(body);

    return NextResponse.json({ success: true, appliedActions: proposal.actions.length });
  } catch (error) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}

import { NextResponse } from 'next/server';
import { z } from 'zod';

const RequestSchema = z.object({
  mapId: z.string(),
  chatId: z.string(),
  userMessage: z.string(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { mapId, chatId, userMessage } = RequestSchema.parse(body);

    return NextResponse.json({
      role: 'assistant',
      content: `Received message: "${userMessage}" for map ${mapId}. This is a stub response.`,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}

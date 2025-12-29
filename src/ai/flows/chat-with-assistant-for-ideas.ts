'use server';

/**
 * @fileOverview A flow for chatting with an AI assistant to generate ideas.
 *
 * - chatWithAssistantForIdeas - A function that handles the chat with the assistant for idea generation.
 * - ChatWithAssistantInput - The input type for the chatWithAssistantForIdeas function.
 * - ChatWithAssistantOutput - The return type for the chatWithAssistantForIdeas function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ChatWithAssistantInputSchema = z.object({
  message: z.string().describe('The user message to the AI assistant.'),
  userId: z.string().describe('The unique identifier for the user.'),
});
export type ChatWithAssistantInput = z.infer<typeof ChatWithAssistantInputSchema>;

const ChatWithAssistantOutputSchema = z.object({
  response: z.string().describe('The AI assistant response.'),
});
export type ChatWithAssistantOutput = z.infer<typeof ChatWithAssistantOutputSchema>;

export async function chatWithAssistantForIdeas(input: ChatWithAssistantInput): Promise<ChatWithAssistantOutput> {
  return chatWithAssistantForIdeasFlow(input);
}

const prompt = ai.definePrompt({
  name: 'chatWithAssistantForIdeasPrompt',
  input: {schema: ChatWithAssistantInputSchema},
  output: {schema: ChatWithAssistantOutputSchema},
  prompt: `You are a creative AI assistant helping the user generate ideas for mind mapping.
  Your goal is to provide helpful and inspiring suggestions based on the user's input.
  Consider the user's profile and past conversations to tailor your responses.

  User message: {{{message}}}
  `,
});

const chatWithAssistantForIdeasFlow = ai.defineFlow(
  {
    name: 'chatWithAssistantForIdeasFlow',
    inputSchema: ChatWithAssistantInputSchema,
    outputSchema: ChatWithAssistantOutputSchema,
  },
  async input => {
    // TODO: Implement user profiling and semantic vector analysis here
    // to personalize the assistant's responses.
    const {output} = await prompt(input);
    return output!;
  }
);

'use server';
/**
 * @fileOverview This file defines a Genkit flow for generating a new mind map based on a prompt provided by the user.
 *
 * It exports:
 * - `generateNewMap`: An async function that takes a prompt as input and returns a JSON representation of a mind map.
 * - `GenerateNewMapInput`: The input type for the `generateNewMap` function, which is a string representing the user's prompt.
 * - `GenerateNewMapOutput`: The output type for the `generateNewMap` function, which is a string representing the JSON mind map.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateNewMapInputSchema = z.string().describe('A prompt for generating a new mind map.');
export type GenerateNewMapInput = z.infer<typeof GenerateNewMapInputSchema>;

const GenerateNewMapOutputSchema = z.string().describe('A JSON representation of a mind map.');
export type GenerateNewMapOutput = z.infer<typeof GenerateNewMapOutputSchema>;


export async function generateNewMap(prompt: GenerateNewMapInput): Promise<GenerateNewMapOutput> {
  return generateNewMapFlow(prompt);
}

const generateNewMapPrompt = ai.definePrompt({
  name: 'generateNewMapPrompt',
  input: {schema: GenerateNewMapInputSchema},
  output: {schema: GenerateNewMapOutputSchema},
  prompt: `You are an AI assistant specialized in generating mind maps in JSON format based on user prompts. The JSON should have nodes and connection lines as bezier curves.

  Given the following prompt, generate a mind map in JSON format:
  {{prompt}}`,
});

const generateNewMapFlow = ai.defineFlow(
  {
    name: 'generateNewMapFlow',
    inputSchema: GenerateNewMapInputSchema,
    outputSchema: GenerateNewMapOutputSchema,
  },
  async input => {
    const {output} = await generateNewMapPrompt(input);
    return output!;
  }
);

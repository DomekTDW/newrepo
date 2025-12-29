'use server';

/**
 * @fileOverview AI assistant for analyzing existing mind maps and providing suggestions.
 *
 * - analyzeExistingMap - Analyzes the mind map and returns suggestions.
 * - AnalyzeExistingMapInput - Input type for the analyzeExistingMap function.
 * - AnalyzeExistingMapOutput - Output type for the analyzeExistingMap function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeExistingMapInputSchema = z.object({
  mindMapData: z
    .string()
    .describe(
      'The mind map data in JSON format, including nodes and connections.'
    ),
});
export type AnalyzeExistingMapInput = z.infer<typeof AnalyzeExistingMapInputSchema>;

const AnalyzeExistingMapOutputSchema = z.object({
  suggestions: z
    .string()
    .describe(
      'Suggestions for new connections, ideas, and improvements to the mind map.'
    ),
});
export type AnalyzeExistingMapOutput = z.infer<typeof AnalyzeExistingMapOutputSchema>;

export async function analyzeExistingMap(
  input: AnalyzeExistingMapInput
): Promise<AnalyzeExistingMapOutput> {
  return analyzeExistingMapFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeExistingMapPrompt',
  input: {schema: AnalyzeExistingMapInputSchema},
  output: {schema: AnalyzeExistingMapOutputSchema},
  prompt: `You are an AI assistant specializing in analyzing mind maps. Analyze the given mind map data and provide suggestions for new connections, ideas, and improvements.

Mind Map Data: {{{mindMapData}}}

Suggestions:`,
});

const analyzeExistingMapFlow = ai.defineFlow(
  {
    name: 'analyzeExistingMapFlow',
    inputSchema: AnalyzeExistingMapInputSchema,
    outputSchema: AnalyzeExistingMapOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

'use server';

/**
 * @fileOverview Automatically generates a summary for a given link.
 *
 * - summarizeLink - A function that generates a summary for a given link.
 * - SummarizeLinkInput - The input type for the summarizeLink function, which includes the link to be summarized.
 * - SummarizeLinkOutput - The return type for the summarizeLink function, which includes the generated summary.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeLinkInputSchema = z.object({
  link: z.string().url().describe('The link to be summarized.'),
});
export type SummarizeLinkInput = z.infer<typeof SummarizeLinkInputSchema>;

const SummarizeLinkOutputSchema = z.object({
  summary: z.string().describe('The generated summary for the link.'),
});
export type SummarizeLinkOutput = z.infer<typeof SummarizeLinkOutputSchema>;

export async function summarizeLink(input: SummarizeLinkInput): Promise<SummarizeLinkOutput> {
  return summarizeLinkFlow(input);
}

const summarizeLinkPrompt = ai.definePrompt({
  name: 'summarizeLinkPrompt',
  input: {schema: SummarizeLinkInputSchema},
  output: {schema: SummarizeLinkOutputSchema},
  prompt: `Summarize the content of the following link:\n\n{{{link}}}`,
});

const summarizeLinkFlow = ai.defineFlow(
  {
    name: 'summarizeLinkFlow',
    inputSchema: SummarizeLinkInputSchema,
    outputSchema: SummarizeLinkOutputSchema,
  },
  async input => {
    const {output} = await summarizeLinkPrompt(input);
    return output!;
  }
);

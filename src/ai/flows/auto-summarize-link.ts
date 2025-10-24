'use server';

/**
 * @fileOverview Automatically generates a summary for a given link's content.
 *
 * - summarizeLink - A function that generates a summary for given content.
 * - SummarizeLinkInput - The input type for the summarizeLink function, which includes the page content to be summarized.
 * - SummarizeLinkOutput - The return type for the summarizeLink function, which includes the generated summary.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeLinkInputSchema = z.object({
  content: z.string().describe('The text content of the web page to be summarized.'),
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
  prompt: `Summarize the following content in 2-3 sentences:\n\n{{{content}}}`,
});

const summarizeLinkFlow = ai.defineFlow(
  {
    name: 'summarizeLinkFlow',
    inputSchema: SummarizeLinkInputSchema,
    outputSchema: SummarizeLinkOutputSchema,
  },
  async input => {
    // If content is very long, truncate it to avoid hitting model limits
    const truncatedContent = input.content.substring(0, 15000);
    const {output} = await summarizeLinkPrompt({ content: truncatedContent });
    return output!;
  }
);

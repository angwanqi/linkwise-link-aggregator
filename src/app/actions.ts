'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { summarizeLink } from '@/ai/flows/auto-summarize-link';
import { generateTags } from '@/ai/flows/intelligent-tagging';
import { placeholderImages } from '@/lib/placeholder-images';

const AddLinkSchema = z.object({
  url: z.string().url({ message: 'Please enter a valid URL.' }),
});

async function getUrlTitle(url: string): Promise<string> {
  try {
    const response = await fetch(url, { headers: { 'User-Agent': 'LinkWiseBot/1.0' }, next: { revalidate: 3600 } });
    if (!response.ok) {
      return new URL(url).hostname;
    }
    const text = await response.text();
    const titleMatch = text.match(/<title>(.*?)<\/title>/i);
    return titleMatch ? titleMatch[1] : new URL(url).hostname;
  } catch (error) {
    console.error('Error fetching URL title:', error);
    return new URL(url).hostname;
  }
}

async function getUrlContent(url: string): Promise<string> {
    try {
        const response = await fetch(url, { headers: { 'User-Agent': 'LinkWiseBot/1.0' }, next: { revalidate: 3600 } });
        if (!response.ok) {
            console.error(`Error fetching URL content: ${response.status} ${response.statusText}`);
            return '';
        }
        // Very basic content extraction, might need a library like Cheerio for better results
        const text = await response.text();
        const bodyMatch = text.match(/<body[^>]*>([\s\S]*)<\/body>/i);
        return bodyMatch ? bodyMatch[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() : '';
    } catch (error) {
        console.error('Error fetching URL content:', error);
        return '';
    }
}


export async function addLinkAction(uid: string | null, prevState: any, formData: FormData) {
  if (!uid) {
    return {
      data: null,
      message: 'Authentication required. Please sign in.',
      isError: true,
    };
  }

  const validatedFields = AddLinkSchema.safeParse({
    url: formData.get('url'),
  });

  if (!validatedFields.success) {
    return {
      data: null,
      message: validatedFields.error.flatten().fieldErrors.url?.[0] || 'Invalid input.',
      isError: true,
    };
  }

  const { url } = validatedFields.data;

  try {
    // Stage 1: Get Title and Content (run in parallel)
    const [title, content] = await Promise.all([
      getUrlTitle(url),
      getUrlContent(url)
    ]);
    
    // Stage 2: AI Summarization & Tagging (run in parallel)
    const [summaryResult, tagsResult] = await Promise.all([
      summarizeLink({ content }),
      generateTags({ url, title, summary: '' }) // Pass empty summary initially for faster tagging
    ]);
    
    const summary = summaryResult.summary;
    const tags = tagsResult.tags;

    // Stage 3: Get a random placeholder image
    const linkPlaceholders = placeholderImages.filter(img => img.id.startsWith('link-placeholder-'));
    const randomImage = linkPlaceholders[Math.floor(Math.random() * linkPlaceholders.length)];
    const imageUrl = randomImage.imageUrl;

    revalidatePath('/dashboard');
    return { 
      data: {
        userId: uid,
        url,
        title,
        summary,
        tags,
        imageUrl,
      },
      message: 'Link processed successfully!', 
      isError: false 
    };

  } catch (error) {
    console.error('Error processing link:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    return {
      data: null,
      message: `Failed to process link. The AI may be unavailable or the URL is not accessible. (${errorMessage})`,
      isError: true,
    };
  }
}

export async function deleteLinkAction(prevState: any, formData: FormData) {
  const uid = formData.get('userId') as string;
  const linkId = formData.get('linkId') as string;

  if (!uid || !linkId) {
    return {
      message: 'User ID and Link ID are required.',
      isError: true,
    };
  }

  // NOTE: Firestore deletion will happen on the client-side for optimistic UI updates.
  // This server action is primarily for revalidation.
  
  revalidatePath('/dashboard');
  return {
    message: 'Link will be deleted.',
    isError: false,
    deletedLinkId: linkId,
  };
}

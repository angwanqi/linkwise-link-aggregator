'use server';

import { z } from 'zod';
import { collection, serverTimestamp } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';
import { summarizeLink } from '@/ai/flows/auto-summarize-link';
import { generateTags } from '@/ai/flows/intelligent-tagging';
import { placeholderImages } from '@/lib/placeholder-images';
import { initializeFirebase, addDocumentNonBlocking } from '@/firebase';

const AddLinkSchema = z.object({
  url: z.string().url({ message: 'Please enter a valid URL.' }),
});

async function getUrlTitle(url: string): Promise<string> {
  try {
    const response = await fetch(url, { headers: { 'User-Agent': 'LinkWiseBot/1.0' } });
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

export async function addLinkAction(prevState: any, formData: FormData, user: {uid: string} | null) {
  if (!user) {
    return {
      message: 'Authentication required.',
      isError: true,
    };
  }

  const validatedFields = AddLinkSchema.safeParse({
    url: formData.get('url'),
  });

  if (!validatedFields.success) {
    return {
      message: validatedFields.error.flatten().fieldErrors.url?.[0] || 'Invalid input.',
      isError: true,
    };
  }

  const { url } = validatedFields.data;
  const { firestore } = initializeFirebase();

  try {
    // Stage 1: Get Title
    const title = await getUrlTitle(url);

    // Stage 2: AI Summarization
    const summaryResult = await summarizeLink({ link: url });
    const summary = summaryResult.summary;

    // Stage 3: AI Tagging
    const tagsResult = await generateTags({ url, title, summary });
    const tags = tagsResult.tags;

    // Stage 4: Get a random placeholder image
    const linkPlaceholders = placeholderImages.filter(img => img.id.startsWith('link-placeholder-'));
    const randomImage = linkPlaceholders[Math.floor(Math.random() * linkPlaceholders.length)];
    const imageUrl = randomImage.imageUrl;

    // Stage 5: Save to Firestore
    addDocumentNonBlocking(collection(firestore, 'users', user.uid, 'links'), {
      userId: user.uid,
      url,
      title,
      summary,
      tags,
      imageUrl,
      createdAt: serverTimestamp(),
    });

    revalidatePath('/dashboard');
    return { message: 'Link added successfully!', isError: false };
  } catch (error) {
    console.error('Error processing link:', error);
    return {
      message: 'Failed to process link. The AI may be unavailable or the URL is not accessible.',
      isError: true,
    };
  }
}

'use client';

import { collection, query, where, orderBy } from 'firebase/firestore';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import type { Link } from '@/lib/types';
import { redirect, useSearchParams } from 'next/navigation';
import TagSidebar from '@/components/dashboard/tag-sidebar';
import LinkCard from '@/components/dashboard/link-card';
import { PlusCircle, BookDashed } from 'lucide-react';
import AddLinkDialog from '@/components/dashboard/add-link-dialog';
import { useEffect } from 'react';

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const searchParams = useSearchParams();
  const selectedTag = searchParams.get('tag');

  const linksQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(
      collection(firestore, 'links'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );
  }, [firestore, user]);

  const { data: allLinks, isLoading: linksLoading } = useCollection<Link>(linksQuery);

  useEffect(() => {
    if (!isUserLoading && !user) {
      redirect('/');
    }
  }, [user, isUserLoading]);
  
  if (isUserLoading || linksLoading || !allLinks) {
    return (
       <div className="flex h-[80vh] items-center justify-center">
        <BookDashed className="h-12 w-12 animate-pulse text-primary" />
      </div>
    );
  }

  const filteredLinks = selectedTag
    ? allLinks.filter(link => link.tags.includes(selectedTag))
    : allLinks;

  const allTags = [...new Set(allLinks.flatMap(link => link.tags))].sort();

  return (
    <div className="container mx-auto grid grid-cols-1 gap-8 px-4 py-8 md:grid-cols-4 lg:grid-cols-5">
      <aside className="col-span-1 md:sticky md:top-24 h-fit">
        <TagSidebar allTags={allTags} selectedTag={selectedTag ?? undefined} />
      </aside>
      <div className="md:col-span-3 lg:col-span-4">
        {filteredLinks.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
            {filteredLinks.map(link => (
              <LinkCard key={link.id} link={link} />
            ))}
          </div>
        ) : (
          <div className="flex h-[60vh] flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 text-center">
            <BookDashed className="mb-4 h-16 w-16 text-gray-400" />
            <h2 className="font-headline text-2xl font-semibold text-gray-700">
              {selectedTag ? `No links found for "${selectedTag}"` : "You have no saved links"}
            </h2>
            <p className="mt-2 text-gray-500">
              {selectedTag ? "Try a different tag or add a new link." : "Start by adding your first link!"}
            </p>
            <AddLinkDialog>
              <button className="mt-6 inline-flex items-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2">
                <PlusCircle className="mr-2 h-4 w-4" />
                Add New Link
              </button>
            </AddLinkDialog>
          </div>
        )}
      </div>
    </div>
  );
}

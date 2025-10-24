'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Tag } from 'lucide-react';
import { cn } from '@/lib/utils';

type TagSidebarProps = {
  allTags: string[];
  selectedTag?: string;
};

export default function TagSidebar({ allTags, selectedTag }: TagSidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const handleTagClick = (tag?: string) => {
    const current = new URLSearchParams(Array.from(searchParams.entries()));
    if (tag) {
      current.set('tag', tag);
    } else {
      current.delete('tag');
    }
    const search = current.toString();
    const query = search ? `?${search}` : '';
    router.push(`${pathname}${query}`);
  };

  return (
    <div className="space-y-4">
      <h2 className="font-headline text-lg font-semibold">Tags</h2>
      <div className="space-y-1">
        <Button
          variant="ghost"
          className={cn(
            'w-full justify-start',
            !selectedTag && 'bg-accent text-accent-foreground'
          )}
          onClick={() => handleTagClick()}
        >
          All Links
        </Button>
        {allTags.map((tag) => (
          <Button
            key={tag}
            variant="ghost"
            className={cn(
              'w-full justify-start',
              selectedTag === tag && 'bg-accent text-accent-foreground'
            )}
            onClick={() => handleTagClick(tag)}
          >
            <Tag className="mr-2 h-4 w-4" />
            {tag}
          </Button>
        ))}
      </div>
    </div>
  );
}

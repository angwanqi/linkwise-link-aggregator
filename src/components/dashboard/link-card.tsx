import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Link as LinkType } from '@/lib/types';
import { ArrowUpRight } from 'lucide-react';
import DeleteLinkDialog from './delete-link-dialog';

export default function LinkCard({ link }: { link: LinkType }) {
  const domain = new URL(link.url).hostname;

  return (
    <Card className="flex flex-col overflow-hidden transition-all hover:shadow-lg">
      <div className="relative aspect-[3/2] w-full">
        <Image
          src={link.imageUrl}
          alt={link.title}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          data-ai-hint="placeholder image"
        />
        <div className="absolute top-2 right-2">
            <DeleteLinkDialog linkId={link.id!} />
        </div>
      </div>
      <CardHeader>
        <CardTitle className="font-headline text-xl leading-tight">
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-start gap-2 hover:underline"
          >
            {link.title}
            <ArrowUpRight className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
          </a>
        </CardTitle>
        <CardDescription>{domain}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        <p className="text-sm text-muted-foreground">{link.summary}</p>
      </CardContent>
      <CardFooter className="flex flex-wrap gap-2">
        {link.tags.map((tag) => (
          <Link key={tag} href={`/dashboard?tag=${encodeURIComponent(tag)}`}>
            <Badge
              variant="secondary"
              className="cursor-pointer transition-colors hover:bg-secondary/80"
            >
              {tag}
            </Badge>
          </Link>
        ))}
      </CardFooter>
    </Card>
  );
}

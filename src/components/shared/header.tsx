import Link from 'next/link';
import { BookMarked, PlusCircle } from 'lucide-react';
import UserNav from './user-nav';
import AddLinkDialog from '../dashboard/add-link-dialog';

export default function Header() {
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center space-x-4 px-4 sm:justify-between sm:space-x-0">
        <Link href="/dashboard" className="flex items-center gap-2">
          <BookMarked className="h-7 w-7 text-primary" />
          <span className="font-headline text-2xl font-bold">LinkWise</span>
        </Link>
        <div className="flex flex-1 items-center justify-end space-x-4">
          <nav className="flex items-center space-x-2">
            <AddLinkDialog>
               <button className="hidden sm:inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2">
                <PlusCircle className="mr-2 h-4 w-4" /> Add Link
              </button>
            </AddLinkDialog>
            <UserNav />
          </nav>
        </div>
      </div>
    </header>
  );
}

'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { useUser, useFirestore, deleteDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { useActionState, useEffect } from 'react';
import { deleteLinkAction } from '@/app/actions';

export default function DeleteLinkDialog({ linkId }: { linkId: string }) {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [state, dispatch] = useActionState(deleteLinkAction, { message: '', isError: false });

  useEffect(() => {
    if (state?.deletedLinkId === linkId && user) {
      const docRef = doc(firestore, 'users', user.uid, 'links', linkId);
      deleteDocumentNonBlocking(docRef);
      toast({
        title: 'Success!',
        description: 'Link deleted successfully.',
      });
    } else if (state?.isError) {
        toast({
            title: 'Error',
            description: state.message,
            variant: 'destructive',
        });
    }
  }, [state, linkId, user, firestore, toast]);

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" size="icon" className="h-8 w-8 bg-destructive/80 hover:bg-destructive backdrop-blur-sm">
          <Trash2 className="h-4 w-4" />
          <span className="sr-only">Delete Link</span>
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete this link from your collection.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <form action={dispatch}>
              <input type="hidden" name="linkId" value={linkId} />
              <input type="hidden" name="userId" value={user?.uid ?? ''} />
            <AlertDialogAction asChild>
                <Button type="submit" variant="destructive">Delete</Button>
            </AlertDialogAction>
          </form>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

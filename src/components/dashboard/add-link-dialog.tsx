'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { addLinkAction } from '@/app/actions';
import { useActionState, useEffect, useRef, useState, useTransition } from 'react';
import { useFormStatus } from 'react-dom';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { useUser, useFirestore, addDocumentNonBlocking } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      {pending ? 'Processing...' : 'Add Link'}
    </Button>
  );
}

export default function AddLinkDialog({ children }: { children: React.ReactNode }) {
  const { user } = useUser();
  const firestore = useFirestore();
  const initialState = { data: null, message: '', isError: false };

  // Bind the user.uid to the action. This creates a stable function reference.
  const formAction = addLinkAction.bind(null, user?.uid ?? null);
  
  const [state, dispatch] = useActionState(formAction, initialState);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!state) return;
    
    if (state.message) {
      if (state.isError) {
        toast({
          title: 'Error',
          description: state.message,
          variant: 'destructive',
        });
      } else if (state.data && user) {
        // Data processing was successful on server, now add to Firestore on client
        addDocumentNonBlocking(collection(firestore, 'users', user.uid, 'links'), {
            ...state.data,
            createdAt: serverTimestamp(),
        });
        toast({
          title: 'Success!',
          description: "Link added successfully!",
        });
        formRef.current?.reset();
        setOpen(false);
      }
    }
  }, [state, toast, firestore, user]);

  const onOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      // Reset form state and errors when dialog is closed
      startTransition(() => {
        // @ts-ignore
        dispatch(initialState);
      });
      formRef.current?.reset();
    }
    setOpen(isOpen);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-headline">Add a new link</DialogTitle>
          <DialogDescription>
            Enter a URL to automatically save, summarize, and tag it.
          </DialogDescription>
        </DialogHeader>
        <form ref={formRef} action={dispatch} className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="url" className="text-right">
              URL
            </Label>
            <Input
              id="url"
              name="url"
              placeholder="https://example.com"
              className="col-span-3"
              required
            />
          </div>
          <DialogFooter>
            <DialogClose asChild>
                <Button variant="ghost">Cancel</Button>
            </DialogClose>
            <SubmitButton />
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

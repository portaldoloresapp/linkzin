'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore, useUser } from '@/firebase';
import { updateLink } from '@/lib/database';
import type { Folder, Link as LinkType } from '@/lib/types';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

const formSchema = z.object({
  title: z.string().min(1, 'Title is required.'),
  url: z.string().url('Please enter a valid URL.'),
  folderId: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface EditLinkDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  link: LinkType;
  folders: Folder[];
}

export default function EditLinkDialog({ isOpen, onOpenChange, link, folders }: EditLinkDialogProps) {
  const { user } = useUser();
  const firestore = useFirestore();
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: link.title,
      url: link.url,
      folderId: link.folderId,
    },
  });

  const folderId = watch('folderId');

  useEffect(() => {
    if (isOpen) {
      reset({
        title: link.title,
        url: link.url,
        folderId: link.folderId,
      });
    }
  }, [isOpen, link, reset]);

  const handleOpenChange = (open: boolean) => {
    onOpenChange(open);
  };

  const onSubmit = (data: FormData) => {
    if (!user || !firestore) {
      toast({ variant: 'destructive', description: 'You must be logged in.' });
      return;
    }
    setLoading(true);
    try {
      updateLink(firestore, user.uid, link.id, {
        title: data.title,
        url: data.url,
        folderId: data.folderId || null,
      });
      toast({ description: 'Link updated successfully!' });
      handleOpenChange(false);
    } catch (error) {
      toast({ variant: 'destructive', description: 'Failed to update link.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>Edit Link</DialogTitle>
            <DialogDescription>Update your link details or move it to another folder.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title-edit">Title</Label>
              <Input id="title-edit" {...register('title')} />
              {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="url-edit">URL</Label>
              <Input id="url-edit" {...register('url')} />
              {errors.url && <p className="text-sm text-destructive">{errors.url.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="folderId-edit">Folder</Label>
              <Select onValueChange={(value) => setValue('folderId', value === 'unfiled' ? '' : value)} value={folderId || 'unfiled'}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a folder (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unfiled">Unfiled</SelectItem>
                  {folders.map((folder) => (
                    <SelectItem key={folder.id} value={folder.id}>
                      {folder.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="secondary" onClick={() => handleOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

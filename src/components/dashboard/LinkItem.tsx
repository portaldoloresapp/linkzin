'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Pencil, Trash2, Link as LinkIcon } from 'lucide-react';
import type { Folder, Link as LinkType } from '@/lib/types';
import { useFirestore, useUser } from '@/firebase';
import { deleteLink } from '@/lib/database';
import { useToast } from '@/hooks/use-toast';
import EditLinkDialog from './EditLinkDialog';

interface LinkItemProps {
  link: LinkType;
  allFolders: Folder[];
}

export default function LinkItem({ link, allFolders }: LinkItemProps) {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isEditDialogOpen, setEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const handleDelete = async () => {
    if (!user || !firestore) return;
    try {
      await deleteLink(firestore, user.uid, link.id);
      toast({ description: 'Link deleted.' });
    } catch (error) {
      toast({ variant: 'destructive', description: 'Failed to delete link.' });
    }
    setDeleteDialogOpen(false);
  };
  
  const getFaviconUrl = (url: string) => {
    try {
      const { hostname } = new URL(url);
      return `https://www.google.com/s2/favicons?domain=${hostname}&sz=32`;
    } catch (e) {
      return '';
    }
  };
  const favicon = getFaviconUrl(link.url);

  return (
    <>
      <Card className="bg-background/50 hover:bg-background/80 transition-colors">
        <CardContent className="p-3 flex items-center justify-between gap-4">
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 w-0 flex-1 truncate"
          >
            {favicon ? (
              <Image
                src={favicon}
                alt="favicon"
                width={20}
                height={20}
                className="rounded"
                unoptimized
              />
            ) : (
               <LinkIcon className="h-5 w-5 text-muted-foreground flex-shrink-0" />
            )}
            <div className="truncate">
              <p className="font-medium truncate text-foreground">{link.title}</p>
              <p className="text-xs text-muted-foreground truncate">{link.url}</p>
            </div>
          </a>
          <div className="flex items-center gap-1 flex-shrink-0">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditDialogOpen(true)}>
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-destructive"
              onClick={() => setDeleteDialogOpen(true)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
      
      <EditLinkDialog 
        isOpen={isEditDialogOpen} 
        onOpenChange={setEditDialogOpen} 
        link={link}
        folders={allFolders}
      />

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the link "{link.title}". This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

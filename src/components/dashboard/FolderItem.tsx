'use client';

import { useState } from 'react';
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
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
import { Folder, Trash2 } from 'lucide-react';
import type { Folder as FolderType, Link as LinkType } from '@/lib/types';
import { useFirestore, useUser } from '@/firebase';
import { deleteFolder } from '@/lib/database';
import { useToast } from '@/hooks/use-toast';
import LinkItem from './LinkItem';

interface FolderItemProps {
  folder: FolderType;
  links: LinkType[];
  allFolders: FolderType[];
  isUnfiled?: boolean;
}

export default function FolderItem({ folder, links, allFolders, isUnfiled = false }: FolderItemProps) {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const handleDelete = async () => {
    if (!user || !firestore || isUnfiled) return;
    try {
      await deleteFolder(firestore, user.uid, folder.id);
      toast({ description: 'Folder and its links have been deleted.' });
    } catch (error) {
      toast({ variant: 'destructive', description: 'Failed to delete folder.' });
    }
    setDeleteDialogOpen(false);
  };

  const folderColor = isUnfiled ? 'hsl(var(--muted-foreground))' : folder.color || 'hsl(var(--primary))';

  return (
    <div className="rounded-lg bg-card shadow-sm transition-all hover:shadow-md">
      <AccordionItem value={folder.id} className="border-b-0">
        <AccordionTrigger className="px-4 py-3 hover:no-underline">
          <div className="flex items-center gap-3">
            <Folder className="h-5 w-5" style={{ color: folderColor }} />
            <span className="font-semibold">{folder.name}</span>
            <span className="text-sm font-normal text-muted-foreground">({links.length})</span>
          </div>
        </AccordionTrigger>
        {!isUnfiled && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-12 top-1.5 h-8 w-8 text-muted-foreground hover:text-destructive"
            onClick={(e) => {
              e.stopPropagation();
              setDeleteDialogOpen(true);
            }}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
        <AccordionContent className="p-4 pt-0">
          {links.length > 0 ? (
            <div className="space-y-3">
              {links.map((link) => (
                <LinkItem key={link.id} link={link} allFolders={allFolders} />
              ))}
            </div>
          ) : (
            <p className="text-center text-sm text-muted-foreground py-4">This folder is empty.</p>
          )}
        </AccordionContent>
      </AccordionItem>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the "{folder.name}" folder and all links within it. This action cannot be undone.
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
    </div>
  );
}

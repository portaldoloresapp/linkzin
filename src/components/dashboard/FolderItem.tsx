'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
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
import { Folder, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import type { Folder as FolderType, Link as LinkType } from '@/lib/types';
import { useFirestore, useUser } from '@/firebase';
import { deleteFolder } from '@/lib/database';
import { useToast } from '@/hooks/use-toast';
import LinkItem from './LinkItem';
import { cn } from '@/lib/utils';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"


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
  const [isContentOpen, setIsContentOpen] = useState(false);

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

  const gradientStyle = folder.color ? {
    background: `linear-gradient(135deg, ${folder.color} 0%, hsl(var(--card)) 70%)`
  } : {};


  return (
    <>
      <Collapsible open={isContentOpen} onOpenChange={setIsContentOpen}>
        <Card 
            className={cn("transition-all hover:shadow-lg w-full flex flex-col h-48 justify-between", isUnfiled && "bg-card/50")}
            style={gradientStyle}
        >
          <CardHeader className="flex flex-row items-start justify-between p-4">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2 text-xl font-bold">
                 <Folder className="h-6 w-6" style={{ color: folder.color || 'hsl(var(--primary))' }} />
                <span>{folder.name}</span>
              </CardTitle>
            </div>
            {!isUnfiled && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-white/70 hover:text-white hover:bg-white/10"
                onClick={(e) => {
                  e.stopPropagation();
                  setDeleteDialogOpen(true);
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </CardHeader>
          <CardFooter className="p-4 flex justify-between items-center">
            <span className="text-sm text-white/80">{links.length} {links.length === 1 ? 'link' : 'links'}</span>
            <CollapsibleTrigger asChild>
                <Button variant="secondary" size="sm" className='bg-white/10 hover:bg-white/20 text-white'>
                   {isContentOpen ? 'Collapse' : 'View Links'}
                   {isContentOpen ? <ChevronUp className="ml-2 h-4 w-4" /> : <ChevronDown className="ml-2 h-4 w-4" />}
                </Button>
            </CollapsibleTrigger>
          </CardFooter>
        </Card>

        <CollapsibleContent className="mt-2">
            <Card className="bg-card/80">
                <CardContent className="p-4 space-y-3">
                {links.length > 0 ? (
                    links.map((link) => (
                    <LinkItem key={link.id} link={link} allFolders={allFolders} />
                    ))
                ) : (
                    <p className="text-center text-sm text-muted-foreground py-4">This folder is empty.</p>
                )}
                </CardContent>
            </Card>
        </CollapsibleContent>
      </Collapsible>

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
    </>
  );
}

'use client';

import { Button } from '@/components/ui/button';
import { useAuth } from '@/firebase';
import { FolderPlus, Link as LinkIcon, LogOut, Plus, Trash2 } from 'lucide-react';
import NextLink from 'next/link';

interface DashboardHeaderProps {
  onAddLink: () => void;
  onAddFolder: () => void;
}

export default function DashboardHeader({ onAddLink, onAddFolder }: DashboardHeaderProps) {
  const auth = useAuth();
  return (
    <header className="mb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <LinkIcon className="h-8 w-8 text-primary" />
        <h1 className="text-3xl font-bold text-foreground font-headline">Linkzin</h1>
      </div>
      <div className="flex items-center gap-2 p-1 rounded-full bg-card border">
        <Button onClick={onAddLink} variant="ghost" size="icon" className="rounded-full">
          <Plus className="h-5 w-5" />
          <span className="sr-only">Add Link</span>
        </Button>
        <Button onClick={onAddFolder} variant="ghost" size="icon" className="rounded-full">
          <FolderPlus className="h-5 w-5" />
          <span className="sr-only">Add Folder</span>
        </Button>
        <div className="h-6 border-l border-border mx-1"></div>
        <Button asChild variant="ghost" size="icon" className="rounded-full">
          <NextLink href="/trash">
            <Trash2 className="h-5 w-5" />
            <span className="sr-only">Trash</span>
          </NextLink>
        </Button>
        <Button variant="ghost" size="icon" onClick={() => auth.signOut()} className="rounded-full">
          <LogOut className="h-5 w-5" />
          <span className="sr-only">Logout</span>
        </Button>
      </div>
    </header>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { auth, db } from '@/lib/firebase';
import { ref, onValue } from 'firebase/database';
import type { Folder, Link as LinkType } from '@/lib/types';
import { Accordion } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Link, LogOut, Plus, Folder as FolderIcon, Loader2 } from 'lucide-react';
import AddFolderDialog from './AddFolderDialog';
import AddLinkDialog from './AddLinkDialog';
import FolderItem from './FolderItem';

export default function Dashboard() {
  const { user } = useAuth();
  const [folders, setFolders] = useState<Folder[]>([]);
  const [links, setLinks] = useState<LinkType[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddFolderOpen, setAddFolderOpen] = useState(false);
  const [isAddLinkOpen, setAddLinkOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    setLoading(true);

    const foldersRef = ref(db, `users/${user.uid}/folders`);
    const linksRef = ref(db, `users/${user.uid}/links`);

    const unsubscribeFolders = onValue(foldersRef, (snapshot) => {
      const data = snapshot.val();
      const loadedFolders: Folder[] = data
        ? Object.keys(data).map((key) => ({ id: key, ...data[key] }))
        : [];
      setFolders(loadedFolders);
      setLoading(false);
    });

    const unsubscribeLinks = onValue(linksRef, (snapshot) => {
      const data = snapshot.val();
      const loadedLinks: LinkType[] = data
        ? Object.keys(data).map((key) => ({ id: key, ...data[key] }))
        : [];
      setLinks(loadedLinks);
    });

    return () => {
      unsubscribeFolders();
      unsubscribeLinks();
    };
  }, [user]);

  const linksByFolder = (folderId: string) => {
    return links.filter((link) => link.folderId === folderId);
  };
  
  const unfiledLinks = links.filter(link => !link.folderId || !folders.some(f => f.id === link.folderId));

  return (
    <div className="container mx-auto max-w-4xl p-4 sm:p-6 lg:p-8">
      <header className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold text-foreground font-headline">Linkzin</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => auth.signOut()}>
            <LogOut className="h-5 w-5" />
            <span className="sr-only">Logout</span>
          </Button>
        </div>
      </header>

      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        <Button onClick={() => setAddLinkOpen(true)} className="w-full sm:w-auto">
          <Plus className="mr-2 h-4 w-4" /> Add Link
        </Button>
        <Button onClick={() => setAddFolderOpen(true)} variant="secondary" className="w-full sm:w-auto">
          <FolderIcon className="mr-2 h-4 w-4" /> Add Folder
        </Button>
      </div>
      
      <AddFolderDialog isOpen={isAddFolderOpen} onOpenChange={setAddFolderOpen} />
      <AddLinkDialog isOpen={isAddLinkOpen} onOpenChange={setAddLinkOpen} folders={folders} />

      {loading ? (
        <div className="flex justify-center items-center h-64">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      ) : (
        <main>
          {folders.length === 0 && links.length === 0 ? (
             <div className="text-center py-16 px-4 rounded-lg bg-card border border-dashed">
                <h2 className="text-xl font-semibold mb-2">Welcome to Linkzin!</h2>
                <p className="text-muted-foreground">Get started by adding your first folder or link.</p>
            </div>
          ) : (
            <Accordion type="multiple" className="w-full space-y-4">
              {folders.map((folder) => (
                <FolderItem key={folder.id} folder={folder} links={linksByFolder(folder.id)} allFolders={folders} />
              ))}
              {unfiledLinks.length > 0 && (
                <FolderItem folder={{id: 'unfiled', name: 'Unfiled Links'}} links={unfiledLinks} allFolders={folders} isUnfiled/>
              )}
            </Accordion>
          )}
        </main>
      )}
    </div>
  );
}

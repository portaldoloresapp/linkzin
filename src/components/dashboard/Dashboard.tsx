'use client';

import { useState } from 'react';
import { useAuth, useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { Folder, Link as LinkType } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Link, LogOut, Plus, Folder as FolderIcon, Loader2 } from 'lucide-react';
import AddFolderDialog from './AddFolderDialog';
import AddLinkDialog from './AddLinkDialog';
import FolderItem from './FolderItem';

export default function Dashboard() {
  const auth = useAuth();
  const { user } = useUser();
  const firestore = useFirestore();

  const [isAddFolderOpen, setAddFolderOpen] = useState(false);
  const [isAddLinkOpen, setAddLinkOpen] = useState(false);

  const foldersQuery = useMemoFirebase(() => 
    user ? collection(firestore, `users/${user.uid}/folders`) : null
  , [firestore, user]);
  const { data: folders, isLoading: loadingFolders } = useCollection<Folder>(foldersQuery);
  
  const linksQuery = useMemoFirebase(() =>
    user ? collection(firestore, `users/${user.uid}/links`) : null
  , [firestore, user]);
  const { data: links, isLoading: loadingLinks } = useCollection<LinkType>(linksQuery);

  const linksByFolder = (folderId: string) => {
    return links?.filter((link) => link.folderId === folderId) || [];
  };

  const unfiledLinks = links?.filter(link => !link.folderId || !folders?.some(f => f.id === link.folderId)) || [];
  
  const loading = loadingFolders || loadingLinks;

  return (
    <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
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
      <AddLinkDialog isOpen={isAddLinkOpen} onOpenChange={setAddLinkOpen} folders={folders || []} />

      {loading ? (
        <div className="flex justify-center items-center h-64">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      ) : (
        <main>
          {(folders?.length === 0 && links?.length === 0) ? (
             <div className="text-center py-16 px-4 rounded-lg bg-card border border-dashed">
                <h2 className="text-xl font-semibold mb-2">Welcome to Linkzin!</h2>
                <p className="text-muted-foreground">Get started by adding your first folder or link.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {folders?.map((folder) => (
                <FolderItem key={folder.id} folder={folder} links={linksByFolder(folder.id)} allFolders={folders || []} />
              ))}
              {unfiledLinks.length > 0 && (
                 <div className="md:col-span-2 lg:col-span-3">
                    <FolderItem folder={{id: 'unfiled', name: 'Unfiled Links'}} links={unfiledLinks} allFolders={folders || []} isUnfiled/>
                 </div>
              )}
            </div>
          )}
        </main>
      )}
    </div>
  );
}

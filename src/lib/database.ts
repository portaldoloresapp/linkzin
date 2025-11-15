import { collection, doc, writeBatch, getDocs, query, where, Firestore } from 'firebase/firestore';
import { addDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import type { Link } from './types';


// Folders
export const createFolder = (firestore: Firestore, userId: string, name: string, color?: string) => {
  const foldersRef = collection(firestore, `users/${userId}/folders`);
  return addDocumentNonBlocking(foldersRef, { name, userId, color });
};

export const deleteFolder = async (firestore: Firestore, userId: string, folderId: string) => {
    const batch = writeBatch(firestore);
    
    const folderRef = doc(firestore, `users/${userId}/folders/${folderId}`);
    batch.delete(folderRef);

    const linksQuery = query(collection(firestore, `users/${userId}/links`), where('folderId', '==', folderId));
    const linksSnapshot = await getDocs(linksQuery);
    linksSnapshot.forEach(linkDoc => {
        batch.delete(linkDoc.ref);
    });

    return batch.commit();
};

// Links
export const createLink = (firestore: Firestore, userId: string, title: string, url: string, folderId: string | null) => {
  const linksRef = collection(firestore, `users/${userId}/links`);
  return addDocumentNonBlocking(linksRef, { title, url, folderId, userId });
};

export const updateLink = (firestore: Firestore, userId: string, linkId: string, data: Partial<Link>) => {
  const linkRef = doc(firestore, `users/${userId}/links/${linkId}`);
  return updateDocumentNonBlocking(linkRef, data);
};

export const deleteLink = (firestore: Firestore, userId: string, linkId: string) => {
  const linkRef = doc(firestore, `users/${userId}/links/${linkId}`);
  return deleteDocumentNonBlocking(linkRef);
};

import { db } from './firebase';
import { ref, push, set, remove, get, child, update } from 'firebase/database';

// Folders
export const createFolder = (userId: string, name: string, color?: string) => {
  const foldersRef = ref(db, `users/${userId}/folders`);
  const newFolderRef = push(foldersRef);
  return set(newFolderRef, { name, color });
};

export const deleteFolder = async (userId: string, folderId: string) => {
  // First, get all links and find those in the folder to be deleted
  const linksRef = ref(db, `users/${userId}/links`);
  const linksSnapshot = await get(linksRef);
  const updates: { [key: string]: null } = {};
  
  if (linksSnapshot.exists()) {
    linksSnapshot.forEach(linkSnapshot => {
      if (linkSnapshot.val().folderId === folderId) {
        updates[`users/${userId}/links/${linkSnapshot.key}`] = null;
      }
    });
  }
  
  // Add the folder deletion to the updates
  updates[`users/${userId}/folders/${folderId}`] = null;

  // Perform a multi-path update to delete folder and links atomically
  return update(ref(db), updates);
};

// Links
export const createLink = (userId: string, title: string, url: string, folderId: string) => {
  const linksRef = ref(db, `users/${userId}/links`);
  const newLinkRef = push(linksRef);
  return set(newLinkRef, { title, url, folderId });
};

export const updateLink = (userId: string, linkId: string, title: string, url: string, folderId: string) => {
  const linkRef = ref(db, `users/${userId}/links/${linkId}`);
  return set(linkRef, { title, url, folderId });
};

export const deleteLink = (userId: string, linkId: string) => {
  const linkRef = ref(db, `users/${userId}/links/${linkId}`);
  return remove(linkRef);
};

export interface Folder {
  id: string;
  name: string;
  color?: string;
  userId: string;
}

export interface Link {
  id: string;
  title: string;
  url: string;
  folderId: string | null;
  userId: string;
}

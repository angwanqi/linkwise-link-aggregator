import type { Timestamp } from 'firebase/firestore';

export type User = {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
};

export type Link = {
  id?: string;
  userId: string;
  url: string;
  title: string;
  summary: string;
  tags: string[];
  imageUrl: string;
  createdAt: Timestamp;
};

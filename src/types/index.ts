export interface IFolder {
  _id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface IWord {
  _id: string;
  word: string;
  partOfSpeech: string;
  meaning: string;
  image?: string;
  examples: string[];
  folderId: string;
  isIncorrect: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ReviewMode = 'all' | 'incorrect';

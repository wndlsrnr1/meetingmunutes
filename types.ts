import JSZip from 'jszip';

export enum FileType {
  IMAGE = 'IMAGE',
  CODE = 'CODE',
  TEXT = 'TEXT',
  UNKNOWN = 'UNKNOWN',
  FOLDER = 'FOLDER'
}

export interface FileNode {
  name: string;
  path: string;
  type: FileType;
  children?: FileNode[];
  zipObject?: JSZip.JSZipObject;
}

export interface FileContent {
  text?: string;
  imageUrl?: string;
  type: FileType;
  path: string;
}

export interface AnalysisResult {
  isLoading: boolean;
  content: string | null;
  error: string | null;
}

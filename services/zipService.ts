import JSZip from 'jszip';
import { FileNode, FileType } from '../types';

export const getFileType = (filename: string, isDir: boolean): FileType => {
  if (isDir) return FileType.FOLDER;
  
  const ext = filename.split('.').pop()?.toLowerCase();
  
  const imageExts = ['png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp', 'svg'];
  const codeExts = ['js', 'jsx', 'ts', 'tsx', 'html', 'css', 'json', 'py', 'go', 'rs', 'java', 'c', 'cpp', 'md', 'xml', 'yml', 'yaml', 'sql'];
  const textExts = ['txt', 'log', 'csv'];

  if (ext && imageExts.includes(ext)) return FileType.IMAGE;
  if (ext && codeExts.includes(ext)) return FileType.CODE;
  if (ext && textExts.includes(ext)) return FileType.TEXT;
  
  return FileType.UNKNOWN;
};

export const parseZipFile = async (file: File): Promise<{ root: FileNode[], zip: JSZip }> => {
  const zip = new JSZip();
  const loadedZip = await zip.loadAsync(file);
  
  const nodes: FileNode[] = [];
  const map: Record<string, FileNode> = {};

  // First pass: create all nodes
  loadedZip.forEach((relativePath, zipEntry) => {
    const parts = relativePath.split('/').filter(p => p.length > 0);
    const fileName = parts[parts.length - 1];
    const isDir = zipEntry.dir;
    
    // Skip __MACOSX garbage
    if (relativePath.startsWith('__MACOSX')) return;
    if (fileName.startsWith('._')) return;

    const node: FileNode = {
      name: fileName,
      path: relativePath,
      type: getFileType(fileName, isDir),
      children: isDir ? [] : undefined,
      zipObject: zipEntry
    };
    
    map[relativePath] = node;
  });

  // Second pass: build tree
  Object.keys(map).forEach(path => {
    const node = map[path];
    // Remove trailing slash for path manipulation if it exists (directories)
    const cleanPath = path.endsWith('/') ? path.slice(0, -1) : path;
    const parts = cleanPath.split('/');
    
    if (parts.length === 1) {
      // Root level
      nodes.push(node);
    } else {
      // Find parent
      // Logic: Parent path is everything up to the last segment + '/'
      const parentPathParts = parts.slice(0, -1);
      const parentPathCandidate1 = parentPathParts.join('/') + '/'; 
      const parentPathCandidate2 = parentPathParts.join('/'); // Sometimes zip entries don't have trailing slash for folders

      const parent = map[parentPathCandidate1] || map[parentPathCandidate2];
      
      if (parent && parent.children) {
        parent.children.push(node);
      } else {
        // Fallback: If parent directory entry doesn't exist in zip explicitly (common in some zip creators), add to root or handle implicitly.
        // For simplicity, if orphan, push to root (though this flattens the view slightly for malformed zips)
        nodes.push(node); 
      }
    }
  });

  // Sort nodes: Folders first, then files, alphabetical
  const sortNodes = (nodeList: FileNode[]) => {
    nodeList.sort((a, b) => {
      if (a.type === FileType.FOLDER && b.type !== FileType.FOLDER) return -1;
      if (a.type !== FileType.FOLDER && b.type === FileType.FOLDER) return 1;
      return a.name.localeCompare(b.name);
    });
    nodeList.forEach(n => {
      if (n.children) sortNodes(n.children);
    });
  };

  sortNodes(nodes);

  return { root: nodes, zip: loadedZip };
};

export const readFileContent = async (zipEntry: JSZip.JSZipObject, type: FileType): Promise<string | Blob> => {
  if (type === FileType.IMAGE) {
    return await zipEntry.async('blob');
  } else {
    return await zipEntry.async('string');
  }
};

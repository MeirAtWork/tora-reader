"use client";

import { useState } from 'react';
import { useEditor } from '../EditorContext';

export interface FileItem {
  name: string;
  path: string;
}

export interface FolderItem {
  name: string;
  files: FileItem[];
}

interface SidebarClientProps {
  library: FolderItem[];
}

export default function SidebarClient({ library }: SidebarClientProps) {
  const { loadFile } = useEditor();
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());

  const toggleFolder = (folderName: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderName)) {
      newExpanded.delete(folderName);
    } else {
      newExpanded.add(folderName);
    }
    setExpandedFolders(newExpanded);
  };

  return (
    <div className="flex-grow overflow-y-auto p-2">
      {library.map((folder) => (
        <div key={folder.name} className="mb-2">
          <button 
            onClick={() => toggleFolder(folder.name)}
            className="flex items-center w-full text-right px-2 py-1 hover:bg-gray-100 rounded text-sm font-medium text-gray-700"
          >
            <span className="ml-2 transform transition-transform duration-200 inline-block" style={{ transform: expandedFolders.has(folder.name) ? 'rotate(90deg)' : 'rotate(0deg)' }}>
              &#9664;
            </span>
            {folder.name}
          </button>
          {expandedFolders.has(folder.name) && (
            <div className="mr-4 mt-1 space-y-1 border-r-2 border-gray-100 pr-2">
              {folder.files.map((file) => (
                <button
                  key={file.path}
                  onClick={() => loadFile(file.path)}
                  className="block w-full text-right px-2 py-1 text-sm text-gray-600 hover:text-accent-blue hover:bg-blue-50 rounded truncate"
                  title={file.name}
                >
                  {file.name}
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

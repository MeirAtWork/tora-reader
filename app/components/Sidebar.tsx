import fs from 'fs';
import path from 'path';
import SidebarClient, { FolderItem } from './SidebarClient';

function getLibrary(): FolderItem[] {
  const textsDir = path.join(process.cwd(), 'public', 'texts');

  try {
    if (!fs.existsSync(textsDir)) {
      return [];
    }

    const items = fs.readdirSync(textsDir, { withFileTypes: true });
    const structure = items
      .filter((item) => item.isDirectory())
      .map((dir) => {
        const dirPath = path.join(textsDir, dir.name);
        const files = fs.readdirSync(dirPath)
          .filter((file) => !file.startsWith('.')) // Ignore hidden files
          .map((file) => ({
            name: file,
            path: `texts/${dir.name}/${file}`,
          }));

        return {
          name: dir.name,
          files: files,
        };
      });

    return structure;
  } catch (error) {
    console.error('Error reading directory:', error);
    return [];
  }
}

export default function Sidebar() {
  const library = getLibrary();
  return <SidebarClient library={library} />;
}

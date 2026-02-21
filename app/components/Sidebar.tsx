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
      .sort((a, b) => {
        const numA = parseInt(a.name.match(/^\d+/)?.[0] || "0", 10);
        const numB = parseInt(b.name.match(/^\d+/)?.[0] || "0", 10);
        return numA - numB;
      })
      .map((dir) => {
        const dirPath = path.join(textsDir, dir.name);
        const files = fs.readdirSync(dirPath)
          .filter((file) => !file.startsWith('.')) // Ignore hidden files
          .sort((a, b) => {
            const numA = parseInt(a.match(/^\d+/)?.[0] || "0", 10);
            const numB = parseInt(b.match(/^\d+/)?.[0] || "0", 10);
            return numA - numB;
          })
          .map((file) => ({
            name: file.replace(/\.[^/.]+$/, "").replace(/^\d+[-_.\s]*/, ""), // Remove extension and leading numbers
            path: `texts/${dir.name}/${file}`,
          }));

        return {
          name: dir.name.replace(/^\d+[-_.\s]*/, ""), // Remove leading numbers and separators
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

import TextReader from './TextReader';
import Sidebar from './components/Sidebar';
import { EditorProvider } from './EditorContext';

export default function Home() {
  return (
    <EditorProvider>
      <TextReader sidebar={<Sidebar />} />
    </EditorProvider>
  );
}

import TextReader from './TextReader';
import Sidebar from './components/Sidebar';

export default function Home() {
  return (
    <TextReader sidebar={<Sidebar />} />
  );
}

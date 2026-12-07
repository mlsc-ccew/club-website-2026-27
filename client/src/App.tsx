import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { About } from './pages/About';
import { Achievements } from './pages/Achievements';
import { Contact } from './pages/Contact';
import { DesktopHome } from './pages/DesktopHome';
import { Events } from './pages/Events';
import { Home } from './pages/Home';
import { NotFound } from './pages/NotFound';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DesktopHome />} />
        <Route path="/home" element={<Home />} />
        <Route path="/events" element={<Events />} />
        <Route path="/achievements" element={<Achievements />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

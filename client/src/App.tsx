import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { DESKTOP_WINDOWS } from './config/windows.config';
import { NotFound } from './pages/NotFound';
import { SectionPage } from './pages/SectionPage';

const homeConfig = DESKTOP_WINDOWS.find((item) => item.id === 'home')!;
const subWindowRoutes = DESKTOP_WINDOWS.filter((item) => item.route !== '/');

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<SectionPage config={homeConfig} isHomeRoute />} />
        {subWindowRoutes.map((config) => (
          <Route key={config.id} path={config.route} element={<SectionPage config={config} />} />
        ))}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

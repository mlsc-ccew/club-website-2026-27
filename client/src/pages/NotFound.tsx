import { useNavigate } from 'react-router-dom';
import { Desktop } from '../components/Desktop';
import { WindowFrame } from '../components/WindowFrame';

export function NotFound() {
  const navigate = useNavigate();

  return (
    <Desktop>
      <WindowFrame title="404 - Page Not Found" onClose={() => navigate('/')}>
        <h1 className="xp-window__heading">404 - Not Found</h1>
        <p className="xp-window__text">
          The requested desktop window could not be found. Close this dialog to return to the
          desktop.
        </p>
      </WindowFrame>
    </Desktop>
  );
}

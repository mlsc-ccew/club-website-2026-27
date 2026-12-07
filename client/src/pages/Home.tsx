import { useEffect, useState } from 'react';
import { getHealth } from '../services/api';

type BackendStatus = 'checking' | 'connected' | 'unreachable';

export function Home() {
  const [status, setStatus] = useState<BackendStatus>('checking');

  useEffect(() => {
    let cancelled = false;

    getHealth()
      .then((res) => {
        if (!cancelled) {
          setStatus(res.status === 'ok' ? 'connected' : 'unreachable');
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStatus('unreachable');
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <div>Home</div>
      <div>
        {status === 'checking'
          ? 'Backend: checking...'
          : status === 'connected'
            ? 'Backend: connected'
            : 'Backend: not reachable'}
      </div>
    </div>
  );
}

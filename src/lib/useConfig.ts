import { useEffect, useState } from 'react';
import { getConfig } from '@/lib/api';
import { type TournamentConfig } from '@/lib/models';
import { useToast } from '@/components/Toast';

let cachedConfig: TournamentConfig | null = null;

export function useConfig() {
  const [config, setConfig] = useState<TournamentConfig | null>(cachedConfig);
  const [loading, setLoading] = useState(!cachedConfig);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  useEffect(() => {
    if (cachedConfig) return;
    let alive = true;
    (async () => {
      try {
        const data = await getConfig();
        if (!alive) return;
        if (data) {
          cachedConfig = data;
          setConfig(cachedConfig);
        }
      } catch {
        if (!alive) return;
        setError('Không thể tải cấu hình giải đấu');
        toast('error', 'Không thể tải cấu hình giải đấu');
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [toast]);

  return { config, loading, error, refresh: () => { cachedConfig = null; } };
}

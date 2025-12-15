import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { supabase } from '@/lib/customSupabaseClient';

const PageTracker = () => {
  const location = useLocation();

  useEffect(() => {
    const trackVisit = async () => {
      try {
        // We don't await this because we don't want to block navigation
        supabase.from('visits').insert({
          path: location.pathname,
          referrer: document.referrer || 'Direct',
          created_at: new Date().toISOString(),
        }).then(({ error }) => {
          if (error) console.error('Error tracking visit:', error);
        });
      } catch (e) {
        console.error('Tracking error:', e);
      }
    };

    trackVisit();
  }, [location]);

  return null;
};

export default PageTracker;
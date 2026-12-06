'use client';

import { useEffect } from 'react';
import { PushNotifications } from '@capacitor/push-notifications';

export default function OwnerPush() {
  useEffect(() => {
    // Runs only inside the Android app; normal browsers skip it
    if (!window.Capacitor?.isNativePlatform?.()) return;

    let listener;

    async function setup() {
      try {
        const perm = await PushNotifications.requestPermissions();
        if (perm.receive !== 'granted') return;

        await PushNotifications.register();

        listener = await PushNotifications.addListener('registration', async ({ value }) => {
          try {
            const res = await fetch('/api/admin/push-tokens', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              credentials: 'include',
              body: JSON.stringify({ token: value, platform: 'android' }),
            });
            if (!res.ok) {
              console.error('Token save failed:', res.status, await res.text());
            }
          } catch (err) {
            console.error('Token save error:', err);
          }
        });
      } catch (err) {
        console.error('Push setup failed:', err);
      }
    }

    setup();

    return () => {
      if (listener) listener.remove();
    };
  }, []);

  return null; // shows nothing on the page
}
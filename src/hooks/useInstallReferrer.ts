import { useEffect, useState } from 'react';
import { DeviceEventEmitter } from 'react-native';

function useInstallReferrer() {
  const [referrerUrl, setReferrerUrl] = useState<string | null>(null);

  useEffect(() => {
    const listener = DeviceEventEmitter.addListener('InstallReferrerReceived', (event) => {
      if (event?.referrerUrl) {
        setReferrerUrl(event.referrerUrl);
        console.log('Referrer URL:', event.referrerUrl);
      }

      if (event?.referrerClickTime) {
        console.log('Referrer Click Time:', event.referrerClickTime);
      }
      if (event?.installTime) {
        console.log('App Install Time:', event.installTime);
      }
      if (event?.instantExperience !== undefined) {
        console.log('Google Play Instant Experience:', event.instantExperience);
      }
    });

    return () => {
      listener.remove();
    };
  }, []);

  return { referrerUrl };
}

export default useInstallReferrer;

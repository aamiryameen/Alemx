import { useEffect, useState } from 'react';
import { AppState } from 'react-native';


export function useAppState() {
  const [isActive, setIsActive] = useState<boolean | null>(null);

  useEffect(() => {
    AppState.addEventListener('change', nextAppState => {
      if (nextAppState === 'active') {
        setIsActive(true);
      } else {
        setIsActive(false);
      }
    });
  }, []);

  return isActive;
}

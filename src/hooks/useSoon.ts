import { useEffect, useState } from 'react';

type SoonHook = [boolean, () => void];

function useSoon(): SoonHook {
  const [showSoonMessage, setShowSoonMessage] = useState(false);

  function showAlert() {
    setShowSoonMessage(true);
  }

  useEffect(() => {
    if (!showSoonMessage) return;

    const timeout = setTimeout(() => {
      setShowSoonMessage(false);
    }, 2000);

    return () => clearTimeout(timeout);
  }, [showSoonMessage]);

  return [showSoonMessage, showAlert];
}

export default useSoon;

import { useEffect, useState } from 'react';

type SoonHook = [boolean, React.Dispatch<React.SetStateAction<boolean>>];

function useSoon(): SoonHook {
  const [showSoonMessage, setShowSoonMessage] = useState(false);

  useEffect(() => {
    if (!showSoonMessage) return;

    const timeout = setTimeout(() => {
      setShowSoonMessage(false);
    }, 2000);

    return () => clearTimeout(timeout);
  }, [showSoonMessage]);

  return [showSoonMessage, setShowSoonMessage];
}

export default useSoon;

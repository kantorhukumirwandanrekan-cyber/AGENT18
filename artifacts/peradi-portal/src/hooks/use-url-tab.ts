import { useState, useEffect } from 'react';

export function useUrlTab(defaultTab: string = '/') {
  const [currentTab, setCurrentTab] = useState(() => {
    const path = window.location.pathname;
    return path && path !== '/' && path !== '' ? path : defaultTab;
  });

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      setCurrentTab(path && path !== '/' && path !== '' ? path : defaultTab);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [defaultTab]);

  const setTab = (tab: string) => {
    setCurrentTab(tab);
    window.history.pushState(null, '', tab);
  };

  return { currentTab, setTab };
}

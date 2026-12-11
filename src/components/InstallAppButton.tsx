import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { isIOSDevice, shouldShowInstall } from '@/lib/app-install';

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function useInstallApp() {
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [ios, setIOS] = useState(false);
  const [android, setAndroid] = useState(false);
  const [tip, setTip] = useState('');

  useEffect(() => {
    const media = window.matchMedia('(display-mode: standalone)');
    const updateInstalled = () => setInstalled(media.matches || (navigator as Navigator & { standalone?: boolean }).standalone === true);
    updateInstalled();
    setIOS(isIOSDevice(navigator.userAgent, navigator.platform, navigator.maxTouchPoints));
    setAndroid(/Android/i.test(navigator.userAgent));
    const beforeInstall = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallPromptEvent);
    };
    const appInstalled = () => { setInstalled(true); setPrompt(null); setTip(''); };
    window.addEventListener('beforeinstallprompt', beforeInstall);
    window.addEventListener('appinstalled', appInstalled);
    media.addEventListener('change', updateInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', beforeInstall);
      window.removeEventListener('appinstalled', appInstalled);
      media.removeEventListener('change', updateInstalled);
    };
  }, []);

  async function install() {
    if (ios) { setTip('Tap Share, then Add to Home Screen'); return; }
    if (!prompt) { setTip('Open the Chrome menu, then tap Add to Home screen or Install app.'); return; }
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice.outcome === 'accepted') setInstalled(true);
    } catch {
      setTip('Open the Chrome menu, then tap Add to Home screen or Install app.');
    } finally { setPrompt(null); }
  }

  return { install, tip, visible: shouldShowInstall(installed, ios, android, prompt !== null) };
}

export function InstallAppButton() {
  const app = useInstallApp();
  if (!app.visible) return null;

  return (
    <div className="mt-3">
      <Button variant="link" size="sm" className="h-auto p-0 text-sm font-medium text-primary" onClick={() => void app.install()}>
        <Download aria-hidden="true" />Install our App
      </Button>
      {app.tip && <p role="status" className="mt-2 text-sm text-muted-foreground">{app.tip}</p>}
    </div>
  );
}

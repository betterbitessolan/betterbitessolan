import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useInstallApp } from '@/components/InstallAppButton';
import logo from '@/assets/logo.jpg.asset.json';

export function GetAppBanner() {
  const app = useInstallApp();
  if (!app.visible) return null;

  return <section className="bb-app-banner" aria-labelledby="get-app-heading">
    <div className="bb-app-banner-inner">
      <img className="bb-app-banner-logo" src={logo.url} width={56} height={56} alt="Better Bites" />
      <div>
        <h2 id="get-app-heading">Install our App</h2>
        <p className="bb-app-banner-offer">Faster ordering and private order tracking on your phone</p>
      </div>
      <div className="bb-app-banner-actions">
        <Button className="bb-app-banner-download" onClick={() => void app.install()}>
          <Download aria-hidden="true" />Install our App
        </Button>
        <span className="bb-app-banner-platform">Android and iPhone · No app store needed</span>
        {app.tip && <p role="status" className="bb-app-banner-platform">{app.tip}</p>}
      </div>
    </div>
  </section>;
}

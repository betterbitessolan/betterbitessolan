import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import logo from '@/assets/logo.jpg.asset.json';
import androidApp from '@/assets/better-bites-android.apk.asset.json';

export function GetAppBanner() {
  return <section className="bb-app-banner" aria-labelledby="get-app-heading">
    <div className="bb-app-banner-inner">
      <img className="bb-app-banner-logo" src={logo.url} width={56} height={56} alt="Better Bites" />
      <div>
        <h2 id="get-app-heading">Get the app</h2>
        <p className="bb-app-banner-offer">₹50 off your first app order</p>
      </div>
      <div className="bb-app-banner-actions">
        <Button asChild className="bb-app-banner-download">
          <a href={androidApp.url} download="Better-Bites.apk"><Download aria-hidden="true" />Download APK</a>
        </Button>
        <span className="bb-app-banner-platform">Android · {Math.ceil(androidApp.size / (1024 * 1024))} MB</span>
      </div>
    </div>
  </section>;
}
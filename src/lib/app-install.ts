export function isIOSDevice(userAgent: string, platform: string, touchPoints: number) {
  return /iPad|iPhone|iPod/i.test(userAgent) || (platform === 'MacIntel' && touchPoints > 1);
}

export function shouldShowInstall(installed: boolean, ios: boolean, android: boolean, hasPrompt: boolean) {
  return !installed && (ios || android || hasPrompt);
}
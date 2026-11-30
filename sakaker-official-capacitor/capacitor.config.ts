import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'co.sakaker.official',
  appName: 'Sakaker Official',
  webDir: 'public',
  server: {
    url: 'https://sakaker.co/',
    cleartext: false,
    allowNavigation: [
      'sakaker.co',
      '*.sakaker.co',
      'www.sakaker.co'
    ]
  },
  ios: {
    contentInset: 'automatic',
    preferredContentMode: 'mobile',
    backgroundColor: '#041216'
  },
  plugins: {
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#041216'
    },
    SplashScreen: {
      launchShowDuration: 1800,
      backgroundColor: '#041216',
      showSpinner: false
    }
  }
};

export default config;

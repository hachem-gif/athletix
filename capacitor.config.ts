const config = {
  appId: 'app.athletix.fitness',
  appName: 'ATHLETIX',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    cleartext: false,
  },
  android: {
    allowMixedContent: false,
    backgroundColor: '#07080A',
    minWebViewVersion: 60,
  },
  plugins: {
    Geolocation: {
      permissions: ['ACCESS_FINE_LOCATION', 'ACCESS_COARSE_LOCATION'],
    },
    SplashScreen: {
      launchShowDuration: 1500,
      backgroundColor: '#07080A',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#07080A',
    },
  },
};

export default config;

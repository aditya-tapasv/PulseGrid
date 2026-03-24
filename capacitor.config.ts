import type { CapacitorConfig } from '@capacitor/cli'

const serverUrl = process.env.CAP_SERVER_URL ?? 'http://10.0.2.2:3000'

const config: CapacitorConfig = {
  appId: 'com.pulsegrid.app',
  appName: 'PulseGrid',
  webDir: 'capacitor-shell',
  server: {
    url: serverUrl,
    cleartext: serverUrl.startsWith('http://'),
  },
}

export default config

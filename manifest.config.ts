import { defineManifest } from '@crxjs/vite-plugin'
import packageJson from './package.json'

export default defineManifest({
  manifest_version: 3,
  name: 'Slop Blocker',
  version: packageJson.version,
  description: 'Hide distracting Shorts, Reels, and Explore surfaces on desktop web.',
  permissions: ['storage', 'alarms'],
  host_permissions: ['https://www.youtube.com/*', 'https://www.instagram.com/*'],
  action: {
    default_title: 'Slop Blocker',
    default_popup: 'src/popup/index.html'
  },
  options_page: 'src/options/index.html',
  background: {
    service_worker: 'src/background/index.ts',
    type: 'module'
  },
  content_scripts: [
    {
      matches: ['https://www.youtube.com/*'],
      js: ['src/content/youtube.ts'],
      run_at: 'document_start'
    },
    {
      matches: ['https://www.instagram.com/*'],
      js: ['src/content/instagram.ts'],
      run_at: 'document_start'
    }
  ],
  web_accessible_resources: [
    {
      resources: ['src/options/index.html'],
      matches: ['https://www.youtube.com/*', 'https://www.instagram.com/*']
    }
  ]
})

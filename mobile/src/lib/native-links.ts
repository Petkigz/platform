import { Linking } from 'react-native';

import { publicSiteUrl } from './site-links';

export type WebsiteOpenResult = 'opened' | 'not_configured' | 'failed';

export async function openWebsitePath(path: string): Promise<WebsiteOpenResult> {
  const url = publicSiteUrl(path);
  if (!url) return 'not_configured';
  try {
    await Linking.openURL(url);
    return 'opened';
  } catch {
    return 'failed';
  }
}

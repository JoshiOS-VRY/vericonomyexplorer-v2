import type { Metadata } from 'next';
import { SystemStatusBoard, type StatusSnapshot } from '@/components/status/SystemStatusBoard';
import { v1Fetch } from '@/lib/api/v1';
import { getHomeNetwork, getIndexerHealth, getPeers } from '@/lib/api/indexer';
import type { ApiServiceHealth } from '@/lib/api/types';
import { pageMetadata, staticPageSeo } from '@/lib/seo/metadata';

export const metadata: Metadata = pageMetadata(staticPageSeo.status);

export const revalidate = 15;

export default async function StatusPage() {
  const [indexer, vrmPeers, vrcPeers, network, api] = await Promise.all([
    getIndexerHealth().catch(() => null),
    getPeers('vrm', { limit: 8 }).catch(() => null),
    getPeers('vrc', { limit: 8 }).catch(() => null),
    getHomeNetwork().catch(() => null),
    v1Fetch<ApiServiceHealth>('/health', { revalidate: 15 }).catch(() => null),
  ]);

  const initial: StatusSnapshot = { indexer, vrmPeers, vrcPeers, network, api };

  return <SystemStatusBoard initial={initial} />;
}

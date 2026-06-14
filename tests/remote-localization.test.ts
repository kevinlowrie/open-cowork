import { describe, expect, it, vi } from 'vitest';
import type { RemoteResponse } from '../src/main/remote/types';
import type { ChannelType } from '../src/main/remote/types';

vi.mock('../src/main/config/config-store', () => ({
  configStore: {
    get: (key: string) => (key === 'language' ? 'en' : undefined),
  },
}));

vi.mock('../src/main/remote/remote-config-store', () => ({
  remoteConfigStore: {
    getAll: () => ({ gateway: { autoApproveSafeTools: false }, channels: {} }),
    isEnabled: () => false,
    getPairedUsers: () => [],
  },
}));

import { RemoteManager } from '../src/main/remote/remote-manager';

const CJK_RE = /[㐀-鿿぀-ヿ]/;

type ManagerPrivates = {
  sessionIdMapping: Map<string, string>;
  sessionChannelMapping: Map<string, { channelType: ChannelType; channelId: string }>;
  sessionOwnerMapping: Map<string, string>;
  interactionResolvers: Map<string, (response: string) => void>;
  gateway: { sendResponse: (response: RemoteResponse) => Promise<void> };
};

function wireRemoteSession(manager: RemoteManager, sent: string[]): void {
  const m = manager as unknown as ManagerPrivates;

  m.sessionIdMapping.set('actual-session', 'remote-session');
  m.sessionChannelMapping.set('remote-session', {
    channelType: 'feishu' as ChannelType,
    channelId: 'channel-1',
  });
  m.sessionOwnerMapping.set('remote-session', 'user-1');

  m.gateway = {
    sendResponse: async (response: RemoteResponse) => {
      const content = response.content;
      sent.push(content.markdown || content.text || '');
    },
  };
}

describe('remote localization', () => {
  it('sends permission prompts in English by default', async () => {
    const manager = new RemoteManager();
    const sent: string[] = [];
    wireRemoteSession(manager, sent);

    const result = manager.handlePermissionRequest('actual-session', 'tool-1', 'Bash', {
      command: 'npm test',
    });
    await vi.waitFor(() => expect(sent).toHaveLength(1));

    expect(sent[0]).toContain('Authorization required');
    expect(sent[0]).toContain('Reply "allow" or "y" to authorize');
    expect(sent[0]).not.toMatch(CJK_RE);

    const resolvers = (manager as unknown as ManagerPrivates).interactionResolvers;
    resolvers.get('tool-1')?.('allow');
    await expect(result).resolves.toEqual({ allow: true });
  });

  it('sends question prompts in English by default', async () => {
    const manager = new RemoteManager();
    const sent: string[] = [];
    wireRemoteSession(manager, sent);

    const result = manager.handleQuestionRequest('actual-session', 'question-1', [
      {
        header: 'Confirm',
        question: 'Which option should be used?',
        options: [{ label: 'Use default' }],
      },
    ]);
    await vi.waitFor(() => expect(sent).toHaveLength(1));

    expect(sent[0]).toContain('Your response is needed');
    expect(sent[0]).toContain('Reply with the option number');
    expect(sent[0]).not.toMatch(CJK_RE);

    const resolvers = (manager as unknown as ManagerPrivates).interactionResolvers;
    resolvers.get('question-1')?.('1');
    await expect(result).resolves.toBe('1');
  });
});

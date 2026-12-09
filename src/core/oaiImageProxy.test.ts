import { describe, expect, it } from 'vitest';
import {
  buildLukerChatImageDispatchBody,
  buildLukerOpenAiImagesDispatchBody,
  fingerprintApiKey,
  isMissingSecretIdError,
  isServerInternalEndpointUrl,
  normalizeServerImageApiBaseUrl,
} from './oaiImageProxy';

describe('oaiImageProxy', () => {
  it('detects localhost, RFC1918 LAN, and Docker service hostnames as server-internal endpoints', () => {
    expect(isServerInternalEndpointUrl('http://127.0.0.1:8317/v1')).toBe(true);
    expect(isServerInternalEndpointUrl('http://localhost:8317/v1/images/generations')).toBe(true);
    expect(isServerInternalEndpointUrl('http://cpa:8317/v1')).toBe(true);
    expect(isServerInternalEndpointUrl('http://host.docker.internal:8317/v1')).toBe(true);
    expect(isServerInternalEndpointUrl('http://172.18.0.4:8317/v1')).toBe(true);
    expect(isServerInternalEndpointUrl('http://192.168.1.20:3000/v1')).toBe(true);
    expect(isServerInternalEndpointUrl('https://api.openai.com/v1')).toBe(false);
    expect(isServerInternalEndpointUrl('https://img.pipiwangcom.com/api/v1/images/generations')).toBe(false);
  });

  it('normalizes full endpoint URLs into clean base URLs for server dispatch', () => {
    expect(normalizeServerImageApiBaseUrl('http://127.0.0.1:8317/v1/images/generations')).toBe('http://127.0.0.1:8317/v1');
    expect(normalizeServerImageApiBaseUrl('http://cpa:8317/v1/chat/completions')).toBe('http://cpa:8317/v1');
    expect(normalizeServerImageApiBaseUrl('https://example.com/api/v1/images/edits/')).toBe('https://example.com/api/v1');
  });

  it('builds Luker server dispatch bodies and recognizes stale secret_id errors', () => {
    const fpA = fingerprintApiKey('sk-test-alpha-123');
    const fpB = fingerprintApiKey('sk-test-alpha-124');
    expect(fpA).toBeTruthy();
    expect(fpA).not.toBe(fpB);

    const imgBody = buildLukerOpenAiImagesDispatchBody(
      { model: 'gpt-image-1', prompt: 'warm fireplace', n: 1, size: '1024x1536' },
      {
        apiUrl: 'http://127.0.0.1:8317/v1/images/generations',
        secretId: 'sec_123',
        references: [{ role: 'character', label: 'Shen', imagePath: 'user/images/_ai_attachments/ref_1.jpg' }],
      },
    );
    expect(imgBody).toEqual({
      model: 'gpt-image-1',
      prompt: 'warm fireplace',
      n: 1,
      size: '1024x1536',
      api_url: 'http://127.0.0.1:8317/v1',
      secret_id: 'sec_123',
      references: [{ role: 'character', label: 'Shen', imagePath: 'user/images/_ai_attachments/ref_1.jpg' }],
    });

    const chatBody = buildLukerChatImageDispatchBody({
      prompt: 'misty cabin',
      model: 'gemini-2.5-flash-image',
      apiUrl: 'http://cpa:8317/v1',
      secretId: 'sec_456',
      sizeStr: '1024x1024',
    });
    expect(chatBody).toEqual({
      prompt: 'misty cabin',
      model: 'gemini-2.5-flash-image',
      api_url: 'http://cpa:8317/v1',
      secret_id: 'sec_456',
      aspect_ratio: '1024x1024',
    });

    expect(
      isMissingSecretIdError(400, 'API key for connection profile secret_id "sec_123" was not found.'),
    ).toBe(true);
    expect(isMissingSecretIdError(401, 'Incorrect API key provided')).toBe(false);
  });
});

import { ProviderError } from '@/services/weather/types';
import type { ProviderId } from '@/types/weather';

const DEFAULT_TIMEOUT_MS = 8500;

export function getGatewayBaseUrl(): string | null {
  const raw = process.env.EXPO_PUBLIC_WEATHER_GATEWAY_URL?.trim();
  if (!raw) return null;
  return raw.replace(/\/+$/, '');
}

export async function fetchFromGateway<T>(
  path: string,
  provider: ProviderId,
  timeoutMs: number = DEFAULT_TIMEOUT_MS
): Promise<{ data: T; headerProvider: string | null }> {
  const baseUrl = getGatewayBaseUrl();
  if (!baseUrl) {
    throw new ProviderError({
      message: 'EXPO_PUBLIC_WEATHER_GATEWAY_URL is not configured',
      code: 'GATEWAY_UNCONFIGURED',
      provider,
      retryable: false,
    });
  }

  let timer: ReturnType<typeof setTimeout> | undefined;

  try {
    const timeoutPromise = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        reject(
          new ProviderError({
            message: `Request timed out after ${timeoutMs}ms`,
            code: 'TIMEOUT',
            provider,
            retryable: true,
          })
        );
      }, timeoutMs);
    });

    const response = await Promise.race([
      fetch(`${baseUrl}${path}`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
      }),
      timeoutPromise,
    ]);

    if (response.status === 429) {
      throw new ProviderError({
        message: 'Rate limit exceeded',
        code: 'RATE_LIMIT',
        provider,
        status: 429,
        retryable: false,
      });
    }

    if (response.status === 401 || response.status === 403) {
      throw new ProviderError({
        message: 'Gateway or upstream authentication failed',
        code: 'AUTH_ERROR',
        provider,
        status: response.status,
        retryable: false,
      });
    }

    if (!response.ok) {
      throw new ProviderError({
        message: `Gateway returned status ${response.status}`,
        code: 'UPSTREAM_ERROR',
        provider,
        status: response.status,
        retryable: response.status >= 500,
      });
    }

    const data = (await response.json()) as T;
    return {
      data,
      headerProvider: response.headers.get('x-clou-provider'),
    };
  } catch (err) {
    if (err instanceof ProviderError) throw err;
    if (err instanceof Error && err.name === 'AbortError') {
      throw new ProviderError({
        message: `Request timed out after ${timeoutMs}ms`,
        code: 'TIMEOUT',
        provider,
        retryable: true,
      });
    }
    throw new ProviderError({
      message: err instanceof Error ? err.message : 'Network request failed',
      code: 'NETWORK_ERROR',
      provider,
      retryable: true,
    });
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

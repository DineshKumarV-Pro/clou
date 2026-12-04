import { ProviderError } from '@/services/weather/types';
import type { ProviderId } from '@/types/weather';

interface CircuitState {
  failures: number;
  cooldownUntilMs: number;
}

const MAX_CONSECUTIVE_FAILURES = 3;
const DEFAULT_COOLDOWN_MS = 10 * 60 * 1000; // 10 minutes
const AUTH_COOLDOWN_MS = 60 * 60 * 1000; // 60 minutes (avoid retrying invalid keys)

const circuits = new Map<ProviderId, CircuitState>();
const inFlight = new Map<string, Promise<unknown>>();

export function isProviderInCooldown(provider: ProviderId): boolean {
  const state = circuits.get(provider);
  if (!state) return false;
  if (Date.now() >= state.cooldownUntilMs) {
    circuits.delete(provider);
    return false;
  }
  return true;
}

export function recordProviderSuccess(provider: ProviderId): void {
  circuits.delete(provider);
}

export function recordProviderFailure(provider: ProviderId, error: unknown): void {
  const existing = circuits.get(provider) ?? { failures: 0, cooldownUntilMs: 0 };

  if (error instanceof ProviderError && error.code === 'AUTH_ERROR') {
    circuits.set(provider, {
      failures: MAX_CONSECUTIVE_FAILURES,
      cooldownUntilMs: Date.now() + AUTH_COOLDOWN_MS,
    });
    return;
  }

  const failures = existing.failures + 1;
  const cooldownUntilMs =
    failures >= MAX_CONSECUTIVE_FAILURES ? Date.now() + DEFAULT_COOLDOWN_MS : 0;

  circuits.set(provider, { failures, cooldownUntilMs });
}

/**
 * Deduplicates identical concurrent requests so tab switches or multiple
 * components mounting together never fire duplicate gateway calls.
 */
export async function deduplicateRequest<T>(
  key: string,
  factory: () => Promise<T>
): Promise<T> {
  const existing = inFlight.get(key) as Promise<T> | undefined;
  if (existing) {
    return existing;
  }

  const promise = factory().finally(() => {
    inFlight.delete(key);
  });
  inFlight.set(key, promise);
  return promise;
}

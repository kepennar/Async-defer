import { describe, expect, it, vi } from 'vitest';
import { AsyncLock } from '../src';
import { settlesWithin } from './utils';

describe('AsyncLock', () => {
  it('should lock', async () => {
    const asyncLock = new AsyncLock();

    expect(asyncLock.status).toBeUndefined();

    asyncLock.lock('testId');
    expect(asyncLock.status).toEqual('PENDING');

    expect(await settlesWithin(asyncLock.pending, 100)).toBe(false);
  });

  it('should unlock', async () => {
    const asyncLock = new AsyncLock();
    asyncLock.lock('testId');
    setTimeout(() => {
      asyncLock.unlock('testId');
    }, 100);

    await asyncLock.pending;
  });

  it('should not allow to lock twice', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const asyncLock = new AsyncLock();
    const firstLockResult = asyncLock.lock('testId');
    const secondLockResult = asyncLock.lock('testId');

    expect(firstLockResult).toBeTruthy();
    expect(secondLockResult).toBeFalsy();
    expect(warn).toHaveBeenCalledOnce();
    warn.mockRestore();
  });

  it('should not unlock if id is wrong', async () => {
    const asyncLock = new AsyncLock();

    expect(asyncLock.status).toBeUndefined();

    asyncLock.lock('testId');
    const unlockResult = asyncLock.unlock('wrongId');

    expect(unlockResult).toBeFalsy();
    expect(await settlesWithin(asyncLock.pending, 100)).toBe(false);
  });
});

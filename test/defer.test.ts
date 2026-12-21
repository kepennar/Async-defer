import { describe, expect, it } from 'vitest';
import { Defer } from '../src';
import { settlesWithin } from './utils';

describe('Defer', () => {
  it('should be pendable', async () => {
    const defer = new Defer<string>();

    expect(await settlesWithin(defer.promise, 100)).toBe(false);
  });

  it('should be resolvable', async () => {
    const defer = new Defer<string>();

    expect(defer.status).toEqual('PENDING');

    defer.resolve('blah');
    const value = await defer.promise;

    expect(defer.status).toEqual('RESOLVED');
    expect(value).toEqual('blah');
  });

  it('should be rejectable', async () => {
    const defer = new Defer<string>();

    expect(defer.status).toEqual('PENDING');

    defer.reject('error');

    await expect(defer.promise).rejects.toEqual('error');
    expect(defer.status).toEqual('REJECTED');
  });
});

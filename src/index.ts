export type DeferStatus = 'PENDING' | 'RESOLVED' | 'REJECTED';

export class Defer<T> {
  private _promise: Promise<T | undefined>;
  private _resolve?: (value?: T | PromiseLike<T>) => void;
  private _reject?: (reason?: any) => void;

  status: DeferStatus = 'PENDING';

  constructor() {
    this._promise = new Promise<T | undefined>((resolve, reject) => {
      this._resolve = resolve;
      this._reject = reject;
    });
  }
  get promise() {
    return this._promise;
  }
  resolve(value?: T | PromiseLike<T>) {
    if (!this._resolve) {
      throw new Error('No promise resolve in defer');
    }
    if (this.status !== 'PENDING') {
      // Already settled: the promise ignores further calls, so status must too
      return;
    }
    this._resolve(value);
    this.status = 'RESOLVED';
  }
  reject(reason: any) {
    if (!this._reject) {
      throw new Error('No promise reject in defer');
    }
    if (this.status !== 'PENDING') {
      return;
    }
    this._reject(reason);
    this.status = 'REJECTED';
  }
}

export class AsyncLock<T> {
  defer?: Defer<T>;
  private lockId: string | null = null;

  lock(id: string): boolean {
    if (this.status === 'PENDING') {
      console.warn('Attempt to lock an already lock RefreshLock');
      return false;
    }

    this.lockId = id;
    this.defer = new Defer<T>();
    return true;
  }

  unlock(id: string, value?: T | PromiseLike<T>): boolean {
    if (this.lockId === id) {
      // Capture this hold's defer and release the id now, so a repeated
      // unlock is refused and a stale timer can't resolve a later lock.
      const defer = this.defer;
      this.lockId = null;
      setTimeout(() => {
        // Use a "setTimeout" to wait for next event loop tick
        defer?.resolve(value);
      });
      return true;
    }
    return false;
  }

  get pending() {
    return this.defer ? this.defer.promise : Promise.resolve();
  }

  get status() {
    return this.defer?.status;
  }
}

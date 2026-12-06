// FIXME: Update this file to be type safe and remove this and next line
// @ts-strict-ignore
import { CipherViewLike } from "../utils/cipher-view-like-utils";
import { CipherView } from "../view/cipher.view";

const CacheTTL = 3000;

export class SortedCiphersCache {
  private readonly sortedCiphersByUrl: Map<string, Ciphers> = new Map<string, Ciphers>();
  private readonly timeouts: Map<string, any> = new Map<string, any>();

  constructor(private readonly comparator: (a: CipherView, b: CipherView) => number) {}

  isCached(url: string) {
    return this.sortedCiphersByUrl.has(url);
  }

  addCiphers(url: string, ciphers: CipherView[], options?: { preserveOrder?: boolean }) {
    if (!options?.preserveOrder) {
      ciphers.sort(this.comparator);
    }
    this.sortedCiphersByUrl.set(url, new Ciphers(ciphers));
    this.resetTimer(url);
  }

  /**
   * Attaches URI match-quality scores to the cached cipher list for `url`. These scores
   * are used by `getLastLaunched` to ensure that subdomain-specific logins are preferred
   * over parent-domain logins even when cycling through "last launched" results.
   */
  setMatchQualities(url: string, qualities: Map<CipherViewLike, number>) {
    const cached = this.sortedCiphersByUrl.get(url);
    if (cached) {
      cached.setMatchQualities(qualities);
    }
  }

  getLastUsed(url: string) {
    this.resetTimer(url);
    return this.isCached(url) ? this.sortedCiphersByUrl.get(url).getLastUsed() : null;
  }

  getLastLaunched(url: string) {
    return this.isCached(url) ? this.sortedCiphersByUrl.get(url).getLastLaunched() : null;
  }

  getNext(url: string) {
    this.resetTimer(url);
    return this.isCached(url) ? this.sortedCiphersByUrl.get(url).getNext() : null;
  }

  updateLastUsedIndex(url: string) {
    if (this.isCached(url)) {
      this.sortedCiphersByUrl.get(url).updateLastUsedIndex();
    }
  }

  clear() {
    this.sortedCiphersByUrl.clear();
    this.timeouts.clear();
  }

  private resetTimer(url: string) {
    clearTimeout(this.timeouts.get(url));
    this.timeouts.set(
      url,
      setTimeout(() => {
        this.sortedCiphersByUrl.delete(url);
        this.timeouts.delete(url);
      }, CacheTTL),
    );
  }
}

class Ciphers {
  lastUsedIndex = -1;
  private matchQualities: Map<CipherViewLike, number> | null = null;

  constructor(private readonly ciphers: CipherView[]) {}

  setMatchQualities(qualities: Map<CipherViewLike, number>) {
    this.matchQualities = qualities;
  }

  getLastUsed() {
    this.lastUsedIndex = Math.max(this.lastUsedIndex, 0);
    return this.ciphers[this.lastUsedIndex];
  }

  getLastLaunched() {
    const usedCiphers = this.ciphers.filter((cipher) => cipher.localData?.lastLaunched);
    if (usedCiphers.length === 0) {
      return null;
    }

    const qualities = this.matchQualities;
    usedCiphers.sort((x, y) => {
      // Primary: URI match quality (higher = more specific). Subdomain-specific
      // logins always beat parent-domain logins, regardless of when they were launched.
      if (qualities) {
        const qx = qualities.get(x) ?? 0;
        const qy = qualities.get(y) ?? 0;
        if (qx !== qy) {
          return qy - qx;
        }
      }

      // Secondary: most recent launch timestamp wins within the same quality tier.
      return y.localData.lastLaunched.valueOf() - x.localData.lastLaunched.valueOf();
    });
    return usedCiphers[0];
  }

  getNextIndex() {
    return (this.lastUsedIndex + 1) % this.ciphers.length;
  }

  getNext() {
    return this.ciphers[this.getNextIndex()];
  }

  updateLastUsedIndex() {
    this.lastUsedIndex = this.getNextIndex();
  }
}

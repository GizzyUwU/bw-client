# Subdomain-First Login Sorting

This patch modifies Bitwarden's autofill sorting to prioritize subdomain-specific logins over parent-domain logins.

## What Changed

When you visit `sub.example.com`, a login saved for `sub.example.com` now appears **before** a login saved for `example.com`, regardless of last-used timestamp.

Previously, all logins matching the base domain were treated equally and sorted only by last-used date. This meant your generic `example.com` login could appear above your specific `sub.example.com` login just because you used it more recently.

## How It Works

The patch adds a **URI match quality scoring system**:

- **4** = Exact URI match
- **3** = Host match (full hostname including subdomain)
- **2** = StartsWith match
- **1** = Cipher's hostname is a subdomain of target's hostname or vice versa
- **0** = Base domain match only

Logins are sorted by quality first, then by last-used date, then by name.

## Files Modified

- `libs/common/src/vault/services/cipher.service.ts` — Core quality scoring logic
- `libs/common/src/vault/abstractions/cipher.service.ts` — Abstract method declarations
- `libs/common/src/vault/models/domain/sorted-ciphers-cache.ts` — Quality-aware caching
- `apps/browser/src/autofill/background/overlay.background.ts` — Inline menu sorting
- `apps/browser/src/autofill/browser/cipher-context-menu-handler.ts` — Context menu sorting
- `apps/browser/src/vault/popup/services/vault-popup-items.service.ts` — Popup sorting
- `apps/desktop/src/services/encrypted-message-handler.service.ts` — Desktop native messaging
- Test files for the above

## Applying After Upstream Updates

After pulling new commits from the official Bitwarden repository:

```bash
# If the patch applies cleanly:
git apply subdomain-first-sort.patch

# If there are conflicts (likely in high-churn files):
git apply --3way subdomain-first-sort.patch

# Then resolve conflicts manually in the affected files.
```

## Maintenance Notes

The patch is designed to minimize merge conflicts:

1. **No constructor signature changes** — All new logic lives in `CipherService` methods
2. **One-line call-site changes** — Consumer files just call `cipherService.sortCiphersForUrl()`
3. **Isolated core logic** — Quality scoring is in its own methods, easy to relocate if upstream refactors

Most conflicts will be in:
- `libs/common/src/vault/services/cipher.service.ts` (the main sort logic)
- Consumer call sites (but these are simple 1-line changes)

## Testing

Two new test cases in `cipher.service.spec.ts`:
- Host-matched cipher beats domain-matched cipher
- Subdomain-specific Domain cipher beats bare base-domain cipher

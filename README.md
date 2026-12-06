# Bitwarden Fork - Subdomain-First Login Sorting

A custom Bitwarden client fork that prioritizes subdomain-specific logins over parent domain logins in autofill suggestions.

## 🎯 What This Does

When you visit `sub.example.com`, this fork shows logins saved for `sub.example.com` **before** logins saved for `example.com`, regardless of when you last used them.

**Example scenario:**
- You have a login for `github.com` (used yesterday)
- You have a login for `gist.github.com` (used last month)
- When visiting `gist.github.com`, the fork shows the `gist.github.com` login first

This matches the intuitive expectation that more specific matches should be prioritized.

## 🚀 Quick Start

1. **Fork this repository** to your GitHub account
2. **Enable GitHub Actions** in your fork (Settings → Actions → General → Allow all actions)
3. The automated sync will run daily at 2 AM UTC
4. You can also trigger it manually from the Actions tab

## 🔄 Automated Upstream Sync

This fork includes a GitHub Action that automatically syncs changes from the official Bitwarden repository.

### How It Works

- **Schedule:** Runs daily at 2 AM UTC
- **Branch:** Syncs `custom/subdomain-first-sorting` with `upstream/main`
- **Conflict handling:** Creates a GitHub issue if conflicts occur
- **Manual trigger:** Available from Actions tab

### Manual Sync

To trigger a sync manually:

1. Go to **Actions** tab in your fork
2. Select **"Sync Upstream Changes"** workflow
3. Click **"Run workflow"**
4. Choose options:
   - Branch to sync (default: `custom/subdomain-first-sorting`)
   - Dry run mode (test without pushing)

### Viewing Sync History

- Check the **Actions** tab for sync history
- Success/failure status is shown for each run
- Summary shows how many commits were synced

## 📋 Setup Instructions

### Initial Setup

```bash
# 1. Clone your fork
git clone https://github.com/YOUR_USERNAME/clients.git
cd clients

# 2. The custom branch should already exist
git checkout custom/subdomain-first-sorting

# 3. Build and test (optional)
npm install
npm run build
```

### Enable GitHub Actions

1. Go to your fork on GitHub
2. Click **Settings** → **Actions** → **General**
3. Under "Actions permissions", select **"Allow all actions and reusable workflows"**
4. Save

### Configure Sync Schedule (Optional)

Edit `.github/workflows/sync-upstream.yml`:

```yaml
on:
  schedule:
    # Change the cron schedule (UTC time)
    - cron: '0 2 * * *'  # Daily at 2 AM UTC
```

Common schedules:
- Daily at 2 AM: `0 2 * * *`
- Weekly on Monday: `0 2 * * 1`
- Every 6 hours: `0 */6 * * *`

## 🔧 Technical Details

### How the Sorting Works

The fork implements a **URI match quality scoring system**:

| Score | Match Type | Example |
|-------|-----------|---------|
| 4 | Exact URI match | Saved: `https://sub.example.com/login` → Visiting: `https://sub.example.com/login` |
| 3 | Host match | Saved: `https://sub.example.com` → Visiting: `https://sub.example.com/page` |
| 2 | StartsWith match | Saved: `https://example.com/app` → Visiting: `https://example.com/app/settings` |
| 1 | Subdomain match | Saved: `https://sub.example.com` → Visiting: `https://other-sub.example.com` |
| 0 | Domain match | Saved: `https://example.com` → Visiting: `https://sub.example.com` |

Logins are sorted by quality score (highest first), then by last-used date, then alphabetically.

### Modified Files

Core logic changes:
- `libs/common/src/vault/services/cipher.service.ts` - Quality scoring and sorting
- `libs/common/src/vault/abstractions/cipher.service.ts` - Abstract method definitions
- `libs/common/src/vault/models/domain/sorted-ciphers-cache.ts` - Quality-aware cache

Consumer updates:
- `apps/browser/src/autofill/background/overlay.background.ts` - Browser extension inline menu
- `apps/browser/src/autofill/browser/cipher-context-menu-handler.ts` - Right-click menu
- `apps/browser/src/vault/popup/services/vault-popup-items.service.ts` - Popup autofill
- `apps/desktop/src/services/encrypted-message-handler.service.ts` - Desktop app

## ⚠️ Conflict Resolution

If the automated sync encounters conflicts, it will:

1. **Abort the merge** (no broken state)
2. **Create a GitHub issue** with:
   - List of conflicted files
   - Number of new upstream commits
   - Manual resolution instructions

### Resolving Conflicts Manually

When you receive a conflict issue:

```bash
# 1. Fetch latest upstream
git fetch upstream

# 2. Checkout the custom branch
git checkout custom/subdomain-first-sorting

# 3. Attempt merge (will show conflicts)
git merge upstream/main

# 4. Resolve conflicts in the listed files
#    - Keep our quality scoring logic
#    - Incorporate upstream's changes
#    - Remove conflict markers (<<<<<<<, =======, >>>>>>>)

# 5. Stage resolved files
git add <resolved-files>

# 6. Complete the merge
git commit

# 7. Push to your fork
git push origin custom/subdomain-first-sorting

# 8. Close the conflict issue
```

### Fallback: Reapply Patch

If conflicts are too complex, you can reapply the patch:

```bash
# Reset to upstream
git checkout main
git reset --hard upstream/main

# Create new branch
git checkout -b custom/subdomain-first-sorting-new

# Apply the patch
git apply subdomain-first-sort.patch

# Commit and force-push
git add -A
git commit -m "feat: reapply subdomain-first sorting"
git push -f origin custom/subdomain-first-sorting
```

## 🧪 Testing

### Manual Testing

1. Build the browser extension:
   ```bash
   cd apps/browser
   npm run build:dev
   ```

2. Load the extension in Chrome/Firefox

3. Test scenarios:
   - Save a login for `example.com`
   - Save a login for `sub.example.com`
   - Visit `sub.example.com`
   - Verify `sub.example.com` login appears first

### Automated Tests

The fork includes tests in:
- `libs/common/src/vault/services/cipher.service.spec.ts`

Run tests:
```bash
npm test -- cipher.service
```

## 📊 Monitoring

### Sync Status

Check sync status in the **Actions** tab:
- ✅ Green checkmark = Successful sync
- ❌ Red X = Failed (usually conflicts)
- ⏸️ Yellow circle = Running

### Summary Reports

Each successful sync creates a summary showing:
- Branch synced
- Number of commits merged
- Timestamp

## 🤝 Contributing

This is a personal fork, but if you find issues or have improvements:

1. Fork this repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

This fork inherits the license from the original Bitwarden clients repository (GPL-3.0).

## 🔗 Links

- **Original Repository:** https://github.com/bitwarden/clients
- **Bitwarden Website:** https://bitwarden.com
- **Documentation:** https://bitwarden.com/help/

## 📝 Changelog

### Initial Release
- Implemented URI match quality scoring system
- Updated all autofill call sites
- Added automated upstream sync
- Added comprehensive documentation

---

**Note:** This is an unofficial fork. For official Bitwarden support, visit [bitwarden.com](https://bitwarden.com).

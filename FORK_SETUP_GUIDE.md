# Fork Setup Guide

This guide explains how to set up your fork and use the automated upstream sync.

## 🚀 Quick Setup

### 1. Fork on GitHub

1. Go to https://github.com/bitwarden/clients
2. Click **"Fork"** in the top right
3. Wait for GitHub to create your fork

### 2. Enable GitHub Actions

1. Go to your fork: `https://github.com/YOUR_USERNAME/clients`
2. Click **Settings** → **Actions** → **General**
3. Under "Actions permissions", select **"Allow all actions and reusable workflows"**
4. Click **Save**

### 3. Clone and Configure

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/clients.git
cd clients

# Configure git (use your GitHub email)
git config user.name "Your Name"
git config user.email "your-username@users.noreply.github.com"

# Checkout the custom branch
git checkout custom/subdomain-first-sorting

# The automated sync is already configured!
```

### 4. Verify Setup

Check that GitHub Actions is working:

1. Go to **Actions** tab in your fork
2. You should see **"Sync Upstream Changes"** workflow
3. Click **"Run workflow"** → **"Run workflow"** to test it

## 🔄 How Automated Sync Works

### Schedule

The workflow runs automatically:
- **Daily at 2 AM UTC** (configurable in `.github/workflows/sync-upstream.yml`)

### What It Does

1. Fetches latest changes from `upstream/main` (Bitwarden's official repo)
2. Attempts to merge into your `custom/subdomain-first-sorting` branch
3. If successful:
   - Pushes changes to your fork
   - Creates a summary in the Actions tab
4. If conflicts occur:
   - Aborts the merge
   - Creates a GitHub issue with conflict details
   - No broken state is pushed

### Manual Trigger

You can trigger a sync anytime:

1. Go to **Actions** tab
2. Select **"Sync Upstream Changes"**
3. Click **"Run workflow"**
4. Options:
   - **Branch:** Which branch to sync (default: `custom/subdomain-first-sorting`)
   - **Dry run:** Test without pushing (useful for checking)

## 📊 Monitoring Syncs

### Check Status

**Actions tab** shows:
- ✅ Green = Successful sync
- ❌ Red = Failed (conflicts or error)
- ⏸️ Yellow = Currently running

### View Summary

Click on any workflow run to see:
- Branch synced
- Number of commits merged
- Execution time
- Logs

### Conflict Issues

If a sync fails with conflicts:
1. A GitHub issue is automatically created
2. Issue includes:
   - Conflicted files list
   - Number of new upstream commits
   - Manual resolution instructions
3. Resolve manually (see below)

## 🔧 Customization

### Change Sync Schedule

Edit `.github/workflows/sync-upstream.yml`:

```yaml
on:
  schedule:
    # Examples:
    - cron: '0 2 * * *'    # Daily at 2 AM UTC
    - cron: '0 2 * * 1'    # Weekly on Monday at 2 AM
    - cron: '0 */6 * * *'  # Every 6 hours
```

### Disable Automatic Sync

Comment out the schedule in `.github/workflows/sync-upstream.yml`:

```yaml
on:
  # schedule:
  #   - cron: '0 2 * * *'
  workflow_dispatch:  # Keep manual trigger
```

## ⚠️ Conflict Resolution

When the automated sync fails, you'll get a GitHub issue.

### Step-by-Step Resolution

```bash
# 1. Fetch upstream
git fetch upstream

# 2. Checkout custom branch
git checkout custom/subdomain-first-sorting

# 3. Attempt merge (will show conflicts)
git merge upstream/main

# 4. Open conflicted files and resolve:
#    - Look for <<<<<<< HEAD and >>>>>>> upstream/main
#    - Keep our quality scoring logic
#    - Incorporate upstream's changes
#    - Remove conflict markers

# 5. Stage resolved files
git add <file1> <file2> ...

# 6. Complete merge
git commit

# 7. Push
git push origin custom/subdomain-first-sorting

# 8. Close the GitHub issue
```

### Common Conflict Locations

Most conflicts occur in:
- `libs/common/src/vault/services/cipher.service.ts`
- Consumer call sites (usually 1-2 lines)

### Fallback: Reapply Patch

If conflicts are too complex:

```bash
# Backup current branch
git checkout custom/subdomain-first-sorting
git branch backup-custom-branch

# Reset to upstream
git checkout main
git reset --hard upstream/main

# Create new branch
git checkout -b custom/subdomain-first-sorting-new

# Apply patch
git apply subdomain-first-sort.patch

# Commit
git add -A
git commit -m "feat: reapply subdomain-first sorting after merge"

# Force push (replaces old branch)
git push -f origin custom/subdomain-first-sorting-new:custom/subdomain-first-sorting

# Delete backup if everything works
git branch -D backup-custom-branch
```

## 🧪 Testing After Sync

After a successful sync, test that everything still works:

```bash
# Install dependencies
npm install

# Run tests
npm test -- cipher.service

# Build browser extension
cd apps/browser
npm run build:dev
```

Load the extension and verify subdomain-first sorting still works.

## 📋 Workflow Reference

### Files

- `.github/workflows/sync-upstream.yml` - The automated sync workflow
- `subdomain-first-sort.patch` - Backup patch file
- `SUBDOMAIN_FIRST_SORT.md` - Technical documentation
- `README.md` - Main documentation

### Branches

- `main` - Tracks upstream Bitwarden main
- `custom/subdomain-first-sorting` - Your custom changes

### Remotes

- `origin` - Your fork (where you push)
- `upstream` - Bitwarden's official repo (read-only)

## 🆘 Troubleshooting

### "Workflow not running"

- Check that Actions are enabled in Settings → Actions
- Verify the workflow file exists in `.github/workflows/`

### "Merge conflicts not creating issues"

- Check that the workflow has `issues: write` permission
- Verify GitHub token has issue creation rights

### "Sync running but not pushing"

- Check that `GITHUB_TOKEN` has push permissions
- Verify the branch name matches exactly

### "Upstream changes not detected"

- Run manually with "Dry run" enabled
- Check Actions logs for details
- Verify `upstream` remote points to `https://github.com/bitwarden/clients.git`

## 📞 Support

For issues with this fork:
1. Check existing GitHub issues
2. Review Actions logs
3. Consult the technical docs in `SUBDOMAIN_FIRST_SORT.md`

For Bitwarden-specific issues:
- Visit https://bitwarden.com/help/
- Check https://github.com/bitwarden/clients/issues

---

**Happy forking!** 🍴

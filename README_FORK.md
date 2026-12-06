# 🍴 Bitwarden Fork - Quick Start

Your custom Bitwarden fork with **subdomain-first login sorting** and **automated upstream sync**.

## What You Get

✅ **Subdomain-first sorting** - When visiting `sub.example.com`, logins for `sub.example.com` appear before `example.com`

✅ **Automated sync** - GitHub Action pulls upstream changes daily and merges them automatically

✅ **Conflict detection** - Creates a GitHub issue if sync fails, with resolution instructions

## 🚀 Setup in 3 Steps

### 1. Fork This Repository

Go to your GitHub and click **"Fork"** on this repo.

### 2. Enable GitHub Actions

In your fork: **Settings → Actions → General → Allow all actions**

### 3. You're Done!

The automated sync runs daily at 2 AM UTC. You can also trigger it manually from the **Actions** tab.

## 📖 Documentation

- **Main README** - Complete overview and technical details
- **FORK_SETUP_GUIDE.md** - Detailed setup and troubleshooting
- **SUBDOMAIN_FIRST_SORT.md** - Technical explanation of the changes
- **subdomain-first-sort.patch** - Backup patch file

## 🔄 Daily Usage

### Automatic (Default)

The GitHub Action handles everything:
- Fetches upstream changes daily
- Merges into your custom branch
- Creates an issue if conflicts occur

### Manual

Need to sync now?

1. Go to **Actions** tab
2. Select **"Sync Upstream Changes"**
3. Click **"Run workflow"**

### Conflict Resolution

If you get a conflict issue:

```bash
git fetch upstream
git checkout custom/subdomain-first-sorting
git merge upstream/main
# Resolve conflicts manually
git add <files>
git commit
git push
```

See **FORK_SETUP_GUIDE.md** for detailed instructions.

## 🧪 Testing

After setup, verify it works:

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/clients.git
cd clients
git checkout custom/subdomain-first-sorting

# Build browser extension
cd apps/browser
npm install
npm run build:dev
```

Load the extension and test:
1. Save a login for `example.com`
2. Save a login for `sub.example.com`
3. Visit `sub.example.com`
4. Verify `sub.example.com` login appears first ✓

## 📊 Monitoring

- **Actions tab** - See sync history and status
- **Issues** - Conflict notifications appear here
- **Summary** - Each successful sync shows details

## 🎯 That's It!

Your fork is now:
- ✅ Set up with custom subdomain-first sorting
- ✅ Configured for automatic upstream sync
- ✅ Ready to handle conflicts gracefully

**Happy password managing!** 🔐

---

Need help? Check **FORK_SETUP_GUIDE.md** for detailed troubleshooting.

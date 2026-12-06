#!/bin/bash
set -e

# Fork setup script for Bitwarden subdomain-first sorting
# Run this once after creating your GitHub fork

echo "🔧 Bitwarden Fork Setup"
echo "========================"
echo ""

# Check if we're in the right repo
if ! git remote -v | grep -q "bitwarden/clients"; then
  echo "❌ This doesn't look like the bitwarden/clients repo. Abort."
  exit 1
fi

echo "1️⃣  First, go create your fork:"
echo "   https://github.com/bitwarden/clients → click 'Fork'"
echo ""
read -p "   What's your GitHub username? " USERNAME

if [ -z "$USERNAME" ]; then
  echo "❌ No username provided. Abort."
  exit 1
fi

FORK_URL="https://github.com/${USERNAME}/clients.git"
echo ""
echo "2️⃣  Your fork will be: ${FORK_URL}"
echo ""

# Configure git identity
echo "3️⃣  Setting up git identity..."
read -p "   Your name: " GIT_NAME
read -p "   Your email: " GIT_EMAIL

git config user.name "$GIT_NAME"
git config user.email "$GIT_EMAIL"
echo "   ✅ Git identity configured"
echo ""

# Switch to the custom branch if not already there
CURRENT_BRANCH=$(git branch --show-current)
if [ "$CURRENT_BRANCH" != "custom/subdomain-first-sorting" ]; then
  echo "4️⃣  Switching to custom branch..."
  git checkout custom/subdomain-first-sorting
fi

# Commit if there are uncommitted changes
if ! git diff-index --quiet HEAD --; then
  echo "5️⃣  Committing changes..."
  git add -A
  git commit -m "feat: prioritize subdomain-specific logins in autofill sorting

When visiting a subdomain like sub.example.com, logins saved specifically for
that subdomain now appear before logins saved for the parent domain example.com,
regardless of last-used timestamp.

Changes:
- Added URI match quality scoring system to CipherService
- Quality scores: 4=Exact, 3=Host, 2=StartsWith, 1=Subdomain, 0=Base domain
- Updated autofill call sites: overlay, context menu, popup, desktop native messaging"
  echo "   ✅ Changes committed"
else
  echo "5️⃣  Changes already committed ✅"
fi
echo ""

# Set up remotes
echo "6️⃣  Setting up remotes..."
if git remote get-url upstream &>/dev/null; then
  echo "   upstream already exists, updating URL..."
  git remote set-url upstream https://github.com/bitwarden/clients.git
else
  git remote rename origin upstream 2>/dev/null || true
  echo "   ✅ Renamed origin → upstream"
fi

if git remote get-url origin &>/dev/null; then
  echo "   origin already exists, updating URL..."
  git remote set-url origin "$FORK_URL"
else
  git remote add origin "$FORK_URL"
fi
echo "   ✅ Remotes configured:"
git remote -v | head -4
echo ""

# Fetch upstream
echo "7️⃣  Fetching upstream..."
git fetch upstream
echo "   ✅ Done"
echo ""

# Push to fork
echo "8️⃣  Pushing to your fork..."
git push -u origin custom/subdomain-first-sorting 2>/dev/null || {
  echo "   ⚠️  First push failed (probably need to set up GitHub auth)."
  echo "   Run this manually once auth is set up:"
  echo "   git push -u origin custom/subdomain-first-sorting"
}
echo ""

echo "═══════════════════════════════════════════════════════"
echo "✅ Fork setup complete!"
echo ""
echo "📋 Quick reference:"
echo "  • Work on branch:  git checkout custom/subdomain-first-sorting"
echo "  • Pull upstream:   git fetch upstream && git merge upstream/main"
echo "  • Push to fork:    git push origin custom/subdomain-first-sorting"
echo ""
echo "📖 Full guide: see FORK_SETUP_GUIDE.md"
echo "═══════════════════════════════════════════════════════"

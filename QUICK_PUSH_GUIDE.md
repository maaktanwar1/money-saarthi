# Quick Guide: Pushing to Saarthi 2.5 Repository

## Option 1: Using the Automated Script (Easiest)

```bash
# Make the script executable (if not already)
chmod +x push_to_new_repo.sh

# Run the script
./push_to_new_repo.sh https://github.com/YOUR-USERNAME/saarthi-2.5.git main
```

The script will:
- Add the new repository as a remote
- Show you what will be pushed
- Ask for confirmation before pushing
- Optionally push tags and all branches

## Option 2: Manual Steps (Step-by-Step)

### 1. Create Repository on GitHub
- Go to GitHub and create a new repository named `saarthi-2.5`
- Do NOT initialize with README, .gitignore, or license

### 2. Add Remote and Push

```bash
# Add the new repository as a remote
git remote add saarthi25 https://github.com/YOUR-USERNAME/saarthi-2.5.git

# Push your current branch
git push saarthi25 $(git branch --show-current)

# Or push all branches
git push saarthi25 --all

# Push tags (optional)
git push saarthi25 --tags
```

### 3. Verify

```bash
# Check remotes
git remote -v

# View on GitHub
# Visit: https://github.com/YOUR-USERNAME/saarthi-2.5
```

## Option 3: Clone and Mirror (Full Copy)

If you want an exact copy of everything:

```bash
# Clone as bare repository
git clone --bare https://github.com/maaktanwar1/money-saarthi.git

# Push mirror to new repository
cd money-saarthi.git
git push --mirror https://github.com/YOUR-USERNAME/saarthi-2.5.git

# Cleanup
cd ..
rm -rf money-saarthi.git
```

## What Gets Pushed?

When you use `git push`:
- All commits on the specified branch
- Branch references
- With `--tags`: All tags
- With `--all`: All branches

## Important Notes

1. **Replace YOUR-USERNAME** with your actual GitHub username
2. **Create the repository first** on GitHub before pushing
3. **Backup important data** before force pushing
4. See [REPOSITORY_MIGRATION_GUIDE.md](REPOSITORY_MIGRATION_GUIDE.md) for detailed documentation

## Troubleshooting

**Authentication Error:**
```bash
# Use SSH instead
git remote set-url saarthi25 git@github.com:YOUR-USERNAME/saarthi-2.5.git
```

**Permission Denied:**
- Ensure the repository exists on GitHub
- Check you have write access
- Verify your GitHub credentials

**Already Exists:**
```bash
# Remove existing remote and re-add
git remote remove saarthi25
git remote add saarthi25 https://github.com/YOUR-USERNAME/saarthi-2.5.git
```

## Need Help?

Refer to the complete guide: [REPOSITORY_MIGRATION_GUIDE.md](REPOSITORY_MIGRATION_GUIDE.md)

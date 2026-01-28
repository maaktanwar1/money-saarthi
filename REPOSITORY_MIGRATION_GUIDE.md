# Repository Migration Guide - Pushing to Saarthi 2.5

This guide explains how to push your commits from the current Money Saarthi repository to a new repository named "Saarthi 2.5".

## Prerequisites

- Git installed on your local machine
- Access to create a new repository on GitHub
- Current repository cloned locally

## Method 1: Push to a New Repository (Recommended)

### Step 1: Create the New Repository on GitHub

1. Go to [GitHub](https://github.com)
2. Click the "+" icon in the top right corner
3. Select "New repository"
4. Name it `saarthi-2.5` (or your preferred name)
5. **Important:** Do NOT initialize with README, .gitignore, or license
6. Click "Create repository"

### Step 2: Add the New Remote

In your local Money Saarthi repository, add the new repository as a remote:

```bash
# Add the new repository as a remote named 'saarthi25'
git remote add saarthi25 https://github.com/YOUR-USERNAME/saarthi-2.5.git

# Verify the remote was added
git remote -v
```

You should see:
```
origin    https://github.com/maaktanwar1/money-saarthi (fetch)
origin    https://github.com/maaktanwar1/money-saarthi (push)
saarthi25 https://github.com/YOUR-USERNAME/saarthi-2.5.git (fetch)
saarthi25 https://github.com/YOUR-USERNAME/saarthi-2.5.git (push)
```

### Step 3: Push to the New Repository

```bash
# Push the current branch to the new repository
git push saarthi25 <branch-name>

# Or push all branches
git push saarthi25 --all

# Push tags as well (if needed)
git push saarthi25 --tags
```

### Step 4: Set Up the Default Branch

```bash
# If you want to push the main/master branch as the default
git push saarthi25 main  # or 'master' depending on your default branch

# Set the new remote as the default for the current branch (optional)
git branch --set-upstream-to=saarthi25/main main
```

## Method 2: Mirror the Entire Repository

If you want to copy everything including all branches and tags:

```bash
# Create a bare clone of the repository
git clone --bare https://github.com/maaktanwar1/money-saarthi.git

# Navigate into the cloned directory
cd money-saarthi.git

# Mirror-push to the new repository
git push --mirror https://github.com/YOUR-USERNAME/saarthi-2.5.git

# Clean up the temporary repository
cd ..
rm -rf money-saarthi.git
```

## Method 3: Fork and Rename (GitHub UI)

1. Fork the original repository on GitHub
2. Go to your fork's Settings
3. Change the repository name to `saarthi-2.5`
4. Update your local remote:

```bash
git remote set-url origin https://github.com/YOUR-USERNAME/saarthi-2.5.git
```

## Common Scenarios

### Push Only Specific Commits

If you want to push only specific commits:

```bash
# Create a new branch for the new repository
git checkout -b saarthi-2.5

# Cherry-pick specific commits
git cherry-pick <commit-hash>

# Push the new branch
git push saarthi25 saarthi-2.5
```

### Push Current Branch to New Repository

```bash
# Get your current branch name
git branch --show-current

# Push the current branch to the new repository
git push saarthi25 $(git branch --show-current)
```

### Update Version References in Code

After migrating to version 2.5, you may want to update version numbers in your code:

1. Update `package.json` (if exists in frontend)
2. Update `pyproject.toml` or `setup.py` (if exists in backend)
3. Update README.md with new version information
4. Update any hardcoded version strings

## Troubleshooting

### Authentication Issues

If you encounter authentication issues:

```bash
# Use SSH instead of HTTPS
git remote set-url saarthi25 git@github.com:YOUR-USERNAME/saarthi-2.5.git

# Or configure credential helper
git config --global credential.helper store
```

### Permission Denied

Ensure you have:
- Created the repository on GitHub
- Correct repository URL
- Proper access rights to the repository
- Authenticated with GitHub (via SSH key or personal access token)

### Push Rejected

If push is rejected:

```bash
# Force push if you're sure (WARNING: this overwrites remote)
git push --force saarthi25 <branch-name>

# Or pull first, then push
git pull saarthi25 <branch-name>
git push saarthi25 <branch-name>
```

## Best Practices

1. **Tag the Version**: Create a tag for version 2.5
   ```bash
   git tag -a v2.5.0 -m "Saarthi version 2.5"
   git push saarthi25 v2.5.0
   ```

2. **Update Documentation**: Update README.md to reflect this is version 2.5

3. **Create a Release**: On GitHub, create a release for version 2.5

4. **Archive Old Repository**: If you're fully migrating, archive the old repository

5. **Update CI/CD**: Update any CI/CD pipelines to point to the new repository

## Maintaining Both Repositories

If you want to maintain both repositories:

```bash
# Fetch from both
git fetch origin
git fetch saarthi25

# Push to both
git push origin <branch-name>
git push saarthi25 <branch-name>

# Or create an alias to push to both
git remote add both https://github.com/maaktanwar1/money-saarthi.git
git remote set-url --add --push both https://github.com/maaktanwar1/money-saarthi.git
git remote set-url --add --push both https://github.com/YOUR-USERNAME/saarthi-2.5.git
git push both <branch-name>  # This pushes to both repositories
```

## Summary

The recommended workflow is:

1. Create new repository "saarthi-2.5" on GitHub
2. Add it as a remote: `git remote add saarthi25 https://github.com/YOUR-USERNAME/saarthi-2.5.git`
3. Push your commits: `git push saarthi25 <branch-name>`
4. Update documentation and version numbers
5. Create a release tag

---

**Note:** Replace `YOUR-USERNAME` with your actual GitHub username throughout this guide.

For more information, see:
- [Git Remote Documentation](https://git-scm.com/docs/git-remote)
- [GitHub Creating a Repository](https://docs.github.com/en/get-started/quickstart/create-a-repo)
- [Git Push Documentation](https://git-scm.com/docs/git-push)

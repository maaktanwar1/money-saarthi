#!/bin/bash

# Script to push Money Saarthi commits to a new repository (Saarthi 2.5)
# Usage: ./push_to_new_repo.sh <new-repo-url> [branch-name]

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if repository URL is provided
if [ -z "$1" ]; then
    print_error "Usage: $0 <new-repo-url> [branch-name]"
    echo "Example: $0 https://github.com/username/saarthi-2.5.git main"
    exit 1
fi

NEW_REPO_URL=$1
BRANCH_NAME=${2:-$(git branch --show-current)}
REMOTE_NAME="saarthi25"

print_info "Starting repository migration process..."
print_info "Target repository: $NEW_REPO_URL"
print_info "Branch to push: $BRANCH_NAME"

# Check if we're in a git repository
if ! git rev-parse --git-dir > /dev/null 2>&1; then
    print_error "Not in a git repository!"
    exit 1
fi

# Check if the remote already exists
if git remote | grep -q "^${REMOTE_NAME}\$"; then
    print_warning "Remote '$REMOTE_NAME' already exists. Removing it..."
    git remote remove "$REMOTE_NAME"
fi

# Add the new remote
print_info "Adding new remote '$REMOTE_NAME'..."
git remote add "$REMOTE_NAME" "$NEW_REPO_URL"

# Verify remote was added
print_info "Current remotes:"
git remote -v

# Show current branch status
print_info "Current branch: $BRANCH_NAME"
git log --oneline -5

# Confirm before pushing
echo ""
read -p "Do you want to push to the new repository? (yes/no): " confirm || {
    print_error "Failed to read input. Exiting..."
    exit 1
}
if [ "$confirm" != "yes" ]; then
    print_warning "Push cancelled. Remote '$REMOTE_NAME' has been added but no push was performed."
    echo "To push manually, run: git push $REMOTE_NAME $BRANCH_NAME"
    exit 0
fi

# Push to the new repository
print_info "Pushing branch '$BRANCH_NAME' to '$REMOTE_NAME'..."
if git push "$REMOTE_NAME" "$BRANCH_NAME"; then
    print_info "Successfully pushed to $NEW_REPO_URL"
else
    print_error "Failed to push to repository"
    exit 1
fi

# Ask if user wants to push tags
echo ""
read -p "Do you want to push tags as well? (yes/no): " push_tags || {
    print_warning "Failed to read input. Skipping tags..."
    push_tags="no"
}
if [ "$push_tags" = "yes" ]; then
    print_info "Pushing tags..."
    git push "$REMOTE_NAME" --tags
    print_info "Tags pushed successfully"
fi

# Ask if user wants to push all branches
echo ""
read -p "Do you want to push all branches? (yes/no): " push_all || {
    print_warning "Failed to read input. Skipping all branches..."
    push_all="no"
}
if [ "$push_all" = "yes" ]; then
    print_info "Pushing all branches..."
    git push "$REMOTE_NAME" --all
    print_info "All branches pushed successfully"
fi

print_info "Migration completed successfully!"
print_info ""
print_info "Next steps:"
echo "  1. Visit $NEW_REPO_URL to verify your repository"
echo "  2. Update README.md with version 2.5 information"
echo "  3. Create a release tag: git tag -a v2.5.0 -m 'Version 2.5'"
echo "  4. Update any CI/CD configurations"
echo ""
print_info "To set this as your default remote for current branch:"
echo "  git branch --set-upstream-to=$REMOTE_NAME/$BRANCH_NAME $BRANCH_NAME"

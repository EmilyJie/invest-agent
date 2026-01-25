---
name: commit-staged
description: Create git commits. Use when the user asks to create a commit, or invokes /commit-staged. Analyzes staged diff and recent commit history to generate appropriate commit messages.
allowed-tools: Bash(git:*), Read, Grep, Glob
---

# Git Commit Staged Changes

Create a git commit for currently staged changes.

## Workflow

1. Gather context:
   - Run `git status` to see staged and unstaged files
   - Run `git diff --cached` to see staged changes
   - Run `git branch --show-current` to get current branch
   - Run `git log --oneline -10` to see recent commit style

2. Check for commit message template:
   - Look for `.gitmessage.txt` at the project root
   - If present, read it and follow its format for the commit message

3. Analyze changes and create commit:
   - Summarize the nature of changes (new feature, bug fix, refactor, etc.)
   - Draft a detailed, high-level understandable and concise commit message following the template format (if found) or project conventions
   - Use `git commit -m` with HEREDOC for proper formatting

## Commit Message Format

If `.gitmessage.txt` exists, follow its format. Common gitmoji format:

```
<emoji> <type>(scope): <subject>

[optional body]

[optional footer]
```

Example emojis:
- ✨ feat - new features
- 🐛 fix - bug fixes
- 📝 docs - documentation
- 💄 style - formatting
- ♻️ refactor - code refactoring
- ⚡️ perf - performance
- ✅ test - tests
- 🔧 build/chore - build/config changes

## Commit Command Format

Use HEREDOC for proper multi-line formatting:

```bash
git commit -m "$(cat <<'EOF'
<emoji> <type>(scope): <subject>

<optional body>

Co-Authored-By: <Agent Name>
EOF
)"
```

## Co-Authored-By Attribution

Use the appropriate agent name based on which model is executing this skill:
- **Claude Opus 4.5** → `Co-Authored-By: Claude Opus 4.5`
- **Other agents** → Use the model name provided in your system context

## Important Notes

- Never commit files that may contain secrets (.env, credentials, etc.)
- If no changes are staged, inform the user
- Always include the `Co-Authored-By` line with the correct agent name in the footer

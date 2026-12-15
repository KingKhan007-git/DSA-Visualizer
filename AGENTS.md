# Workspace Rule — Automatic GitHub Push

- Git remote `origin` for this repository is `https://github.com/KingKhan007-git/DSA-Visualizer.git` (default branch `main`).
- Whenever you make changes to files in this project, after verifying checks (`npm run lint` / `npm run build`) pass, automatically stage, commit with a concise descriptive commit message, and push the changes to `origin main` (`git push origin main`).
- Never commit ignored build artifacts (`node_modules/`, `dist/`) or secrets.

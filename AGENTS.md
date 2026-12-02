# Working on taebin.link

- Use `origin/main` as the baseline for new work. Fetch it before editing, then start from that commit or fast-forward the existing `main` checkout with `git pull --ff-only`.
- For parallel work, use a separate branch or worktree per task. Bring forward the intended edits from an older branch and review them against the current `origin/main`. Pay particular attention to `content/`, the CV, and report links when they overlap with another task.
- Before publishing, fetch again and review `git diff origin/main...HEAD` from an up-to-date branch. Run `npm run build`. After publishing, verify the commit at `https://taebin.link/version.json?check=<commit>`.
- For a CV content update, edit `content/taebin-yoo-cv.docx` and export it to `public/cv.pdf` in the same change. Check both files and their links before publishing.

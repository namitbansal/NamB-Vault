# Coding Standards

- ES modules, `async/await`, no unnecessary globals
- Named exports; one primary concern per file
- CSS variables for theme tokens; BEM-like or flat utility classes consistently
- Accessibility: labels, focus rings, `aria-*` on interactive controls
- No `eval`; avoid `innerHTML` with user data (use `textContent` / safe DOM APIs)
- Comments explain *why*, not *what*
- Keep UI strings centralized in `src/ui/copy.js` where practical

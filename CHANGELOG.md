# Changelog

## 0.2.0

- Split directory grants into persistent shared directories and session-scoped temporary directories.
- Add a dedicated temporary-directory editor to the composer dialog.
- Add `/directory-access temp add|remove|clear|list` user commands.
- Rebuild temporary grants only from the owning Session's command log on resume.
- Confirm temporary UI mutations through the Host projection revision.

## 0.1.0

- Add composer and General-settings directory management surfaces.
- Persist user-selected directories in the active DSH Profile.
- Apply grants to current, new, restored, and child Agent sessions.
- Add absolute-path validation, duplicate detection, revision-fenced writes, and accessible modal interactions.
- Document read-only behavior and the Windows process-sandbox boundary.

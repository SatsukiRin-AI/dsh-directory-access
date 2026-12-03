# Directory access

Click **Directory access** in the session composer, or open **Settings → General → Directory access**. Enter an absolute directory and confirm to save it in the current Profile.

- Current, new, restored, and child sessions automatically receive the configured directory registrations.
- In Workspace write mode, Harness file tools may create, edit, move, and delete files under valid registered directories.
- Read-only sessions remain read-only. This plugin never switches the session permission mode.
- On Windows, extra directories apply only to Harness file tools. Sandboxed PowerShell, terminals, and other processes do not inherit them.
- Removing a directory withdraws it from subsequent registrations. Operations already resolved and persistent processes already started retain their previous permissions.

Use existing physical directories rather than files, symbolic links, or junctions. DSH checks existence, type, and physical containment on every file operation. An unavailable or invalid saved entry does not disable this plugin and remains visible for removal. Up to 32 directories can be saved.

Only the user interface edits this list; the plugin deliberately exposes no Agent tool for granting itself more access.

# Directory access

Click **Directory access** in the session composer, or open **Settings → General → Directory access**. Grants are divided into two categories:

- **Shared directories (persistent)** are saved in the current Profile and inherited by current, new, restored, and child sessions. Manage them from either the composer or General settings.
- **Temporary directories (this session only)** never enter the Profile and are never inherited by other sessions. Manage them from the composer dialog. Restoring the same session rebuilds its grants from its command log.

Both categories share these boundaries:

- In Workspace write mode, Harness file tools may create, edit, move, and delete files under valid registered directories.
- Read-only sessions remain read-only. This plugin never switches the session permission mode.
- On Windows, extra directories apply only to Harness file tools. Sandboxed PowerShell, terminals, and other processes do not inherit them.
- DSH checks existence, type, and physical containment on every file operation. Invalid entries do not disable the plugin and remain removable.
- Operations already resolved and persistent processes already started retain their previous permissions; new operations use current grants.

Each category holds at most 32 directories. Users can also manage temporary grants with `/directory-access temp add|remove|clear|list`. The plugin exposes no Agent tool for granting itself more access; only user UI and user commands modify grants.

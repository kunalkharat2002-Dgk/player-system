# AWAKEN V33 — Foundation Stabilization

V33 is a reliability release built on the existing V32 voice-system branch. It preserves the existing app modules and user interface.

## Changes
- Fixed the backup restore identity check so AWAKEN exports can be restored.
- Introduced backup schema 2 with a versioned AWAKEN envelope.
- Included the main player data and namespaced V28/V29 module data in new backups.
- Added validation for module payloads before restoring them.
- Kept compatibility with legacy AWAKEN and PLAYER SYSTEM backup files.
- Updated visible app version labels and package metadata to V33.

## Compatibility and limits
- Existing local data remains in its current localStorage keys; V33 does not migrate or erase it on startup.
- Legacy backups restore their main player data. They cannot restore module data that was never included in the old backup.
- Native background notifications and Android WebView voice recognition remain device-validation items, not claims of being fixed in this release.

## Validation still required
- Run the Android build workflow.
- Install on a physical Android device.
- Test V33 export, restore, and legacy backup restore with test data before relying on it for important records.

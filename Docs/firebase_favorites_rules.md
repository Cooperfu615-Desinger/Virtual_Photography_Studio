# Firebase Favorites Rules

The version-controlled source of truth for Favorites access is `firestore.rules` at the repository root. `firebase.json` includes that file in Firebase deployment configuration.

Deploy rule changes with:

```bash
firebase deploy --only firestore:rules
```

Current rules:

```txt
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    function isAllowedUser(userId) {
      return request.auth != null
        && request.auth.uid == userId
        && request.auth.token.email == "cooperfu.615@gmail.com";
    }

    match /users/{userId}/favorites/{favoriteId} {
      allow read, create, update, delete: if isAllowedUser(userId);
    }
  }
}
```

Current app data path:

```txt
users/{uid}/favorites/{encodedId}
```

Only Favorites are synced to this collection. Legacy Feed data remains a migration input in browser storage. The document ID uses the encoded card ID. The stored card keeps its original ID.

## 2026-12-12 client behavior

The default client requires explicit confirmation before recreating a missing local card on the server. Bulk clearing is unavailable while legacy cloud Favorites are active. In the [per-card pilot](specs/studio-integrated-upgrade-v1.md), the [transaction gateway](../webapp/src/lib/favoriteTransactions.js) loads server-confirmed snapshots, checks account and document identity, and compares the expected content inside each transaction. Conflicting revisions require review. Local pending operations, deletion records and backups remain on the device.

These checks run in the new client. The existing rules do not invalidate old writers. Close older clients before a migration trial. [Emulator results](reports/studio-upgrade-2026-12-12/acceptance.md) cover the repository rules only. No rules were changed or deployed in this release.

Favorites authorization does not end the shared Firebase login session. Accounts
outside the Favorites allowlist stay signed in and use local Favorites; cloud
reads and writes still require the `signed-in` Favorites state and the rules
above. Comfy generation and image downloads have a separate server allowlist;
adding an account there does not grant access to cloud Favorites.

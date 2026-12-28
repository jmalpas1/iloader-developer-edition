# iLoader Developer Edition · Windows x64

An unofficial paid-team variant of [iLoader 2.4.8](https://github.com/nab138/iloader/tree/v2.4.8). This repository holds a patch and build workflow. GitHub Actions checks out the pinned upstream commit and verifies the iSideLoad 1.0.2 crate against its locked SHA-256 before patching it. No Apple account or signing material is needed to compile.

## Using the portable build

1. Open Actions, then the latest successful iLoader Developer Edition run. Download the Windows x64 artifact and extract it. The EXE is unsigned.
2. Close regular iLoader. This variant uses the upstream app settings and pairing data. It uses a separate per-team signing key namespace. A new development certificate may be needed. Cancel if asked to revoke a certificate you still use.
3. Sign in. Under Developer Team, match the exact ID from [Apple Membership details](https://developer.apple.com/account/). Names and team types alone can be ambiguous.
4. Confirm the ID. The app saves it locally per account. Refresh teams to retry a failed lookup. If the ID is missing, stop and check the membership.
5. Import a small test IPA. Close the operation panel to see the last main provisioning profile expiry in UTC. This reports the profile Apple issued and does not guarantee installation or certificate validity. Existing installations keep their previous profiles. Changing team may create a separate copy with separate app data.

No first-team fallback is allowed. The selected ID must still appear in Apple's response before device registration. Explicitly free provisioning profiles are rejected. If Apple omits its free flag, check the reported date. Automatic upstream update checks are disabled to preserve the patch.

## Maintenance

Use Actions → iLoader Developer Edition → Run workflow to rebuild. For local development run team picker tests with Node 24, then run patch.py with Python 3.12 from a fresh upstream checkout. Use the upstream Windows dependencies and run bun install --frozen-lockfile followed by bun run tauri build --no-bundle. Upstream licenses apply to the respective components. Do not post account information, keys, pairing files or logs containing identifiers in issues.

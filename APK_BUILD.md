# Build Android APK in GitHub Actions

This repository includes a GitHub Actions workflow at `.github/workflows/build-apk.yml` that will:

- Build the web assets with `npm run build` (Vite -> `dist`).
- Use Bubblewrap (TWA) to create an Android project from the `dist` folder and GitHub Pages.
- Run Gradle to assemble a release APK on the runner.
- Sign and zipalign the APK (using a provided keystore or a temporary debug keystore).
- Upload the signed APK as a workflow artifact.

Secrets (recommended to set in the repository Settings → Secrets):

- `KEYSTORE_BASE64` — Base64-encoded contents of your `.jks` keystore (optional). If omitted, the workflow creates a debug keystore for testing only.
- `KEYSTORE_PASSWORD` — Password for the keystore (if using `KEYSTORE_BASE64`).
- `KEY_ALIAS` — Key alias inside the keystore.
- `KEY_PASSWORD` — Key password for the alias.

How to trigger:

- Push to `main` or run the workflow manually via GitHub Actions → Workflows → "Build Android APK (Bubblewrap TWA)" → Run workflow.

Notes:

- The workflow runs fully inside GitHub Actions — no local Android build required. For production releases, provide your own signing keystore via secrets.
- After the workflow finishes, download the `android-apk` artifact from the workflow run (it contains `app-release-signed.apk`).

Release notes:

- The workflow now creates a GitHub Release when a build completes and attaches the built APK/AAB automatically (tag format: `v<run-number>-<sha>`).
- The Bubblewrap `packageId` is set to `com.jhondurd3n.aprad`. Change this in `.github/workflows/build-apk.yml` if you prefer a different application id.

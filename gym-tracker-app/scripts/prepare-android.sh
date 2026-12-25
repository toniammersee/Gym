#!/usr/bin/env bash
# Erzeugt das Android-Projekt und passt es an (Icon, Mindest-Android-Version, Firebase).
# Aufruf aus dem Ordner gym-tracker-app:  bash scripts/prepare-android.sh
set -euo pipefail
cd "$(dirname "$0")/.."

[ -d android ] || npx cap add android

# App-Icon übernehmen
if [ -d android-res ]; then
  cp -r android-res/. android/app/src/main/res/
fi

# Health Connect braucht mindestens Android 8 (API 26)
sed -i -E 's/minSdkVersion = [0-9]+/minSdkVersion = 26/' android/variables.gradle

# Versionsnummer aus package.json in die App schreiben
VERSION=$(node -p "require('./package.json').version")
CODE=$(node -p "const [a,b,c]=require('./package.json').version.split('.').map(Number);a*10000+b*100+c")
sed -i -E "s/versionCode [0-9]+/versionCode $CODE/; s/versionName \"[^\"]*\"/versionName \"$VERSION\"/" android/app/build.gradle

# Firebase: google-services.json (registrierte Android-App) ins App-Modul kopieren.
# Das Capacitor-Template wendet dann das Google-Services-Plugin automatisch an.
if [ -f google-services.json ]; then
  cp google-services.json android/app/google-services.json
  node scripts/firebase-config.js
fi

# Fester Signaturschlüssel (in der CI aus dem Secret, Pfad in GT_KEYSTORE).
# Ohne ihn erzeugt Gradle bei jedem Bau einen neuen Debug-Schlüssel, und Updates scheitern mit „Konflikt“.
if [ -n "${GT_KEYSTORE:-}" ] && [ -f "$GT_KEYSTORE" ] && ! grep -q "signingConfigs.gt" android/app/build.gradle; then
  cat >> android/app/build.gradle <<'GRADLE'

android {
    signingConfigs {
        gt {
            storeFile file(System.getenv("GT_KEYSTORE"))
            storePassword System.getenv("GT_STOREPASS") ?: "android"
            keyAlias System.getenv("GT_KEYALIAS") ?: "androiddebugkey"
            keyPassword System.getenv("GT_KEYPASS") ?: "android"
        }
    }
    buildTypes {
        debug { signingConfig signingConfigs.gt }
        release { signingConfig signingConfigs.gt }
    }
}
GRADLE
  echo "Signatur: fester Schlüssel aus $GT_KEYSTORE"
fi

npx cap sync android

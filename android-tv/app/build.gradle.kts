plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "live.coffeepub.nowplaying"
    compileSdk = 34

    defaultConfig {
        applicationId = "live.coffeepub.nowplaying"
        minSdk = 24            // Android 7 — covers the Shield and most Android TV boxes
        targetSdk = 34
        // CI passes the run number so each build is a newer version than the last.
        val build = ((project.findProperty("buildNumber") as String?) ?: "").toIntOrNull() ?: 1
        versionCode = build
        versionName = "1.0.$build"
        // Optional: bake in the address so first launch needs no typing.
        //   ./gradlew assembleDebug -PdefaultUrl="https://nowplaying.example.com/?user=dad"
        val url = (project.findProperty("defaultUrl") as String?) ?: ""
        buildConfigField("String", "DEFAULT_URL", "\"" + url.replace("\"", "") + "\"")
        // Where the app looks for newer versions (CI publishes version.json next to the APK). Empty = never update.
        val upd = (project.findProperty("updateUrl") as String?)
            ?: "https://github.com/Coffee-Pub-Studio/coffee-pub-nowplaying/releases/download/android-tv/version.json"
        buildConfigField("String", "UPDATE_URL", "\"" + upd.replace("\"", "") + "\"")
    }

    // One permanent signing key, so a new APK installs over the old one. CI provides it from the
    // TV_KEYSTORE_B64 / TV_KEYSTORE_PASSWORD repo secrets; without it the build falls back to the
    // throwaway debug key (fine for local testing, but then updates need an uninstall first).
    val ksFile = System.getenv("TV_KEYSTORE_FILE")?.let { file(it) }?.takeIf { it.exists() }
    val ksPass = System.getenv("TV_KEYSTORE_PASSWORD") ?: ""
    val stable = if (ksFile != null && ksPass.isNotEmpty()) signingConfigs.create("stable") {
        storeFile = ksFile
        storePassword = ksPass
        keyAlias = System.getenv("TV_KEY_ALIAS") ?: "nowplaying"
        keyPassword = ksPass
    } else null
    buildTypes {
        getByName("debug") { if (stable != null) signingConfig = stable }
    }

    buildFeatures { buildConfig = true }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
}

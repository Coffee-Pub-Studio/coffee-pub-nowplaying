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
        versionCode = 1
        versionName = "1.0"
        // Optional: bake in the address so first launch needs no typing.
        //   ./gradlew assembleDebug -PdefaultUrl="https://nowplaying.example.com/?user=dad"
        val url = (project.findProperty("defaultUrl") as String?) ?: ""
        buildConfigField("String", "DEFAULT_URL", "\"" + url.replace("\"", "") + "\"")
    }

    buildFeatures { buildConfig = true }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
}

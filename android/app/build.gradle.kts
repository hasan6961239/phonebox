import java.net.URI
import java.security.MessageDigest

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// Release signing: values come from ~/.gradle/gradle.properties or environment variables
// (PHONEBOX_STORE_FILE, PHONEBOX_STORE_PASSWORD, PHONEBOX_KEY_ALIAS, PHONEBOX_KEY_PASSWORD).
// Without them, release builds fall back to the debug key so the project still builds anywhere.
fun signingValue(name: String): String? =
    (project.findProperty(name) as String?) ?: System.getenv(name)

android {
    namespace = "net.oxog.phonebox.deskpanel"
    compileSdk = 35

    defaultConfig {
        applicationId = "net.oxog.phonebox.deskpanel"
        minSdk = 21 // Android 5.0; see CONTRIBUTING.md before changing it
        targetSdk = 35
        versionCode = 83
        versionName = "0.11.8"
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    signingConfigs {
        // hasan6961239 fork: the debug builds CI makes are signed with this fixed debug key (a plain debug key, not a
        // secret), so each new build installs over the last one; a runner's own debug key changes with every run.
        getByName("debug") {
            val fixed = file("fork-debug.keystore")
            if (fixed.exists()) {
                storeFile = fixed
                storePassword = "android"
                keyAlias = "androiddebugkey"
                keyPassword = "android"
            }
        }
        val storeFile = signingValue("PHONEBOX_STORE_FILE")
        if (storeFile != null && file(storeFile).exists()) {
            create("release") {
                this.storeFile = file(storeFile)
                storePassword = signingValue("PHONEBOX_STORE_PASSWORD")
                keyAlias = signingValue("PHONEBOX_KEY_ALIAS")
                keyPassword = signingValue("PHONEBOX_KEY_PASSWORD")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.findByName("release") ?: signingConfigs.getByName("debug")
        }
    }

    buildFeatures {
        buildConfig = true
    }

    lint {
        // Unsupported framework calls can crash old phones before the panel opens.
        fatal += "NewApi"
    }

    testOptions {
        // Robolectric needs the app's resources for the renderer-recovery test (#1335)
        unitTests.isIncludeAndroidResources = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.webkit:webkit:1.12.1")
    androidTestImplementation("androidx.test:runner:1.6.2")
    androidTestImplementation("androidx.test.ext:junit:1.2.1")
    testImplementation("junit:junit:4.13.2")
    // android.jar's org.json is a stub on the JVM; the real one lets the unit tests build and read JSON
    testImplementation("org.json:json:20240303")
    // Runs MainActivity on the JVM for the WebView renderer-loss regression test (#1335)
    testImplementation("org.robolectric:robolectric:4.14.1")
}

// Plan v2 wake word (WakeWordService): sherpa-onnx's native libraries and its small English keyword model, fetched at
// build time from the project's GitHub releases and checked against pinned SHA-256 sums, so about 60 MB of binaries stay
// out of the repository. sherpa-onnx and the model are Apache License 2.0. Only the two libraries the JNI needs, for the
// ARM phones and the x86_64 Windows Subsystem for Android; the int8 model files go into the assets under kws/.
val sherpaVersion = "1.13.8"
val sherpaDir = layout.buildDirectory.dir("sherpa")
val sherpaFiles = listOf(
    Triple("https://github.com/k2-fsa/sherpa-onnx/releases/download/v$sherpaVersion/sherpa-onnx-v$sherpaVersion-android.tar.bz2",
        "2ff63469a71cb6009aa2e3ed5f4a670f8abdcbe4bb9ffd23776afc792a6b4f44", "android.tar.bz2"),
    Triple("https://github.com/k2-fsa/sherpa-onnx/releases/download/kws-models/sherpa-onnx-kws-zipformer-gigaspeech-3.3M-2024-01-01.tar.bz2",
        "f170013b4716e41b62b9bfd809687c207cef798ef9bc6534d524e17af9b6561a", "kws.tar.bz2"),
)
fun sha256Of(f: File): String = MessageDigest.getInstance("SHA-256").let { md ->
    f.inputStream().use { input -> val buf = ByteArray(1 shl 16); while (true) { val n = input.read(buf); if (n < 0) break; md.update(buf, 0, n) } }
    md.digest().joinToString("") { "%02x".format(it) }
}
val fetchSherpa by tasks.registering {
    description = "Fetches sherpa-onnx for the wake word (pinned version and SHA-256)"
    outputs.dir(sherpaDir)
    doLast {
        val dir = sherpaDir.get().asFile.apply { mkdirs() }
        for ((url, sha, name) in sherpaFiles) {
            val file = File(dir, name)
            if (file.exists() && sha256Of(file) == sha) continue
            var lastError: Exception? = null
            for (attempt in 1..3) {
                try {
                    URI(url).toURL().openStream().use { input -> file.outputStream().use { input.copyTo(it) } }
                    lastError = null
                    break
                } catch (e: Exception) { lastError = e; Thread.sleep(3000L * attempt) }
            }
            if (lastError != null) throw GradleException("sherpa-onnx download failed: $url", lastError)
            val got = sha256Of(file)
            if (got != sha) { file.delete(); throw GradleException("sherpa-onnx: $name has SHA-256 $got, expected $sha") }
        }
        val abis = listOf("armeabi-v7a", "arm64-v8a", "x86_64")
        project.copy {
            from(tarTree(resources.bzip2(File(dir, "android.tar.bz2"))))
            include(abis.flatMap { listOf("jniLibs/$it/libonnxruntime.so", "jniLibs/$it/libsherpa-onnx-jni.so") })
            into(dir)
        }
        project.copy {
            from(tarTree(resources.bzip2(File(dir, "kws.tar.bz2"))))
            include("*/encoder-epoch-12-avg-2-chunk-16-left-64.int8.onnx", "*/decoder-epoch-12-avg-2-chunk-16-left-64.int8.onnx",
                "*/joiner-epoch-12-avg-2-chunk-16-left-64.int8.onnx", "*/tokens.txt")
            eachFile { path = "kws/$name" }
            includeEmptyDirs = false
            into(File(dir, "assets"))
        }
    }
}
android.sourceSets.getByName("main") {
    jniLibs.srcDir(layout.buildDirectory.dir("sherpa/jniLibs").get().asFile)
    assets.srcDir(layout.buildDirectory.dir("sherpa/assets").get().asFile)
}
tasks.named("preBuild") { dependsOn(fetchSherpa) }

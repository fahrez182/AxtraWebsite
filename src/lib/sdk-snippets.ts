/** Code on the developers page: the same in every language, kept in step with the SDK's guide. */

export const SDK_REPO = 'https://github.com/fahrez182/axtra-network';

/** The dependency, in a build's own script language: Kotlin DSL or Groovy. */
export const GRADLE = {
  kts: `// settings.gradle.kts
dependencyResolutionManagement {
    repositories { maven("https://jitpack.io") }
}

// your plugin's build.gradle.kts
dependencies {
    implementation("com.github.fahrez182:axtra-network:0.1.0")
}`,
  groovy: `// settings.gradle
dependencyResolutionManagement {
    repositories { maven { url 'https://jitpack.io' } }
}

// your plugin's build.gradle
dependencies {
    implementation 'com.github.fahrez182:axtra-network:0.1.0'
}`,
} as const;

export type GradleLang = keyof typeof GRADLE;

export const SOURCE = {
  kotlin: `class MyServerProvider : NetworkSourceProvider() {
    override fun createSource(): NetworkSource = MyServerSource(context!!)
}

class MyServerSource(private val context: Context) : NetworkSource {
    override suspend fun stream(uri: String): NetStream {
        val id = NetUris.idOf(uri)
        return NetStream("https://music.example.com/stream/$id", "audio/flac", 0, -1, 3600)
    }
    // search, playlist, album, artist, song, similar, link: likewise.
}`,
  java: `public class MyServerProvider extends NetworkSourceProvider {
    @Override
    protected NetworkSource createSource() {
        return NetworkSources.blocking(new MyServerSource(getContext()));
    }
}

public final class MyServerSource implements BlockingNetworkSource {
    @Override
    public NetStream stream(String uri) throws IOException {
        return new NetStream("https://music.example.com/stream/" + NetUris.idOf(uri),
                "audio/flac", 0, -1L, 3600L);
    }
    // search, playlist, album, artist, song, similar, link: likewise.
}`,
} as const;

export type SourceLang = keyof typeof SOURCE;

export const MANIFEST = `<provider android:name=".MyServerProvider"
    android:authorities="\${applicationId}.source"
    android:exported="true" android:label="My Server">
    <intent-filter>
        <action android:name="frb.axtra.network.action.SOURCE" />
    </intent-filter>
    <meta-data android:name="frb.axtra.network.id" android:value="myserver" />
    <meta-data android:name="frb.axtra.network.scheme" android:value="myserver" />
</provider>`;

# Popeye Watch

1981 yapımı klasik **Popeye** el konsolu oyununun (kayıkta düşen eşyaları yakalama), **Phaser 4** ve saf JavaScript (ES Modules) ile modern mobil oyun kalitesinde yeniden yorumlanmış hali.

- **Sürüm:** `2.2.2` (`www/src/config.js` -> `CONFIG.surum`)
- **Paket Adı (Önerilen):** `com.jawk.popeyewatch`
- **Görsel & Ses:** Tüm 2.5D görseller Gemini yapay zeka görsel üretimi ile toplu sprite sayfaları olarak üretilip şeffaf PNG'lere kesilmiş ve tek texture multi-atlas (`www/assets/atlas.json` + `atlas-0.png`) hâlinde paketlenmiştir. Tüm ses efektleri `OfflineAudioContext` ile `AudioBuffer`'lara, müzikler ise Web Audio sekanslayıcıyla sıfırdan üretilir.

> **v2.1.0 Oynanış:** Her eşyanın `thrower` alanı var (`config.js`): iyi eşyaları Olive, zararlıları (çekiç, bomba) Bluto atar; zararlıdan kaçılır. Eşya hedef şeride erken varıp dik düşer (`lanes.approachCurve`), düşeceği yer suda halkayla gösterilir (sarı: yakala, kırmızı: kaç). Popeye bulunduğu şeride iyi eşya düşerken kollarını kaldırır (`lanes.readyProgress`, rig `setReady`). Bluto/Olive görsellerinde şeffaflıkla silinen beyazlar (diş, göz, yaka) dolduruldu.

> **Reklam (v2.1.8):** Gerçek AdMob ID'leri `config.js` → `ads` içinde (uygulama `~9323729669`, geçiş `watchgecis`, ödüllü `watchodullu`); test modu kapalı. Pipo dumanı içerik derecelendirmesi için kaldırıldı.

> **v2.2.0 Adil düşüş:** `_isLaneFair` / `_pickFairLane` (GameScene): iyi eşya ile zararlı aynı şeride `lanes.sameLaneHarmfulGapMs` içinde düşmez; aynı anlarda düşen iyi eşyalar `lanes.reachMsPerLane` ile yetişilebilir şeritlerde olur; Bluto fırtınası yan yana şeritlere yağar. Yakalama alanı kaldırılmış ellerden kayığın altına kadar. Ekranın sol/sağ yarısına dokunur dokunmaz kayık hareket eder.

> **İkon ve mağaza (v2.2.2):** Oyun ikonu `www/assets/icon/` (icon-512.png şeffaf yuvarlak köşeli, icon-512-square.png kenarları dolu; Android launcher ikonu AAB'de bundan üretilir). Play mağaza görselleri `magaza/PopeyeWatch_PlayStore.zip` içinde.

> **Proje Çalışma Notları:** Bu repoda değişiklikler görsel kontrol yapılmadan yapılıyor, hataları kullanıcı bildiriyor. Üretilen ve kullanılan tüm karakter/parça görselleri ortalanmış, sağa bakan, dik duran çizimlerdir.

---

## 1. Dosya Yapısı

```text
PopeyeWatch/
├── index.html                        # GitHub Pages kökü -> www/index.html yönlendirmesi
├── README.md                         # Proje notları ve Capacitor/AAB derleme rehberi
└── www/                              # Capacitor webDir (doğrudan tarayıcıda da çalışır)
    ├── index.html                    # Phaser 4 ESM importmap + safe-area viewport
    ├── assets/                       # Yapay zeka ile üretilmiş PNG görseller ve multi-atlas
    │   ├── atlas.json                # Phaser 4 multi-atlas tanımı (64 kare)
    │   ├── atlas-0.png               # 2048x1680 paketli ana doku atlası
    │   ├── manifest.json             # Tüm görsel adları, boyutları ve kaynak sayfa tablosu
    │   ├── characters/               # Popeye (6 poz), Olive Oyl (4 poz), Bluto (4 poz)
    │   ├── items/                    # Şişe, Ananas, Çekiç, Çapa, Ispanak, Bomba
    │   ├── fx/                       # Aura, şok dalgası, köpük, gölge, sıçrama, damla, yıldız, duman
    │   ├── env/                      # İskele, fener, ışık huzmesi, buharlı gemi, güneş, gökyüzü, dağlar, 3 dalga, bulutlar, martılar
    │   └── ui/                       # 5 uzun + 4 yuvarlak buton, panel, rozet, 9 ikon, kalpler, logo, 16:9 kapak
    └── src/
        ├── main.js                   # Phaser 4.2.1 oyun başlatıcı (Scale.RESIZE)
        ├── config.js                 # Tüm veri tabanlı oyun tabloları ve sürüm
        ├── art/
        │   └── index.js              # Multi-atlas, gökyüzü ve siyah-beyaz kapak yükleyicisi
        ├── audio/
        │   ├── sfx-synth.js          # OfflineAudioContext prosedürel SFX sentezleyici
        │   └── music-sequencer.js    # Menü, Oyun ve Ispanak modu çok kanallı sekanslayıcı
        ├── systems/
        │   ├── platform-detect.js    # Capacitor/tarayıcı algılama, fullscreen, haptics, safe-area
        │   ├── save.js               # localStorage kayıt (try/catch)
        │   ├── i18n.js               # Türkçe / İngilizce metin tablosu
        │   ├── audio.js              # Merkezi ses yöneticisi ve ilk dokunuşta unlock
        │   ├── ads.js                # Capacitor AdMob + tarayıcı sessiz simülasyon
        │   ├── input.js              # SOL/SAĞ butonları (her zaman görünür), dokunma, swipe, klavye
        │   ├── ui-button.js          # Ortak 3D buton bileşeni ve tarayıcıya özel Tam Ekran butonu
        │   ├── layout.js             # 16:9 güvenli alan + 18:9/19.5:9/20:9 taşan arka plan & HUD
        │   ├── rig-factory.js        # Popeye, Olive Oyl, Bluto animasyonlu cutout rig'leri
        │   └── harbor-backdrop.js    # 4+ katmanlı canlı paralaks liman arka planı
        └── scenes/
            ├── BootScene.js          # Platform + AdMob + kapak hazırlığı
            ├── LoadingScene.js       # Siyah-beyazdan soldan sağa renklenen kapak yükleme ekranı
            ├── MenuScene.js          # Canlı liman, 3D logo, mod seçimi, rekor, ayarlar
            ├── GameScene.js          # Ana oynanış, object pooling, Bluto, Ispanak, öğretici
            ├── PauseScene.js         # Duraklatma menüsü
            ├── GameOverScene.js      # Skor, yeni rekor kutlaması, ödüllü reklam devam
            └── SettingsScene.js      # Müzik, Efekt, Titreşim, Dil (TR/EN)
```

---

## 2. Görsel Kaynakları ve Yeni Görsel Ekleme

Tüm görseller aynı 2.5D stil cümlesi ve referans zinciriyle (Sayfa A referans alınarak) toplu sayfalar hâlinde üretilip şeffaf PNG'lere ayrılmıştır. Tam tablo [manifest.json](www/assets/manifest.json) dosyasındadır:

| Sayfa | İçerik |
| --- | --- |
| **Sayfa A** | Popeye 6 poz (`popeye_idle`, `popeye_catch`, `popeye_sad`, `popeye_spinach`, `popeye_punch`, `popeye_move`) |
| **Sayfa B** | Olive Oyl 4 poz (`olive_*`) + Bluto 4 poz (`bluto_*`) |
| **Sayfa C** | 12 eşya & küçük efekt (6 düşen eşya, 2 kalp, sıçrama, damla, yıldız, duman) |
| **Sayfa D** | 9 efekt & doğa (yeşil aura, yumruk şok dalgası, köpük halkası, gölge, fener ışığı, 2 bulut, 2 martı) |
| **Sayfa E** | Büyük liman parçaları (`env_ship_pier`, `env_lighthouse`, `env_distant_ship`, `env_sun`) |
| **Sayfa F** | 11 UI parçası (5 renk boş uzun buton, 4 renk yuvarlak buton, perçinli panel, skor rozeti) |
| **Sayfa G** | 9 beyaz arayüz ikonu (`ico_left` .. `ico_music`) |
| **Ayrı Üretimler** | `ui_logo` (POPEYE WATCH 3D logo), `env_sky` (21:9 gökyüzü), `STRIPS` (dikişsiz tekrarlanabilir dağ + 3 dalga katmanı), `cover` (16:9 yükleme kapağı) |

**Yeni görsel ekleme / değiştirme:**
1. İlgili PNG dosyasını `www/assets/<kategori>/<ad>.png` altında değiştirin (veya yenisini ekleyin).
2. `www/assets/manifest.json` tablosunu ve multi-atlas paketini (`www/assets/atlas.json` + `atlas-*.png`, maks. `2048x2048`) güncelleyin.
3. Oyun içi sahneler görsellere yalnızca `CONFIG.atlasKey` ve kare adıyla eriştiği için sahne kodlarında değişiklik gerekmez.

---

## 3. Oyun Kuralları & `config.js` Ayarları

Oyunun tüm dengesi [config.js](www/src/config.js) içindeki veri tablolarından yönetilir:

| Alan | Açıklama |
| --- | --- |
| `surum` | Uygulama sürüm etiketi (`1.0.0`). Her güncellemede artırılır. |
| `maxMisses` | Maksimum kaçırma hakkı (`3`). |
| `cleanSlateScores` | Tüm kaçırmaların sıfırlandığı ("TEMİZ SAYFA!") puan eşikleri (`[200, 500]`). |
| `spinachDurationMs` | Ispanak Modu süresi (`8000` ms): mıknatıs, hızlı hareket, `x2` puan ve Bluto'ya **YUMRUK** şok dalgası (`+120 x 2 = +240` bonus, `6500` ms sersemleme). |
| `lanes` | 5 şerit X koordinatları (`560, 825, 1090, 1355, 1620`), kayık ve yakalama Y seviyeleri. |
| `modes` | `normal` (Game A), `hard` (Game B), `endless` (sürekli artan tempo) hız/spawn/yağmur çarpanları. |
| `items` | Eşya tablosu: **Şişe** (10p), **Ananas** (15p, zıplayan), **Çekiç** (20p, hızlı dönen), **Çapa** (30p, ağır/düz/hızlı), **Ispanak** (25p + 8sn güç), **Bomba** (yakalanırsa -1 can, denize düşerse +15p bonus). |
| `difficultyCurve` | Puan ve süreye göre düşme hızı, spawn aralığı, eşzamanlı eşya sayısı, bomba oranı, Bluto vuruş aralığı ve yağmur dalgası sayısı. |
| `comboTiers` | Art arda yakalama kombo çarpanları (`x1` -> `x2` -> `x3` -> `x4` -> `x5`). |
| `audio` | Tüm SFX'lerin ses şiddeti ve pitch sapması. |
| `ads` | AdMob ayarları (`isTestMode`, `interstitialEveryNGames: 3`, `rewardedPerRunLimit: 1`, Android ID'leri). **DİKKAT: Şu an Google resmi TEST ID'leri tanımlıdır; yayından önce gerçek Jawk AdMob ID'leri ile değiştirilmelidir.** |
| `pools` | Object pooling boyutları (eşyalar: 24, parçacıklar: 90, sıçramalar: 24, uçan yazılar: 24). |

---

## 3. Capacitor ile Android (APK / AAB) Çıkarma Adımları

> Not: Kod uygulama içinde çalıştığını (`platform-detect.js`) otomatik algılar ve tarayıcıya özel Tam Ekran butonunu kendiliğinden gizler. AAB alırken koddan elle hiçbir şey silmenize gerek yoktur.

### 3.1. Capacitor Kurulumu ve Android Platformu Ekleme

Proje kökünde:

```bash
npm init -y
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/status-bar @capacitor/haptics @capacitor-community/admob
npx cap init "Popeye Watch" com.jawk.popeyewatch --web-dir www
npx cap add android
npx cap sync android
```

> **Çevrimdışı (Offline) Phaser 4 Notu:** Android AAB'nin internet olmadan da açılması için `https://cdn.jsdelivr.net/npm/phaser@4.2.1/dist/phaser.esm.min.js` dosyasını `www/vendor/phaser.esm.min.js` olarak kaydedip `www/index.html` içindeki importmap satırını `./vendor/phaser.esm.min.js` yapmanız önerilir.

### 3.2. Gerçek Immersive Tam Ekran Ayarı (`MainActivity.java`)

`android/app/src/main/java/com/jawk/popeyewatch/MainActivity.java` içine durum çubuğu ve navigasyon çubuğunu tamamen gizleyen immersive modu ekleyin:

```java
package com.jawk.popeyewatch;

import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        enableImmersiveMode();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            enableImmersiveMode();
        }
    }

    private void enableImmersiveMode() {
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode =
                WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }
        WindowInsetsControllerCompat controller =
            WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        if (controller != null) {
            controller.hide(WindowInsetsCompat.Type.systemBars());
            controller.setSystemBarsBehavior(
                WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            );
        }
    }
}
```

### 3.3. `AndroidManifest.xml` (Yatay Ekran, AdMob App ID ve `required="false"`)

`android/app/src/main/AndroidManifest.xml` içinde:
- Activity'ye `android:screenOrientation="sensorLandscape"` ekleyin.
- Play Console cihaz erişilebilirlik kısıtlaması yaşamamak için **tüm donanım özelliklerini opsiyonel** yapın (`android:required="false"`):

```xml
<uses-feature android:name="android.hardware.screen.landscape" android:required="false" />
<uses-feature android:name="android.hardware.touchscreen" android:required="false" />
```

`<application>` içine AdMob App ID ekleyin (yayından önce gerçek Jawk ID'si ile değiştirin):

```xml
<meta-data
    android:name="com.google.android.gms.ads.APPLICATION_ID"
    android:value="ca-app-pub-7983529419004158~9323729669" />
```

### 3.4. R8 Kod + Kaynak Küçültme (`android/app/build.gradle`)

```gradle
android {
    buildTypes {
        release {
            minifyEnabled true
            shrinkResources true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
    }
}
```

### 3.5. Capacitor & AdMob ProGuard Keep Kuralları (`android/app/proguard-rules.pro`)

```proguard
# Capacitor çekirdek ve eklentiler
-keep class com.getcapacitor.** { *; }
-keepclassmembers class * extends com.getcapacitor.Plugin {
    @com.getcapacitor.PluginMethod <methods>;
}
-keep @com.getcapacitor.annotation.CapacitorPlugin class * { *; }

# AdMob & Google Mobile Ads SDK
-keep class com.getcapacitor.community.admob.** { *; }
-keep class com.google.android.gms.ads.** { *; }
-keep public class com.google.android.gms.ads.internal.ClientApi { *; }
-dontwarn com.google.android.gms.**
```

### 3.6. Yayın AAB Derlemesi

1. `www/src/config.js` içindeki `CONFIG.ads.isTestMode` değerini `false` yapın ve gerçek AdMob ID'lerinizi girin.
2. `AndroidManifest.xml` içindeki `APPLICATION_ID` değerini gerçek AdMob App ID ile değiştirin.
3. Derleyin:

```bash
npx cap sync android
cd android
./gradlew bundleRelease
```

Çıktı dosyası: `android/app/build/outputs/bundle/release/app-release.aab`

## v2.3.0
- 16 dil: en, tr, es, fr, de, pt, ru, id, vi, ja, zh, ko, hi, ar, bn, ur (www/src/lang/<kod>.js, liste lang/index.js).
- İlk açılışta cihaz dili seçilir (yoksa İngilizce); Ayarlar > Dil butonu sıradaki dile geçer.
- Uzun çevirilerde buton yazıları otomatik küçülür.

## v2.3.1
- Ayarlar > Dil: 16 dilin ızgara halinde listelendiği seçim penceresi.

## v2.4.0 – Android (AAB)
- Capacitor 8 + AdMob: `scripts/hazirla.js`, `.github/workflows/derle.yml`, simgeler `android-res/`.
- Derleme: `git push origin main:mobil` → GitHub Actions APK + imzalı AAB üretir, "son" sürüm sayfasına koyar.
- Phaser, Capacitor ve AdMob uygulamanın içine gömülür (internetsiz açılır).
- AB için Google UMP reklam izin formu (ads.js).


# Geçit Kanalı — kurulum

Kanal, 踏切アニメ kanallarının (ör. FumikiriMagic) formatını izler. Videolar yazısızdır: gerçekçi fotoğraf arka planlar üstünde yürüyen, dönüşen ve zil çalan sinyal karakterleri yer alır. Her gün otomatik olarak:

1. **Planı Claude yazar.** Claude (claude-opus-5-5) günün videosunu yaklaşık 90 saniyelik parçalar halinde planlar.
   - Her parça için bölüm tipini (kameraya koşma, sayım, dönüşüm, delik, meyve, sahne şovu, birleşme, tren), arka planı ve kadroyu seçer.
   - Japonca ve İngilizce başlık yazar.
   - Son 20 güne bakar ve aynı fikirleri tekrar etmez.
2. **Videoları headless Chrome üretir.**
   - **Uzun video:** 1920×1080. Süre varsayılan olarak 12 dakikadır; `UZUN_DAKIKA` ile 45 dakikaya kadar çıkarılabilir.
   - **Shorts:** 1080×1920.
   - Ses (zil, korna, efektler, müzik) görüntüyle birlikte üretilir.
3. **Videolar YouTube'a yüklenir.** Uzun video küçük resmiyle, Shorts ayrıca yüklenir; ikisi de "çocuklar için yapıldı" olarak işaretlenir.
4. **Bildirim gider.** İsterseniz sonuç Telegram'a da bildirilir.

Claude'a ulaşılamazsa video o gün yine çıkar; bu durumda planı yedek motor yazar. Claude çağrısında sunucu tarafı yedek model de açıktır (`fallbacks: 'default'`): Claude isteği reddederse çağrı otomatik olarak başka bir modele geçer.

**Arka planlar** `render/arkaplan/` klasöründedir. Codex ile bir kez üretildiler. Yeni bir arka plan eklemek için:

1. `tools/arkaplan-listesi.txt` dosyasına yeni satırı ekleyip `bash tools/arkaplan-uret.sh` komutunu çalıştırın.
2. `node tools/arkaplan-jpg.mjs` ile görseli JPEG'e çevirin.
3. Adını hem `render/kolaj.html` içindeki `BGS` tablosuna hem `src/katalog.mjs` dosyasına ekleyin.

## 1. Bilgisayarda deneme (anahtar gerekmez)

```
npm install
npm run yedek-deneme -- --dakika 3        # yedek planla 3 dk uzun video + 1 Shorts → cikti/
npm run deneme                            # Claude ile plan (Anthropic anahtarı gerekir), YouTube'a yüklemez
npm test
node tools/onizle.mjs ornek/deneme.json kareler.jpg 4   # her parçadan 4 kare (hızlı göz atma)
```

## 2. Anthropic API anahtarı

1. console.anthropic.com → API Keys bölümünden bir anahtar oluşturun.
2. Yerelde denemek için anahtarı `.env` dosyasına `ANTHROPIC_API_KEY=...` olarak yazın. Yerel denemede bunun yerine `ant auth login` ile tarayıcıdan da giriş yapabilirsiniz.

Maliyet: Opus 5.5 ile günlük plan yaklaşık birkaç sent tutar.

## 3. YouTube erişimi (bir kez yapılır)

1. console.cloud.google.com adresinde yeni bir proje açın ve **YouTube Data API v3**'ü etkinleştirin.
2. **OAuth consent screen** ayarları:
   - Tür olarak External seçin.
   - Durumu **"In production"** yapın. "Testing" modunda kalırsa jeton 7 günde bir düşer.
3. **Credentials → OAuth client ID → Desktop app** yolunu izleyin.
4. Oluşan Client ID ve Client Secret değerlerini `.env` dosyasına `YT_CLIENT_ID=...` ve `YT_CLIENT_SECRET=...` olarak yazın.
5. `node tools/youtube-yetki.mjs` komutunu çalıştırın ve **kanalın bağlı olduğu Google hesabıyla** izin verin. Terminalde `YT_REFRESH_TOKEN` yazdırılır.
6. Özel küçük resim için kanalı bir kez **youtube.com/verify** adresinden telefonla doğrulayın.

**Önemli:** Google, denetlenmemiş API projelerinden yüklenen videoları otomatik olarak **gizli (private)** yapar.

- Herkese açık yayın için projeyi "YouTube API Services – Audit and Quota Extension" formuyla bir kez denetime gönderin.
- Onay gelene kadar Telegram mesajında bu konuda bir uyarı görürsünüz.
- Bu sürede videoları YouTube Studio'dan elle herkese açık yapabilirsiniz.

## 4. GitHub'a koyup her gün otomatik çalıştırma

1. Bu klasörü yeni ve **özel** bir GitHub deposuna yükleyin.
2. **Settings → Secrets and variables → Actions** bölümüne şu secrets değerlerini ekleyin:

| Secret | Değer |
|---|---|
| `ANTHROPIC_API_KEY` | Anthropic anahtarı |
| `YT_CLIENT_ID` / `YT_CLIENT_SECRET` | Google OAuth bilgileri |
| `YT_REFRESH_TOKEN` | `youtube-yetki.mjs` çıktısı |
| `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID` | (isteğe bağlı) |

3. İsterseniz **Variables** bölümüne şunları da ekleyebilirsiniz:
   - `YT_GIZLILIK`: `public`, `unlisted` ya da `private` (varsayılan `public`).
   - `UZUN_DAKIKA`: uzun videonun süresi (varsayılan 12).
   - `SHORT_SAYISI`: günlük Shorts sayısı (varsayılan 1, en fazla 2).
4. **Actions → Gunluk Video → Run workflow** ile ilk videoyu elle çalıştırın.
5. Bundan sonra iş akışı her gün 11:00 UTC'de (TR saatiyle 14:00) kendiliğinden çalışır.
   - GitHub sunucusunda 12 dakikalık video yaklaşık 20–40 dakikada üretilir.
   - Actions sayfasında yalnızca plan ve küçük resim 7 gün saklanır. Video dosyaları depolama kotasını doldurmasın diye saklanmaz.
   - Yayınlanan günler `data/gecmis.json` dosyasına işlenir.

Not: GitHub zamanlanmış işleri bazen gecikmeli çalıştırır.

## Dosyalar

- `render/kolaj.html` — sahne motoru:
  - 25 karakter ve 8 bölüm tipi
  - trenler, efektler, ses ve müzik
  - WebCodecs ile kodlama; çıktı diske parça parça yazılır
- `render/arkaplan/` — fotogerçekçi arka planlar.
- `src/katalog.mjs` — Claude'a anlatılan karakter, arka plan ve bölüm tipi listesi.
- `src/hikaye.mjs` — Claude isteği ve JSON şeması.
- `src/yedek-hikaye.mjs` — Claude'a ulaşılamadığında kullanılan yedek plan.
- `src/bolum.mjs` — planı doğrulama ve onarma, YouTube başlıkları.
- `src/render.mjs`, `src/youtube.mjs`, `src/telegram.mjs`, `src/gunluk.mjs` — üretim ve yayın hattı.
- `tools/onizle.mjs`, `tools/_tek.mjs`, `tools/_dene.mjs`, `tools/_dogrula.mjs` — geliştirme araçları:
  - `onizle.mjs`: kare ızgarası
  - `_tek.mjs`: tek kare
  - `_dene.mjs`: hızlı render
  - `_dogrula.mjs`: ses ve süre ölçümü

## Görsel parçalar ve sesler

- **Parça kütüphanesi:** `render/parca/*.png` ve `parca.json`. Codex ile üretilir (`bash tools/parca-uret.sh`), sonra zemini temizlenir (`node tools/parca-kes.mjs`). Ham PNG'ler (`render/parca/ham/`) depoya konmaz.
- **Efekt sesleri:** `ses/*.mp3`. Hepsi Freesound CC0 lisanslıdır, atıf gerekmez; listesi `ses/liste.tsv` dosyasında. Örnek bölümleri ve döngüleri `render/kolaj.html` içindeki `ORNEK` tablosunda tanımlı.
- **Müzik:** YouTube Studio → Ses Kitaplığı → "Atıf gerekmez" filtresiyle indirdiğiniz parçaları `ses/muzik/` klasörüne koyun (mp3, wav, ogg ya da m4a). Her bölüm tohumuna göre bir parça seçilir, efektlerin altında otomatik kısılır. Klasör boşsa sentez müzik çalar.
- Video sesi yaklaşık -14 LUFS'e normalleştirilir; bu YouTube'un hedef ses seviyesidir.

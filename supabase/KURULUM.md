# Bulut hesap kurulumu (Supabase)

Oyun, hesaplar ve kayıtlar için ücretsiz bir **Supabase** projesi kullanır.
Proje olmadan da oyun çalışır; bu durumda oyuncular **misafir** olarak oynar ve kayıtları yalnız kendi cihazlarında kalır.

## 1. Projeyi aç (5 dakika)
1. <https://supabase.com> → **Start your project** → GitHub ya da e-postayla üye ol.
2. **New project**:
   - İsim: `ay-yildiz`
   - Veritabanı parolası: güçlü bir parola (bir yere not et)
   - Bölge: **Central EU (Frankfurt)**
3. Proje hazır olunca **SQL Editor → New query** aç. Repodaki `supabase/schema.sql` dosyasının tamamını yapıştır ve **Run**'a bas.

## 2. Giriş yöntemleri
1. **Authentication → Providers → Email**: açık olsun.
   - İstersen *Confirm email* seçeneğini kapat; böylece oyuncular e-posta onayı beklemeden girer.
2. **Google** ile giriş (isteğe bağlı):
   - **Authentication → Providers → Google**'ı aç.
   - Google Cloud Console'da OAuth istemcisi oluştur.
   - Yönlendirme adresi olarak Supabase'in gösterdiği adresi kullan.
3. **Authentication → URL Configuration**:
   - Site URL: `https://ayyildiz-kizilelma-game.github.io/`
   - Redirect URLs: aynı adresi ekle.

## 3. Anahtarları oyuna ver
1. **Project Settings → API**:
   - **Project URL** (`https://xxxx.supabase.co`)
   - **anon public** anahtarı (bu anahtar herkese açık olacak şekilde tasarlanmıştır; güvenliği veritabanı kuralları sağlar)
2. İki yol var:
   - **Oyundan:** Ayarlar → Arayüz → *Gelişmiş* → **Bulut bağlantısı** satırına URL ve anahtarı yapıştır → **Bağlan**. Bu yalnız o cihazda geçerli olur.
   - **Herkes için:** iki değeri bana gönder, `src/js/ag/hesap-ayari.js` dosyasına yazayım.
     - **service_role** anahtarını asla paylaşma.

## 4. Kendini yönetici yap
1. Oyuna kendi hesabınla bir kez gir ve profilini oluştur.
2. **SQL Editor**'da `schema.sql`'in en altındaki satırı, kendi e-postanı yazarak çalıştır:
   ```sql
   update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'SENIN@EPOSTAN.com');
   ```
3. Oyunu yenile. Ana menüde **Yönetim** bölümü ve kütüphaneler görünür.

## 5. Performans raporları (V2.12)

Oyundaki **Ayarlar → Grafik → Performans testi** sonucunda oyuncular "Raporu gönder" diyebilir. Raporların kaydedilmesi için Supabase'te bir tablo gerekir:

1. Supabase → **SQL Editor** → **New query**.
2. `supabase/perf_reports.sql` dosyasının tamamını yapıştır → **Run**.

Raporlar anonimdir (cihaz, ekran kartı, grafik ayarları, ölçümler). Oyuncular yalnız ekleyebilir; okuma ve silme yalnız yöneticilere açıktır. Raporlar oyunda **Yönetim → Performans** sekmesinde listelenir. Tablo kurulmadan önce de test çalışır: sonuç cihazda saklanır ve "Kopyala" ile paylaşılabilir.

## 6. Hesap silme (V2.52, Google Play şartı)

Google Play, hesap açılan uygulamalarda oyuncunun hesabını **uygulamanın içinden** silebilmesini ister. Oyundaki **Profil → Hesap → Hesabımı sil** düğmesinin çalışması için:

1. Supabase → **SQL Editor** → **New query**.
2. `supabase/hesap_silme.sql` dosyasının tamamını yapıştır → **Run**.

İşlev yalnız giriş yapmış oyuncunun **kendi** hesabını tamamen siler: bulut kaydı, profil ve giriş hesabının kendisi (modelleri oyun ayrıca siler). V2.57'den beri tam silme; proje yalnız oyuna ait. İşlev kurulmadan önce düğme, oyuncuyu gizlilik sayfasındaki *Hesap silme* bölümüne yönlendirir.

## 7. Model yedeği ve sunucunun uyumaması (V2.53)

**Model yedeği:** Model Kütüphanesi'nde içe aktarılan modeller giriş yapan oyuncu için buluta da yedeklenir; tarayıcı verisi silinse bile yeniden giriş yapınca geri gelir.

1. Supabase → **SQL Editor** → **New query**.
2. `supabase/model_yedek.sql` dosyasının tamamını yapıştır → **Run**.

Her oyuncu yalnız kendi klasörünü görür. Bir model en çok 45 MB olabilir; daha büyükler yalnız cihazda kalır. Ücretsiz planda toplam depolama 1 GB'tır.

**Sunucunun uyumaması:** Ücretsiz Supabase projeleri bir hafta kullanılmayınca duraklatılır (oyunda giriş yaparken "Failed to fetch"). Depodaki **Bulut sunucusunu uyanık tut** iş akışı üç günde bir sunucudan tek satır okur. Kurulum gerekmez. Sunucu yanıt vermezse iş kırmızı olur ve GitHub sana e-posta gönderir; o zaman supabase.com → proje → **Restore project**. GitHub, depoda 60 gün hiç değişiklik olmazsa zamanlanmış işleri durdurur; Actions sekmesinden yeniden açılır.

## 8. Sıralama ve birlik yarışı (V2.68)

Kariyer → Sıralama: haftalık ve toplam TP, yarış rekorları, birliklerin haftalık yarışı.

1. Supabase → **SQL Editor** → **New query**.
2. `supabase/siralama.sql` dosyasının tamamını yapıştır → **Run**.

Oyuncu tablolara doğrudan yazamaz; TP ve yarış süresi yalnız sınırlı işlevlerle eklenir (çağrı başına en çok 1 500 TP, haftada en çok 100 000; yarışta 5 sn – 1 saat). Hafta Pazartesi 00:00'da (Türkiye saati) başlar. Hesap silinince kayıtlar da silinir.

## 9. Filolar (V2.70)

Kariyer → Filo: oyuncuların kurduğu en çok 30 kişilik gruplar, haftalık filo hedefi ve sıralamada filo etiketi.

1. Önce 8. adım (`supabase/siralama.sql`) kurulmuş olmalı.
2. Supabase → **SQL Editor** → **New query** → `supabase/filo.sql` dosyasının tamamını yapıştır → **Run**.

Kurallar sunucuda: filo kurmak için Teğmen rütbesi, ad 3–24 / etiket 2–4 karakter, en çok 3 açık başvuru. Komutan ayrılınca komutanlık devredilir, son kişi ayrılınca filo kapanır. Yönetici uygunsuz bir filoyu oyun içinden silebilir (yönetim kaydına yazılır). Hesap silinince oyuncu önce filodan ayrılır.

### Filo apronu (V3.28, isteğe bağlı)
Filo artık 3B bir apron olarak açılır. Her pilotun kendi uçağı ve boyasıyla görünmesi, çevrimiçi motor ışığı ve komutanın diziliş seçiminin herkese görünmesi için:
1. Supabase → **SQL Editor** → **New query** → `supabase/filo-sahne.sql` dosyasının tamamını yapıştır → **Run**.
2. Yalnız yeni alan ve işlev ekler; var olan veriye dokunmaz. Çalıştırılmazsa apron yine açılır: uçaklar rütbeye göre seçilir, çevrimiçi ışığı yanmaz, diziliş yalnız komutanın cihazında kalır.

### Filo rengi ve kupalar (V3.33, isteğe bağlı)
Supabase → **SQL Editor** → **New query** → `supabase/filo-renk-kupa.sql` → **Run**. Filo rengi bütün filoya görünür, kupalar geçmiş haftaların toplamından hesaplanır. Çalıştırılmazsa renk yalnız seçenin cihazında kalır, kupalar o cihazda görülen haftalardan sayılır.

### Üs görünümü (V3.34, isteğe bağlı)
Supabase → **SQL Editor** → **New query** → `supabase/filo-gorunum.sql` → **Run**. Hangar, ışık ve platform rengi bütün filoya görünür; çalıştırılmazsa yalnız seçenin cihazında kalır.

### V3.35: Amblem ve logo sistemi
Supabase → **SQL Editor** → **New query** → `supabase/amblem.sql` → **Run**. Yönetici panelindeki **Amblemler** sekmesi bundan sonra çalışır (PNG/SVG yükle, ad, tür, fiyat). Ayrıca apronda her pilotun uçağı kendi simgeleri ve numarasıyla görünür, hangar tabelasına logo konabilir.

**Hepsini birden:** bekleyen bütün ekleri (filo-sahne, filo-renk-kupa, filo-gorunum, amblem, us-gelistirme, us-duzen, us-aksesuar, us-ortam) tek seferde çalıştırmak için `supabase/hepsi.sql` dosyasının tamamını yapıştırıp **Run** de.

### V3.41: Üs Geliştirme
Supabase → **SQL Editor** → **New query** → `supabase/us-gelistirme.sql` → **Run** (ya da `supabase/hepsi.sql`). Filo kasası, bağış kaydı ve 10 seviye. Çalıştırılmazsa apronda Üs paneli "sunucuda henüz kurulmadı" der, üs 1. seviyede kalır.

### V3.42: Üs düzenleme
`supabase/us-duzen.sql` (ya da `supabase/hepsi.sql`): apronda yerleştirilen nesneler filoya yazılır (en çok 60). Çalıştırılmazsa yerleşim yalnız düzenleyenin cihazında kalır.

### V3.43: Aksesuar mağazası
`supabase/us-aksesuar.sql` (ya da `supabase/hepsi.sql`): filonun üs aksesuarları (`filolar.aksesuar`, `filo_aksesuar`), yerleşimde aksesuarlara izin, pilotun kişisel aksesuarının apronda herkese görünmesi (`filo_vitrin` ve `filo_uyeleri2` güncellenir).

`supabase/us-ortam.sql` (ya da `supabase/hepsi.sql`): filonun aldığı ortamlar (`filolar.ortamlar`) ve seçili ortam (`filolar.ortam`); `filo_ortam_al` (Akçe bağışı) ve `filo_ortam` (komutan/yardımcı seçer). Çalıştırılmazsa ortam yalnız seçenin cihazında görünür.

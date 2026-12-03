# Gizlilik ve Veriler

Out of Warranty hesap veya sunucu profili oluşturmaz. Oyun ilerlemesi ve tercihler, oynadığınız tarayıcıda yerel olarak saklanır.

## Cihazda Saklanan Veriler

Tarayıcının `localStorage` alanında şu kayıtlar bulunur ve siz tarayıcı site verilerini temizleyene veya ilerlemeyi sıfırlayana kadar tarayıcı profilinde kalır:

- `nwo_settings`: Grafik ve oynanış tercihleri (`damagePopups`, `hitMarkers`, `aimGuide`, `showFps`).
- `nwo_locale`: Seçili arayüz dili.
- `dokumhane9_profile`: Oyuncu profil kaydı (ilerleme, hurda, envanter, yükseltmeler ve satın alımlar).
- `dokumhane9_profile_corrupt_bak`: Kayıtlı `dokumhane9_profile` verisi JSON olarak ayrıştırılamadığında oluşturulan ham yedek.
- `nwo_muted` ve `nwo_volume`: Ses efektleri sessize alma durumu ve ses düzeyi.
- `nwo_music_muted` ve `nwo_music_volume`: Müzik sessize alma durumu ve müzik ses düzeyi.

Tarayıcının `sessionStorage` alanında şu geçici kayıt bulunur ve tarayıcı sekmesi kapatıldığında silinir:

- `nwo_seat_<code>`: Çevrimiçi lobi oda kodu (`<code>`) için geçici yeniden bağlanma koltuk belirteci; sayfa yenilendiğinde aynı koltuğa geri dönebilmek için kullanılır.

Bu veriler tarayıcı profiline bağlıdır ve cihazlar arasında eşitlenmez. Geri bildirim raporları ve eklenen görseller, geri bildirim penceresi açıkken bellekte tutulur; `localStorage` veya `sessionStorage` alanına yazılmaz.

## Cihazdan Ayrılan Veriler

- Çevrimiçi lobiye katılınca PeerJS 1.5.4, sinyalleşme için `https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js` adresinden yalnızca ihtiyaç duyulduğunda yüklenir. Oda bağlantı bilgileri eşleşmeyi kurmak için PeerJS altyapısından geçebilir; maç trafiği WebRTC ile oyuncular arasında aktarılır.
- Çevrimiçi maçlarda WebRTC ICE bağlantısı kurulurken eşler arası bağlantıyı sağlayacak genel ağ adreslerini bulmak için oyuncunun IP adresi Google STUN sunucularına (`stun:stun.l.google.com:19302` ve `stun:stun1.l.google.com:19302`) gönderilir.
- Oyun `?portal=crazygames` veya `?portal=poki` parametresiyle açılırsa ilgili platform SDK'sı (`https://sdk.crazygames.com/crazygames-sdk-v3.js` veya `https://game-cdn.poki.com/scripts/v2/poki-sdk.js`) yüklenir ve platformun oyun döngüsü, ödül ve reklam hizmetlerini yürütür.
- Geri bildirim ve tanılama raporları otomatik gönderilmez. Raporu panoya kopyalama veya dosya olarak indirme, yalnızca siz ilgili seçeneği seçtiğinizde gerçekleşir. Eklenen görsel ayrıca indirilir.
- Oyuncu bir tanılama raporunu kopyaladığında veya indirdiğinde `DIAG.snapshot()` şu alanları içerir: `diag` (tanılama biçim sürümü), `version`, `channel`, `at` (ISO zaman damgası), `uptimeSec`, `fps`, `locale`, `state`, `mode`, `players`, `turn`, `online` (`role`, `seat`, `phase`, `seats`), `portal` (`provider`, `active`, `environment`), `storageOk`, `profile` (`scrap`, `robots` sayısı), `viewport` (`w`, `h`, `dpr`), `ua` (`navigator.userAgent`, ilk 200 karakterle sınırlı) ve `errors` (en fazla son 10 hata kaydı).
- Bunların dışında oyun veri aktarmaz. Üçüncü taraf yazı tipi veya başka CDN kullanılmaz.

## Toplanmayan Veriler

Oyun hesap, analiz, telemetri veya otomatik tanılama raporu toplamaz. Geri bildirim ve tanılama raporları yalnızca isteğiniz üzerine hazırlanır; paylaşım için kopyalama veya indirme işlemini sizin başlatmanız gerekir.

## Verileri Silme

Yerel ilerlemeyi oyunda **Ayarlar > Profil ve Veri > Tüm İlerlemeyi Sıfırla** seçeneğiyle silebilirsiniz. Tarayıcı ayarlarından site verilerini temizlemek, bu tarayıcıda saklanan tüm kayıtları da kaldırır.

## Portal ve Steam Yayını

Portal veya Steam yayını için bu belgenin herkese açık bir HTTPS adresinde sunulması gerekir. Reklam SDK'ları kullanılıyorsa ilgili SDK, mağaza/portal sayfasında ve platform başvuru formlarında açıklanmalıdır.

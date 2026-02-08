/**
 * Ana Uygulama Kontrolcüsü
 * Akıllı Buzdolabı IoT Gıda Takip Sistemi
 * 
 * Bu dosya tüm modülleri başlatır ve koordine eder.
 * IoT döngüsünün merkezi kontrol noktasıdır.
 */

/**
 * Uygulama Sınıfı
 */
class Uygulama {
    constructor() {
        this.hazir = false;
        this.baslatmaZamani = null;

        console.log("═══════════════════════════════════════════");
        console.log("🧊 AKILLI BUZDOLABI IoT SİSTEMİ");
        console.log("═══════════════════════════════════════════");
    }

    /**
     * Uygulamayı başlat
     */
    async baslat() {
        console.log("🚀 Sistem başlatılıyor...\n");
        this.baslatmaZamani = new Date();

        try {
            // 1. Arayüzleri başlat
            console.log("📺 Arayüzler başlatılıyor...");
            buzdolabiArayuz.baslat();
            mobilArayuz.baslat();

            // 2. Tazelik izlemeyi başlat
            console.log("⏰ Tazelik izleme başlatılıyor...");
            tazelikIzleyici.baslat();

            // 3. Tarif motorunun yüklenmesini bekle
            console.log("🍳 Tarif veritabanı yükleniyor...");
            await this.tarifYuklemesiniBekle();

            // 4. IoT bağlantı simülasyonu
            console.log("📡 IoT bağlantısı kuruluyor...");
            this.iotBaglantiSimulasyonu();

            this.hazir = true;

            console.log("\n═══════════════════════════════════════════");
            console.log("✅ SİSTEM HAZIR!");
            console.log(`⏱️ Başlatma süresi: ${Date.now() - this.baslatmaZamani.getTime()}ms`);
            console.log("═══════════════════════════════════════════\n");

            // Hoş geldin mesajı
            this.hosGeldinMesaji();

        } catch (hata) {
            console.error("❌ Sistem başlatma hatası:", hata);
        }
    }

    /**
     * Tarif yüklenmesini bekle
     */
    tarifYuklemesiniBekle() {
        return new Promise((resolve) => {
            const kontrol = setInterval(() => {
                if (tarifOneriMotoru.tariflerYuklendi) {
                    clearInterval(kontrol);
                    resolve();
                }
            }, 100);

            // Maksimum 5 saniye bekle
            setTimeout(() => {
                clearInterval(kontrol);
                resolve();
            }, 5000);
        });
    }

    /**
     * IoT bağlantı simülasyonu
     */
    iotBaglantiSimulasyonu() {
        // Simüle edilmiş bağlantı gecikmesi
        setTimeout(() => {
            console.log("📶 Buzdolabı <-> Mobil cihaz bağlantısı kuruldu.");

            // Periyodik bağlantı kontrolü
            setInterval(() => {
                const baglanti = Math.random() > 0.05; // %95 bağlantı başarısı
                if (!baglanti) {
                    console.warn("⚠️ Geçici bağlantı sorunu tespit edildi.");
                }
            }, 30000);
        }, 500);
    }

    /**
     * Hoş geldin mesajı göster
     */
    hosGeldinMesaji() {
        const mesajAlani = document.getElementById('hosgeldin-mesaji');
        if (mesajAlani) {
            mesajAlani.innerHTML = `
                <div class="hosgeldin">
                    <h2>🧊 Akıllı Buzdolabınıza Hoş Geldiniz!</h2>
                    <p>Sistem aktif ve çalışıyor. Başlamak için:</p>
                    <ul>
                        <li>📱 <strong>Barkod Tara</strong> - Yeni ürün ekleyin</li>
                        <li>✏️ <strong>Manuel Ekle</strong> - Barkod olmadan ürün girin</li>
                        <li>📦 <strong>Demo Yükle</strong> - Test verilerini yükleyin</li>
                    </ul>
                </div>
            `;

            // 5 saniye sonra gizle
            setTimeout(() => {
                mesajAlani.classList.add('gizle');
            }, 5000);
        }
    }

    /**
     * Sistem durumunu al
     */
    durumAl() {
        return {
            hazir: this.hazir,
            baslatmaZamani: this.baslatmaZamani,
            tazelikIzleyici: tazelikIzleyici.durumAl(),
            envanter: envanterYoneticisi.istatistikler(),
            perde: motorluPerde.durumAl()
        };
    }

    /**
     * Sistem raporu oluştur
     */
    raporOlustur() {
        const durum = this.durumAl();

        let rapor = `
═══════════════════════════════════════════
📊 AKILLI BUZDOLABI SİSTEM RAPORU
═══════════════════════════════════════════

📅 Rapor Tarihi: ${new Date().toLocaleString('tr-TR')}
⏱️ Çalışma Süresi: ${this.calismaZamaniHesapla()}

📦 ENVANTER DURUMU:
   • Toplam Ürün: ${durum.envanter.toplamUrun}
   • Sağlıklı: ${durum.envanter.saglikliUrunSayisi}
   • Kritik: ${durum.envanter.kritikUrunSayisi}
   • Tarihi Geçmiş: ${durum.envanter.tarihiGecmisSayisi}

⏰ TAZELİK İZLEME:
   • Durum: ${durum.tazelikIzleyici.izlemeAktif ? 'Aktif' : 'Pasif'}
   • Kritik Eşik: ${durum.tazelikIzleyici.kritikEsik} gün
   • Kontrol Aralığı: ${durum.tazelikIzleyici.kontrolAraligi} dakika

🎚️ PERDE DURUMU:
   • Konum: ${durum.perde.durumMetni}

═══════════════════════════════════════════
`;

        return rapor;
    }

    /**
     * Çalışma zamanını hesapla
     */
    calismaZamaniHesapla() {
        if (!this.baslatmaZamani) return "Bilinmiyor";

        const farkMs = Date.now() - this.baslatmaZamani.getTime();
        const saniye = Math.floor(farkMs / 1000) % 60;
        const dakika = Math.floor(farkMs / 60000) % 60;
        const saat = Math.floor(farkMs / 3600000);

        if (saat > 0) {
            return `${saat} saat ${dakika} dakika`;
        } else if (dakika > 0) {
            return `${dakika} dakika ${saniye} saniye`;
        } else {
            return `${saniye} saniye`;
        }
    }
}

// Ana uygulama instance
const uygulama = new Uygulama();

// Sayfa yüklendiğinde başlat
document.addEventListener('DOMContentLoaded', () => {
    uygulama.baslat();
});

// Global erişim için
window.Uygulama = Uygulama;
window.uygulama = uygulama;

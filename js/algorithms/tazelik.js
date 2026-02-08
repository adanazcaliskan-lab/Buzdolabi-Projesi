/**
 * Tazelik İzleme Algoritması Modülü
 * 
 * Bu modül, envanterdeki tüm ürünlerin tazeliğini
 * sürekli olarak izler ve kritik durumları tespit eder.
 * 
 * IoT Döngüsü:
 * Dijital İşleme → Uyarı Tetikleme → Bildirim Gönderme
 */

/**
 * Tazelik İzleyici Sınıfı
 * Sürekli çalışan izleme algoritması
 */
class TazelikIzleyici {
    constructor() {
        this.kritikEsik = 3; // Varsayılan: 3 gün
        this.kontrolAraligi = 60000; // Kontrol aralığı (ms) - varsayılan 1 dakika
        this.izlemeAktif = false;
        this.izlemeZamanlayici = null;
        this.sonKontrol = null;

        this.olayDinleyiciler = {
            kritikUrunTespit: [],
            tarihGecmisTespit: [],
            kontrolTamamlandi: []
        };

        console.log("⏰ Tazelik izleyici başlatıldı.");
    }

    /**
     * Olay dinleyicisi ekle
     * @param {string} olayTipi - Olay tipi
     * @param {function} dinleyici - Çağrılacak fonksiyon
     */
    olayDinle(olayTipi, dinleyici) {
        if (this.olayDinleyiciler[olayTipi]) {
            this.olayDinleyiciler[olayTipi].push(dinleyici);
        }
    }

    /**
     * Olayı tetikle
     * @param {string} olayTipi - Tetiklenecek olay tipi
     * @param {object} veri - Olayla birlikte gönderilecek veri
     */
    olayTetikle(olayTipi, veri) {
        if (this.olayDinleyiciler[olayTipi]) {
            this.olayDinleyiciler[olayTipi].forEach(dinleyici => {
                dinleyici(veri);
            });
        }
    }

    /**
     * Kritik eşik değerini ayarla
     * @param {number} yeniEsik - Yeni eşik değeri (gün)
     */
    esikAyarla(yeniEsik) {
        if (yeniEsik > 0 && yeniEsik <= 30) {
            this.kritikEsik = yeniEsik;
            console.log(`⚙️ Kritik eşik güncellendi: ${yeniEsik} gün`);
        } else {
            console.warn("⚠️ Geçersiz eşik değeri. 1-30 arası olmalıdır.");
        }
    }

    /**
     * Kontrol aralığını ayarla
     * @param {number} dakika - Kontrol aralığı (dakika)
     */
    kontrolAraligiAyarla(dakika) {
        this.kontrolAraligi = dakika * 60 * 1000;
        console.log(`⚙️ Kontrol aralığı güncellendi: ${dakika} dakika`);

        // Aktif izlemeyi yeniden başlat
        if (this.izlemeAktif) {
            this.durdur();
            this.baslat();
        }
    }

    /**
     * Sürekli izlemeyi başlat
     */
    baslat() {
        if (this.izlemeAktif) {
            console.log("ℹ️ İzleme zaten aktif.");
            return;
        }

        this.izlemeAktif = true;
        console.log("▶️ Tazelik izleme başlatıldı.");

        // İlk kontrolü hemen yap
        this.kontrolEt();

        // Periyodik kontrol başlat
        this.izlemeZamanlayici = setInterval(() => {
            this.kontrolEt();
        }, this.kontrolAraligi);
    }

    /**
     * Sürekli izlemeyi durdur
     */
    durdur() {
        if (this.izlemeZamanlayici) {
            clearInterval(this.izlemeZamanlayici);
            this.izlemeZamanlayici = null;
        }

        this.izlemeAktif = false;
        console.log("⏹️ Tazelik izleme durduruldu.");
    }

    /**
     * Tek seferlik kontrol yap
     * @returns {object} Kontrol sonuçları
     */
    kontrolEt() {
        const sonuclar = {
            zaman: new Date(),
            kritikUrunler: [],
            tarihiGecmisUrunler: [],
            saglikliUrunler: [],
            toplamUrunSayisi: 0
        };

        // Envanter yöneticisinden ürünleri al
        const tumUrunler = envanterYoneticisi.tumUrunler();
        sonuclar.toplamUrunSayisi = tumUrunler.length;

        tumUrunler.forEach(urun => {
            const kalanGun = urun.kalanGunHesapla();

            if (kalanGun < 0) {
                // Tarihi geçmiş
                sonuclar.tarihiGecmisUrunler.push({
                    urun: urun,
                    kalanGun: kalanGun,
                    oncelik: 'cok_yuksek'
                });
            } else if (kalanGun <= this.kritikEsik) {
                // Kritik durumda
                sonuclar.kritikUrunler.push({
                    urun: urun,
                    kalanGun: kalanGun,
                    oncelik: kalanGun === 0 ? 'yuksek' : 'orta'
                });
            } else {
                // Sağlıklı
                sonuclar.saglikliUrunler.push({
                    urun: urun,
                    kalanGun: kalanGun
                });
            }
        });

        this.sonKontrol = sonuclar;

        // Olayları tetikle
        if (sonuclar.tarihiGecmisUrunler.length > 0) {
            console.log(`⛔ ${sonuclar.tarihiGecmisUrunler.length} ürünün tarihi geçmiş!`);
            this.olayTetikle('tarihGecmisTespit', sonuclar.tarihiGecmisUrunler);
        }

        if (sonuclar.kritikUrunler.length > 0) {
            console.log(`⚠️ ${sonuclar.kritikUrunler.length} ürün kritik durumda!`);
            this.olayTetikle('kritikUrunTespit', sonuclar.kritikUrunler);
        }

        this.olayTetikle('kontrolTamamlandi', sonuclar);

        return sonuclar;
    }

    /**
     * Son kontrol sonuçlarını al
     * @returns {object|null}
     */
    sonSonuclariAl() {
        return this.sonKontrol;
    }

    /**
     * Özet rapor oluştur (Türkçe)
     * @returns {string}
     */
    raporOlustur() {
        if (!this.sonKontrol) {
            return "Henüz kontrol yapılmadı.";
        }

        const s = this.sonKontrol;
        let rapor = `📊 TAZELİK RAPORU\n`;
        rapor += `━━━━━━━━━━━━━━━━━━━━━\n`;
        rapor += `📅 Kontrol Zamanı: ${s.zaman.toLocaleString('tr-TR')}\n`;
        rapor += `📦 Toplam Ürün: ${s.toplamUrunSayisi}\n\n`;

        rapor += `🟢 Sağlıklı: ${s.saglikliUrunler.length} ürün\n`;
        rapor += `🟠 Kritik: ${s.kritikUrunler.length} ürün\n`;
        rapor += `⛔ Tarihi Geçmiş: ${s.tarihiGecmisUrunler.length} ürün\n\n`;

        if (s.kritikUrunler.length > 0) {
            rapor += `⚠️ KRİTİK ÜRÜNLER:\n`;
            s.kritikUrunler.forEach(k => {
                rapor += `  • ${k.urun.isim}: ${k.kalanGun} gün kaldı\n`;
            });
            rapor += `\n`;
        }

        if (s.tarihiGecmisUrunler.length > 0) {
            rapor += `⛔ TARİHİ GEÇMİŞ ÜRÜNLER:\n`;
            s.tarihiGecmisUrunler.forEach(g => {
                rapor += `  • ${g.urun.isim}: ${Math.abs(g.kalanGun)} gün önce\n`;
            });
        }

        return rapor;
    }

    /**
     * Durum bilgisini al
     * @returns {object}
     */
    durumAl() {
        return {
            izlemeAktif: this.izlemeAktif,
            kritikEsik: this.kritikEsik,
            kontrolAraligi: this.kontrolAraligi / 60000, // dakika olarak
            sonKontrol: this.sonKontrol ? this.sonKontrol.zaman : null
        };
    }
}

// Singleton instance
const tazelikIzleyici = new TazelikIzleyici();

// Modül dışa aktarımı
window.TazelikIzleyici = TazelikIzleyici;
window.tazelikIzleyici = tazelikIzleyici;

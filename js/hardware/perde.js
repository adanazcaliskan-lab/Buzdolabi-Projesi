/**
 * Motorlu Işık Koruma Perdesi Simülasyon Modülü
 * 
 * Bu modül, buzdolabının cam kapağı önündeki
 * motorlu perdenin davranışını simüle eder.
 * 
 * IoT Aktüatör Katmanı:
 * - Kullanıcı komutu → Motor kontrolü
 * - Gıdaları dış ışıktan koruma
 * - Durum geri bildirimi
 */

/**
 * Perde Durumları
 */
const PERDE_DURUMU = {
    ACIK: 'acik',
    KAPALI: 'kapali',
    HAREKET_EDIYOR: 'hareket_ediyor'
};

/**
 * Motorlu Perde Sınıfı
 * Aktüatör kontrolü simülasyonu
 */
class MotorluPerde {
    constructor() {
        this.durum = PERDE_DURUMU.KAPALI;
        this.yuzde = 0; // 0 = tamamen kapalı, 100 = tamamen açık
        this.motorHizi = 10; // Animasyon hızı (ms başına % değişim)
        this.animasyonId = null;

        this.olayDinleyiciler = {
            durumDegisti: [],
            hareketBitti: []
        };

        console.log("🎚️ Motorlu perde başlatıldı. Durum: KAPALI");
    }

    /**
     * Olay dinleyicisi ekle
     * @param {string} olayTipi - 'durumDegisti' veya 'hareketBitti'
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
     * Perdeyi aç (motor çalıştır)
     * @returns {Promise} Animasyon tamamlandığında resolve olur
     */
    ac() {
        return new Promise((resolve) => {
            if (this.durum === PERDE_DURUMU.ACIK) {
                console.log("ℹ️ Perde zaten açık.");
                resolve();
                return;
            }

            console.log("⚙️ Motor çalışıyor: Perde açılıyor...");
            this.durum = PERDE_DURUMU.HAREKET_EDIYOR;

            this.olayTetikle('durumDegisti', {
                durum: this.durum,
                yuzde: this.yuzde,
                islem: 'aciliyor'
            });

            // Animasyonlu açılma
            this.animasyonBaslat(100, () => {
                this.durum = PERDE_DURUMU.ACIK;
                console.log("✅ Perde tamamen açıldı.");

                this.olayTetikle('hareketBitti', {
                    durum: this.durum,
                    yuzde: this.yuzde
                });

                resolve();
            });
        });
    }

    /**
     * Perdeyi kapat (motor çalıştır)
     * @returns {Promise} Animasyon tamamlandığında resolve olur
     */
    kapat() {
        return new Promise((resolve) => {
            if (this.durum === PERDE_DURUMU.KAPALI) {
                console.log("ℹ️ Perde zaten kapalı.");
                resolve();
                return;
            }

            console.log("⚙️ Motor çalışıyor: Perde kapanıyor...");
            this.durum = PERDE_DURUMU.HAREKET_EDIYOR;

            this.olayTetikle('durumDegisti', {
                durum: this.durum,
                yuzde: this.yuzde,
                islem: 'kapaniyor'
            });

            // Animasyonlu kapanma
            this.animasyonBaslat(0, () => {
                this.durum = PERDE_DURUMU.KAPALI;
                console.log("✅ Perde tamamen kapandı.");

                this.olayTetikle('hareketBitti', {
                    durum: this.durum,
                    yuzde: this.yuzde
                });

                resolve();
            });
        });
    }

    /**
     * Perde durumunu değiştir (aç/kapat toggle)
     * @returns {Promise}
     */
    degistir() {
        if (this.durum === PERDE_DURUMU.ACIK || this.yuzde > 50) {
            return this.kapat();
        } else {
            return this.ac();
        }
    }

    /**
     * Motor animasyonunu başlat
     * @param {number} hedefYuzde - Hedef yüzde (0-100)
     * @param {function} tamamlandi - Tamamlandığında çağrılacak fonksiyon
     */
    animasyonBaslat(hedefYuzde, tamamlandi) {
        // Önceki animasyonu durdur
        if (this.animasyonId) {
            clearInterval(this.animasyonId);
        }

        const yonFaktoru = hedefYuzde > this.yuzde ? 1 : -1;

        this.animasyonId = setInterval(() => {
            this.yuzde += yonFaktoru * 2; // Her adımda %2 değişim

            // Sınırları kontrol et
            if (yonFaktoru > 0 && this.yuzde >= hedefYuzde) {
                this.yuzde = hedefYuzde;
                clearInterval(this.animasyonId);
                this.animasyonId = null;
                tamamlandi();
            } else if (yonFaktoru < 0 && this.yuzde <= hedefYuzde) {
                this.yuzde = hedefYuzde;
                clearInterval(this.animasyonId);
                this.animasyonId = null;
                tamamlandi();
            }

            // Durum güncellemesi
            this.olayTetikle('durumDegisti', {
                durum: this.durum,
                yuzde: this.yuzde,
                islem: yonFaktoru > 0 ? 'aciliyor' : 'kapaniyor'
            });

        }, 30); // 30ms aralıklarla güncelle (yaklaşık 1.5 saniyede tamamlanır)
    }

    /**
     * Acil durdurma (motor güvenliği)
     */
    acilDurdur() {
        if (this.animasyonId) {
            clearInterval(this.animasyonId);
            this.animasyonId = null;
        }

        if (this.yuzde > 50) {
            this.durum = PERDE_DURUMU.ACIK;
        } else {
            this.durum = PERDE_DURUMU.KAPALI;
        }

        console.log("🛑 Acil durdurma! Perde konumu: %" + this.yuzde);

        this.olayTetikle('durumDegisti', {
            durum: this.durum,
            yuzde: this.yuzde,
            islem: 'durduruldu'
        });
    }

    /**
     * Mevcut durumu al
     * @returns {object} Perde durumu
     */
    durumAl() {
        return {
            durum: this.durum,
            yuzde: this.yuzde,
            durumMetni: this.durumMetniAl()
        };
    }

    /**
     * Durum metnini al
     * @returns {string} Okunabilir durum metni
     */
    durumMetniAl() {
        switch (this.durum) {
            case PERDE_DURUMU.ACIK:
                return "Açık";
            case PERDE_DURUMU.KAPALI:
                return "Kapalı";
            case PERDE_DURUMU.HAREKET_EDIYOR:
                return `Hareket ediyor (%${this.yuzde})`;
            default:
                return "Bilinmiyor";
        }
    }
}

// Singleton instance
const motorluPerde = new MotorluPerde();

// Modül dışa aktarımı
window.MotorluPerde = MotorluPerde;
window.motorluPerde = motorluPerde;
window.PERDE_DURUMU = PERDE_DURUMU;

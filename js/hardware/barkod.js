/**
 * Barkod Okuyucu Simülasyon Modülü
 * 
 * Bu modül, fiziksel barkod okuyucunun davranışını simüle eder.
 * IoT sisteminin fiziksel katmanını temsil eder.
 * 
 * Özellikler:
 * - Örnek Türk ürün veritabanı
 * - Rastgele barkod tarama simülasyonu
 * - Manuel barkod girişi
 * - Olay tabanlı veri aktarımı
 */

// Örnek Türk ürün veritabanı
const URUN_VERITABANI = {
    "8690504012345": {
        isim: "Süt",
        kategori: "sut_urunleri",
        anahtar: "sut",
        raf_omru: 7 // gün
    },
    "8690504023456": {
        isim: "Yoğurt",
        kategori: "sut_urunleri",
        anahtar: "yogurt",
        raf_omru: 14
    },
    "8690504034567": {
        isim: "Beyaz Peynir",
        kategori: "sut_urunleri",
        anahtar: "beyaz_peynir",
        raf_omru: 21
    },
    "8690504045678": {
        isim: "Kaşar Peyniri",
        kategori: "sut_urunleri",
        anahtar: "kasar_peyniri",
        raf_omru: 30
    },
    "8690504056789": {
        isim: "Tereyağı",
        kategori: "sut_urunleri",
        anahtar: "tereyagi",
        raf_omru: 60
    },
    "8690504067890": {
        isim: "Yumurta (10'lu)",
        kategori: "protein",
        anahtar: "yumurta",
        raf_omru: 21
    },
    "8690504078901": {
        isim: "Krema",
        kategori: "sut_urunleri",
        anahtar: "krema",
        raf_omru: 14
    },
    "8690504089012": {
        isim: "Jambon",
        kategori: "et_urunleri",
        anahtar: "jambon",
        raf_omru: 10
    },
    "8690504090123": {
        isim: "Elma (kg)",
        kategori: "meyve",
        anahtar: "elma",
        raf_omru: 14
    },
    "8690504101234": {
        isim: "Portakal (kg)",
        kategori: "meyve",
        anahtar: "portakal",
        raf_omru: 21
    },
    "8690504112345": {
        isim: "Havuç",
        kategori: "sebze",
        anahtar: "havuc",
        raf_omru: 14
    },
    "8690504123456": {
        isim: "Muz",
        kategori: "meyve",
        anahtar: "muz",
        raf_omru: 5
    }
};

/**
 * Barkod Okuyucu Sınıfı
 * Fiziksel sensörün yazılım simülasyonu
 */
class BarkodOkuyucu {
    constructor() {
        this.aktif = true;
        this.sonTarama = null;
        this.olayDinleyiciler = {
            tarama: [],
            hata: []
        };
        
        console.log("📱 Barkod okuyucu başlatıldı.");
    }
    
    /**
     * Olay dinleyicisi ekle
     * @param {string} olayTipi - 'tarama' veya 'hata'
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
     * Veritabanından rastgele bir ürün tara (simülasyon)
     * @returns {object|null} Taranan ürün bilgisi
     */
    rastgeleTara() {
        if (!this.aktif) {
            this.olayTetikle('hata', { mesaj: "Barkod okuyucu aktif değil!" });
            return null;
        }
        
        const barkodlar = Object.keys(URUN_VERITABANI);
        const rastgeleBarkod = barkodlar[Math.floor(Math.random() * barkodlar.length)];
        
        return this.barkodTara(rastgeleBarkod);
    }
    
    /**
     * Belirli bir barkodu tara
     * @param {string} barkod - Taranacak barkod numarası
     * @returns {object|null} Ürün bilgisi
     */
    barkodTara(barkod) {
        if (!this.aktif) {
            this.olayTetikle('hata', { mesaj: "Barkod okuyucu aktif değil!" });
            return null;
        }
        
        // Barkod tarama gecikmesi simülasyonu (gerçek cihaz davranışı)
        console.log(`🔍 Barkod taranıyor: ${barkod}`);
        
        const urun = URUN_VERITABANI[barkod];
        
        if (urun) {
            // Bugünün tarihini al
            const bugun = new Date();
            
            // Son kullanma tarihini hesapla (TETT)
            const sonKullanma = new Date(bugun);
            sonKullanma.setDate(sonKullanma.getDate() + urun.raf_omru);
            
            const taramaVerisi = {
                barkod: barkod,
                isim: urun.isim,
                kategori: urun.kategori,
                anahtar: urun.anahtar,
                eklenmeTarihi: bugun.toISOString(),
                sonKullanmaTarihi: sonKullanma.toISOString(),
                rafOmru: urun.raf_omru,
                kalanGun: urun.raf_omru,
                taramaZamani: Date.now()
            };
            
            this.sonTarama = taramaVerisi;
            
            console.log(`✅ Ürün bulundu: ${urun.isim}`);
            console.log(`📅 Son kullanma tarihi: ${sonKullanma.toLocaleDateString('tr-TR')}`);
            
            // IoT veri akışı: Fiziksel → Dijital
            this.olayTetikle('tarama', taramaVerisi);
            
            return taramaVerisi;
        } else {
            const hata = {
                mesaj: `Barkod veritabanında bulunamadı: ${barkod}`,
                barkod: barkod
            };
            
            console.warn(`⚠️ ${hata.mesaj}`);
            this.olayTetikle('hata', hata);
            
            return null;
        }
    }
    
    /**
     * Manuel ürün girişi (barkod olmayan ürünler için)
     * @param {string} isim - Ürün adı
     * @param {number} rafOmru - Raf ömrü (gün)
     * @returns {object} Oluşturulan ürün verisi
     */
    manuelGiris(isim, rafOmru) {
        const bugun = new Date();
        const sonKullanma = new Date(bugun);
        sonKullanma.setDate(sonKullanma.getDate() + rafOmru);
        
        // Benzersiz barkod oluştur (manuel girişler için)
        const manuelBarkod = `MANUEL_${Date.now()}`;
        
        const urunVerisi = {
            barkod: manuelBarkod,
            isim: isim,
            kategori: "diger",
            anahtar: isim.toLowerCase().replace(/\s+/g, '_'),
            eklenmeTarihi: bugun.toISOString(),
            sonKullanmaTarihi: sonKullanma.toISOString(),
            rafOmru: rafOmru,
            kalanGun: rafOmru,
            taramaZamani: Date.now()
        };
        
        console.log(`✏️ Manuel ürün girişi: ${isim}`);
        
        this.olayTetikle('tarama', urunVerisi);
        
        return urunVerisi;
    }
    
    /**
     * Okuyucuyu aktif/pasif yap
     * @param {boolean} durum - Yeni durum
     */
    durumAyarla(durum) {
        this.aktif = durum;
        console.log(`📱 Barkod okuyucu: ${durum ? 'AKTİF' : 'PASİF'}`);
    }
    
    /**
     * Mevcut ürün veritabanını döndür
     * @returns {object} Ürün veritabanı
     */
    veritabaniGetir() {
        return URUN_VERITABANI;
    }
}

// Singleton instance
const barkodOkuyucu = new BarkodOkuyucu();

// Modül dışa aktarımı
window.BarkodOkuyucu = BarkodOkuyucu;
window.barkodOkuyucu = barkodOkuyucu;

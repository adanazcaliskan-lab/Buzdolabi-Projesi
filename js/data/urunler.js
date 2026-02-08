/**
 * Ürün Veri Modeli Modülü
 * 
 * Bu modül, buzdolabındaki ürünlerin veri yapısını tanımlar.
 * Tüm ürün işlemleri bu sınıf üzerinden gerçekleştirilir.
 */

/**
 * Ürün Sınıfı
 * Her ürünün sahip olduğu özellikleri ve hesaplamaları içerir
 */
class Urun {
    /**
     * Yeni ürün oluştur
     * @param {object} veri - Ürün verisi
     */
    constructor(veri) {
        this.id = veri.id || Date.now().toString();
        this.barkod = veri.barkod;
        this.isim = veri.isim;
        this.kategori = veri.kategori || 'diger';
        this.anahtar = veri.anahtar || veri.isim.toLowerCase().replace(/\s+/g, '_');
        this.eklenmeTarihi = new Date(veri.eklenmeTarihi || new Date());
        this.sonKullanmaTarihi = new Date(veri.sonKullanmaTarihi);
        this.rafOmru = veri.rafOmru || 7;
        this.miktar = veri.miktar || 1;
        this.birim = veri.birim || 'adet';
        this.notlar = veri.notlar || '';
    }

    /**
     * Kalan gün sayısını hesapla
     * @returns {number} Kalan gün sayısı (negatif olabilir)
     */
    kalanGunHesapla() {
        const bugun = new Date();
        bugun.setHours(0, 0, 0, 0);

        const sonKullanma = new Date(this.sonKullanmaTarihi);
        sonKullanma.setHours(0, 0, 0, 0);

        const farkMs = sonKullanma - bugun;
        const farkGun = Math.ceil(farkMs / (1000 * 60 * 60 * 24));

        return farkGun;
    }

    /**
     * Ürünün kritik durumda olup olmadığını kontrol et
     * @param {number} esik - Kritik eşik değeri (varsayılan: 3 gün)
     * @returns {boolean}
     */
    kritikMi(esik = 3) {
        return this.kalanGunHesapla() <= esik;
    }

    /**
     * Ürünün tarihi geçmiş mi kontrol et
     * @returns {boolean}
     */
    tarihiGecmisMi() {
        return this.kalanGunHesapla() < 0;
    }

    /**
     * Ürün durumunu metin olarak al
     * @returns {string} Durum metni
     */
    durumMetni() {
        const kalanGun = this.kalanGunHesapla();

        if (kalanGun < 0) {
            return `⛔ Tarihi ${Math.abs(kalanGun)} gün önce geçti!`;
        } else if (kalanGun === 0) {
            return "⚠️ Bugün son kullanma tarihi!";
        } else if (kalanGun <= 3) {
            return `🟠 ${kalanGun} gün kaldı - Kritik!`;
        } else if (kalanGun <= 7) {
            return `🟡 ${kalanGun} gün kaldı`;
        } else {
            return `🟢 ${kalanGun} gün kaldı`;
        }
    }

    /**
     * Durum rengini al (CSS sınıfı için)
     * @returns {string} Renk sınıfı
     */
    durumRengi() {
        const kalanGun = this.kalanGunHesapla();

        if (kalanGun < 0) {
            return 'durum-gecmis';
        } else if (kalanGun <= 3) {
            return 'durum-kritik';
        } else if (kalanGun <= 7) {
            return 'durum-uyari';
        } else {
            return 'durum-iyi';
        }
    }

    /**
     * Ürünü JSON formatında al
     * @returns {object} JSON uyumlu nesne
     */
    toJSON() {
        return {
            id: this.id,
            barkod: this.barkod,
            isim: this.isim,
            kategori: this.kategori,
            anahtar: this.anahtar,
            eklenmeTarihi: this.eklenmeTarihi.toISOString(),
            sonKullanmaTarihi: this.sonKullanmaTarihi.toISOString(),
            rafOmru: this.rafOmru,
            miktar: this.miktar,
            birim: this.birim,
            notlar: this.notlar
        };
    }

    /**
     * Tarihleri okunabilir formatta al
     * @returns {object} Formatlanmış tarihler
     */
    formatliTarihler() {
        const ayarlar = {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        };

        return {
            eklenmeTarihi: this.eklenmeTarihi.toLocaleDateString('tr-TR', ayarlar),
            sonKullanmaTarihi: this.sonKullanmaTarihi.toLocaleDateString('tr-TR', ayarlar)
        };
    }
}

/**
 * Kategori tanımları (Türkçe)
 */
const KATEGORILER = {
    sut_urunleri: {
        isim: "Süt Ürünleri",
        ikon: "🥛"
    },
    et_urunleri: {
        isim: "Et Ürünleri",
        ikon: "🥩"
    },
    meyve: {
        isim: "Meyve",
        ikon: "🍎"
    },
    sebze: {
        isim: "Sebze",
        ikon: "🥕"
    },
    icecek: {
        isim: "İçecek",
        ikon: "🥤"
    },
    protein: {
        isim: "Protein",
        ikon: "🥚"
    },
    diger: {
        isim: "Diğer",
        ikon: "📦"
    }
};

// Modül dışa aktarımı
window.Urun = Urun;
window.KATEGORILER = KATEGORILER;

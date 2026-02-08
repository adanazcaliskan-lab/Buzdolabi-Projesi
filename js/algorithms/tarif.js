/**
 * Akıllı Tarif Öneri Modülü
 * 
 * Bu modül, kural tabanlı bir öneri motoru kullanarak
 * buzdolabındaki ürünlere uygun sağlıklı tarifleri önerir.
 * 
 * Amaç: Gıda israfını azaltmak ve zamanında tüketimi teşvik etmek
 */

/**
 * Tarif Öneri Motoru Sınıfı
 */
class TarifOneriMotoru {
    constructor() {
        this.tarifler = [];
        this.tariflerYuklendi = false;

        console.log("🍳 Tarif öneri motoru başlatıldı.");

        // Tarifleri yükle
        this.tarifleriYukle();
    }

    /**
     * Tarifleri JSON dosyasından yükle
     */
    async tarifleriYukle() {
        try {
            const yanit = await fetch('data/tarifler.json');
            const veri = await yanit.json();
            this.tarifler = veri.tarifler;
            this.tariflerYuklendi = true;

            console.log(`📖 ${this.tarifler.length} tarif yüklendi.`);
        } catch (hata) {
            console.warn("⚠️ Tarif dosyası yüklenemedi, varsayılan tarifler kullanılacak.");
            this.varsayilanTarifleriYukle();
        }
    }

    /**
     * Varsayılan tarifleri yükle (dosya erişilemiyor ise)
     */
    varsayilanTarifleriYukle() {
        this.tarifler = [
            {
                id: 1,
                isim: "Probiyotik Yoğurt Kasesi",
                malzemeler: ["yogurt"],
                ek_malzemeler: ["yulaf", "yaban mersini", "bal"],
                aciklama: "Sağlıklı bir kahvaltı için yoğurdu yulaf ve meyvelerle karıştırın.",
                hazirlanma_suresi: "5 dakika",
                kalori: 180,
                kategori: "kahvalti"
            },
            {
                id: 2,
                isim: "Taze Peynirli Salata",
                malzemeler: ["beyaz_peynir"],
                ek_malzemeler: ["domates", "salatalık", "zeytinyağı"],
                aciklama: "Hafif ve besleyici bir öğle yemeği için ideal.",
                hazirlanma_suresi: "10 dakika",
                kalori: 220,
                kategori: "salata"
            },
            {
                id: 3,
                isim: "Süt Smoothie",
                malzemeler: ["sut"],
                ek_malzemeler: ["muz", "çilek", "bal"],
                aciklama: "Enerji dolu bir içecek için süt ve meyveleri blenderda karıştırın.",
                hazirlanma_suresi: "3 dakika",
                kalori: 150,
                kategori: "icecek"
            },
            {
                id: 4,
                isim: "Omlet",
                malzemeler: ["yumurta"],
                ek_malzemeler: ["peynir", "maydanoz", "domates"],
                aciklama: "Protein açısından zengin, doyurucu bir kahvaltı.",
                hazirlanma_suresi: "8 dakika",
                kalori: 280,
                kategori: "kahvalti"
            },
            {
                id: 5,
                isim: "Ayran",
                malzemeler: ["yogurt"],
                ek_malzemeler: ["su", "tuz"],
                aciklama: "Geleneksel Türk içeceği, serinletici ve sağlıklı.",
                hazirlanma_suresi: "2 dakika",
                kalori: 60,
                kategori: "icecek"
            }
        ];

        this.tariflerYuklendi = true;
        console.log(`📖 ${this.tarifler.length} varsayılan tarif yüklendi.`);
    }

    /**
     * Ürüne uygun tarifleri bul
     * @param {Urun} urun - Ürün nesnesi
     * @returns {Array} Uygun tarifler listesi
     */
    urunIcinTarifBul(urun) {
        if (!this.tariflerYuklendi) {
            console.warn("⚠️ Tarifler henüz yüklenmedi.");
            return [];
        }

        const uygunTarifler = this.tarifler.filter(tarif => {
            return tarif.malzemeler.some(malzeme =>
                malzeme === urun.anahtar ||
                urun.isim.toLowerCase().includes(malzeme) ||
                malzeme.includes(urun.anahtar)
            );
        });

        return uygunTarifler;
    }

    /**
     * Kritik ürünler için toplu öneri getir
     * @param {Array} kritikUrunler - Kritik durumda olan ürünler
     * @returns {Array} Öneri listesi
     */
    kritikUrunlerIcinOneriler(kritikUrunler) {
        const oneriler = [];

        kritikUrunler.forEach(kritikVeri => {
            const urun = kritikVeri.urun;
            const tarifler = this.urunIcinTarifBul(urun);

            if (tarifler.length > 0) {
                oneriler.push({
                    urun: urun,
                    kalanGun: kritikVeri.kalanGun,
                    onerilenTarifler: tarifler,
                    oncelikliTarif: tarifler[0] // İlk tarifi öner
                });
            } else {
                // Tarif bulunamadı, genel öneri
                oneriler.push({
                    urun: urun,
                    kalanGun: kritikVeri.kalanGun,
                    onerilenTarifler: [],
                    oncelikliTarif: null,
                    genelOneri: this.genelOneriOlustur(urun)
                });
            }
        });

        return oneriler;
    }

    /**
     * Tarif bulunamazsa genel öneri oluştur
     * @param {Urun} urun - Ürün nesnesi
     * @returns {string}
     */
    genelOneriOlustur(urun) {
        const kategoriOnerileri = {
            sut_urunleri: `${urun.isim} ürününü smoothie veya kahvaltıda kullanabilirsiniz.`,
            et_urunleri: `${urun.isim} ürününü ızgara veya haşlama olarak tüketebilirsiniz.`,
            meyve: `${urun.isim} taze olarak veya meyveli salata olarak tüketilebilir.`,
            sebze: `${urun.isim} çorba veya salatada değerlendirilebilir.`,
            protein: `${urun.isim} kahvaltıda veya ara öğünde tüketilebilir.`,
            diger: `${urun.isim} ürününü en kısa sürede tüketmenizi öneririz.`
        };

        return kategoriOnerileri[urun.kategori] || kategoriOnerileri.diger;
    }

    /**
     * Bildirim metni oluştur (ürün + tarif)
     * @param {object} oneri - Öneri nesnesi
     * @returns {string}
     */
    bildirimMetniOlustur(oneri) {
        let metin = `🔔 ÜRÜN UYARISI\n`;
        metin += `━━━━━━━━━━━━━━━━\n\n`;
        metin += `📦 Ürün: ${oneri.urun.isim}\n`;

        if (oneri.kalanGun < 0) {
            metin += `⛔ Tarihi ${Math.abs(oneri.kalanGun)} gün önce geçti!\n\n`;
        } else if (oneri.kalanGun === 0) {
            metin += `⚠️ Bugün son kullanma tarihi!\n\n`;
        } else {
            metin += `⏳ Kalan: ${oneri.kalanGun} gün\n\n`;
        }

        if (oneri.oncelikliTarif) {
            metin += `🍳 ÖNERİLEN TARİF:\n`;
            metin += `${oneri.oncelikliTarif.isim}\n\n`;
            metin += `📝 ${oneri.oncelikliTarif.aciklama}\n`;
            metin += `⏱️ Hazırlama: ${oneri.oncelikliTarif.hazirlanma_suresi}\n`;
            metin += `🔥 Kalori: ${oneri.oncelikliTarif.kalori} kcal\n`;
        } else if (oneri.genelOneri) {
            metin += `💡 ÖNERİ:\n`;
            metin += `${oneri.genelOneri}\n`;
        }

        return metin;
    }

    /**
     * Kategoriye göre tarifleri filtrele
     * @param {string} kategori - Tarif kategorisi
     * @returns {Array}
     */
    kategoriyeGoreTarifler(kategori) {
        return this.tarifler.filter(t => t.kategori === kategori);
    }

    /**
     * Tüm tarifleri al
     * @returns {Array}
     */
    tumTarifler() {
        return [...this.tarifler];
    }

    /**
     * Yeni tarif ekle
     * @param {object} tarif - Tarif verisi
     */
    tarifEkle(tarif) {
        tarif.id = Date.now();
        this.tarifler.push(tarif);
        console.log(`➕ Yeni tarif eklendi: ${tarif.isim}`);
    }

    /**
     * Rastgele bir tarif öner
     * @returns {object|null}
     */
    rastgeleTarif() {
        if (this.tarifler.length === 0) return null;

        const index = Math.floor(Math.random() * this.tarifler.length);
        return this.tarifler[index];
    }
}

// Singleton instance
const tarifOneriMotoru = new TarifOneriMotoru();

// Modül dışa aktarımı
window.TarifOneriMotoru = TarifOneriMotoru;
window.tarifOneriMotoru = tarifOneriMotoru;

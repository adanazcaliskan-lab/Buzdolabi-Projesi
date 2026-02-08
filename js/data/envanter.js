/**
 * Envanter Yönetim Modülü
 * 
 * Bu modül, buzdolabındaki tüm ürünlerin
 * ekleme, silme, güncelleme ve sorgulama işlemlerini yönetir.
 * 
 * LocalStorage kullanarak veri kalıcılığı sağlar.
 */

/**
 * Envanter Yöneticisi Sınıfı
 */
class EnvanterYoneticisi {
    constructor() {
        this.depolamaAnahtari = 'buzdolabi_envanter';
        this.urunler = [];

        this.olayDinleyiciler = {
            urunEklendi: [],
            urunSilindi: [],
            urunGuncellendi: [],
            envanterDegisti: []
        };

        // LocalStorage'dan verileri yükle
        this.yukle();

        console.log("📋 Envanter yöneticisi başlatıldı.");
        console.log(`📦 Toplam ${this.urunler.length} ürün yüklendi.`);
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
     * LocalStorage'dan envanter verilerini yükle
     */
    yukle() {
        try {
            const kayitliVeri = localStorage.getItem(this.depolamaAnahtari);

            if (kayitliVeri) {
                const urunVerileri = JSON.parse(kayitliVeri);
                this.urunler = urunVerileri.map(veri => new Urun(veri));
            }
        } catch (hata) {
            console.error("❌ Envanter yükleme hatası:", hata);
            this.urunler = [];
        }
    }

    /**
     * Envanter verilerini LocalStorage'a kaydet
     */
    kaydet() {
        try {
            const urunVerileri = this.urunler.map(urun => urun.toJSON());
            localStorage.setItem(this.depolamaAnahtari, JSON.stringify(urunVerileri));
            console.log("💾 Envanter kaydedildi.");
        } catch (hata) {
            console.error("❌ Envanter kaydetme hatası:", hata);
        }
    }

    /**
     * Yeni ürün ekle
     * @param {object} urunVerisi - Ürün verisi
     * @returns {Urun} Eklenen ürün
     */
    urunEkle(urunVerisi) {
        const yeniUrun = new Urun(urunVerisi);
        this.urunler.push(yeniUrun);
        this.kaydet();

        console.log(`➕ Yeni ürün eklendi: ${yeniUrun.isim}`);

        this.olayTetikle('urunEklendi', yeniUrun);
        this.olayTetikle('envanterDegisti', { tip: 'ekleme', urun: yeniUrun });

        return yeniUrun;
    }

    /**
     * Ürün sil
     * @param {string} urunId - Silinecek ürünün ID'si
     * @returns {boolean} Başarılı olursa true
     */
    urunSil(urunId) {
        const index = this.urunler.findIndex(u => u.id === urunId);

        if (index !== -1) {
            const silinenUrun = this.urunler.splice(index, 1)[0];
            this.kaydet();

            console.log(`🗑️ Ürün silindi: ${silinenUrun.isim}`);

            this.olayTetikle('urunSilindi', silinenUrun);
            this.olayTetikle('envanterDegisti', { tip: 'silme', urun: silinenUrun });

            return true;
        }

        console.warn(`⚠️ Ürün bulunamadı: ${urunId}`);
        return false;
    }

    /**
     * Ürün güncelle
     * @param {string} urunId - Güncellenecek ürünün ID'si
     * @param {object} guncelVeri - Güncellenecek alanlar
     * @returns {Urun|null} Güncellenen ürün
     */
    urunGuncelle(urunId, guncelVeri) {
        const urun = this.urunler.find(u => u.id === urunId);

        if (urun) {
            Object.keys(guncelVeri).forEach(anahtar => {
                if (urun.hasOwnProperty(anahtar)) {
                    if (anahtar === 'eklenmeTarihi' || anahtar === 'sonKullanmaTarihi') {
                        urun[anahtar] = new Date(guncelVeri[anahtar]);
                    } else {
                        urun[anahtar] = guncelVeri[anahtar];
                    }
                }
            });

            this.kaydet();

            console.log(`♻️ Ürün güncellendi: ${urun.isim}`);

            this.olayTetikle('urunGuncellendi', urun);
            this.olayTetikle('envanterDegisti', { tip: 'guncelleme', urun: urun });

            return urun;
        }

        console.warn(`⚠️ Güncellenecek ürün bulunamadı: ${urunId}`);
        return null;
    }

    /**
     * ID ile ürün bul
     * @param {string} urunId - Aranacak ID
     * @returns {Urun|undefined}
     */
    urunBul(urunId) {
        return this.urunler.find(u => u.id === urunId);
    }

    /**
     * Tüm ürünleri al
     * @returns {Urun[]} Ürün listesi
     */
    tumUrunler() {
        return [...this.urunler];
    }

    /**
     * Kategoriye göre ürünleri filtrele
     * @param {string} kategori - Kategori anahtarı
     * @returns {Urun[]}
     */
    kategoriyeGore(kategori) {
        return this.urunler.filter(u => u.kategori === kategori);
    }

    /**
     * Kritik ürünleri al (son kullanma tarihi yaklaşanlar)
     * @param {number} esik - Kritik eşik değeri (gün)
     * @returns {Urun[]}
     */
    kritikUrunler(esik = 3) {
        return this.urunler.filter(u => u.kritikMi(esik));
    }

    /**
     * Tarihi geçmiş ürünleri al
     * @returns {Urun[]}
     */
    tarihiGecmisUrunler() {
        return this.urunler.filter(u => u.tarihiGecmisMi());
    }

    /**
     * Ürünleri son kullanma tarihine göre sırala
     * @param {boolean} artan - Artan sıralama (yakın tarihler önce)
     * @returns {Urun[]}
     */
    tariheGoreSirala(artan = true) {
        return [...this.urunler].sort((a, b) => {
            const fark = a.sonKullanmaTarihi - b.sonKullanmaTarihi;
            return artan ? fark : -fark;
        });
    }

    /**
     * Envanter istatistiklerini al
     * @returns {object}
     */
    istatistikler() {
        const kritikler = this.kritikUrunler();
        const gecmisler = this.tarihiGecmisUrunler();

        const kategoriDagilimi = {};
        this.urunler.forEach(urun => {
            kategoriDagilimi[urun.kategori] = (kategoriDagilimi[urun.kategori] || 0) + 1;
        });

        return {
            toplamUrun: this.urunler.length,
            kritikUrunSayisi: kritikler.length,
            tarihiGecmisSayisi: gecmisler.length,
            saglikliUrunSayisi: this.urunler.length - kritikler.length - gecmisler.length,
            kategoriDagilimi: kategoriDagilimi
        };
    }

    /**
     * Tüm envanteri temizle
     */
    temizle() {
        this.urunler = [];
        this.kaydet();

        console.log("🧹 Envanter temizlendi.");

        this.olayTetikle('envanterDegisti', { tip: 'temizleme' });
    }

    /**
     * Demo verileri yükle (test amaçlı)
     */
    demoVerileriYukle() {
        const bugun = new Date();

        const demoUrunler = [
            {
                barkod: "DEMO001",
                isim: "Süt",
                kategori: "sut_urunleri",
                anahtar: "sut",
                sonKullanmaTarihi: new Date(bugun.getTime() + 2 * 24 * 60 * 60 * 1000), // 2 gün sonra
                rafOmru: 7
            },
            {
                barkod: "DEMO002",
                isim: "Yoğurt",
                kategori: "sut_urunleri",
                anahtar: "yogurt",
                sonKullanmaTarihi: new Date(bugun.getTime() + 5 * 24 * 60 * 60 * 1000), // 5 gün sonra
                rafOmru: 14
            },
            {
                barkod: "DEMO003",
                isim: "Peynir",
                kategori: "sut_urunleri",
                anahtar: "beyaz_peynir",
                sonKullanmaTarihi: new Date(bugun.getTime() + 10 * 24 * 60 * 60 * 1000), // 10 gün sonra
                rafOmru: 21
            },
            {
                barkod: "DEMO004",
                isim: "Yumurta",
                kategori: "protein",
                anahtar: "yumurta",
                sonKullanmaTarihi: new Date(bugun.getTime() + 1 * 24 * 60 * 60 * 1000), // 1 gün sonra (kritik!)
                rafOmru: 21
            },
            {
                barkod: "DEMO005",
                isim: "Elma",
                kategori: "meyve",
                anahtar: "elma",
                sonKullanmaTarihi: new Date(bugun.getTime() - 1 * 24 * 60 * 60 * 1000), // Dün (tarihi geçmiş!)
                rafOmru: 14
            }
        ];

        demoUrunler.forEach(urunVerisi => {
            urunVerisi.eklenmeTarihi = new Date();
            this.urunEkle(urunVerisi);
        });

        console.log("📦 Demo verileri yüklendi.");
    }
}

// Singleton instance
const envanterYoneticisi = new EnvanterYoneticisi();

// Modül dışa aktarımı
window.EnvanterYoneticisi = EnvanterYoneticisi;
window.envanterYoneticisi = envanterYoneticisi;

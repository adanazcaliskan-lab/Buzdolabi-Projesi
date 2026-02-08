/**
 * Mobil Arayüz Simülasyon Modülü
 * 
 * Bu modül, kullanıcının cep telefonunda göreceği
 * bildirimleri ve arayüzü simüle eder.
 * 
 * IoT Kablosuz İletişim Simülasyonu
 */

/**
 * Mobil Arayüz Sınıfı
 */
class MobilArayuz {
    constructor() {
        this.bildirimler = [];
        this.bildirimSayaci = 0;

        console.log("📱 Mobil arayüz başlatıldı.");
    }

    /**
     * Arayüzü başlat
     */
    baslat() {
        this.bildirimListesi = document.getElementById('mobil-bildirimler');
        this.bildirimSayisi = document.getElementById('bildirim-sayisi');
        this.tarifOneriAlani = document.getElementById('mobil-tarifler');
        this.baglantiDurumu = document.getElementById('baglanti-durumu');

        // Bağlantı durumunu göster
        this.baglantiDurumuGoster(true);

        // Tazelik izleyici olaylarını dinle
        tazelikIzleyici.olayDinle('kontrolTamamlandi', (sonuclar) => {
            this.kontrolSonuclariniIsle(sonuclar);
        });

        console.log("✅ Mobil arayüz hazır.");
    }

    /**
     * Bağlantı durumunu göster
     * @param {boolean} bagli - Bağlantı durumu
     */
    baglantiDurumuGoster(bagli) {
        if (this.baglantiDurumu) {
            if (bagli) {
                this.baglantiDurumu.innerHTML = `
                    <span class="bagli">📶 Bağlı</span>
                    <span class="alt-metin">Buzdolabı ile iletişim kuruldu</span>
                `;
            } else {
                this.baglantiDurumu.innerHTML = `
                    <span class="bagli-degil">📵 Bağlantı Yok</span>
                    <span class="alt-metin">Buzdolabı ile bağlantı kurulamıyor</span>
                `;
            }
        }
    }

    /**
     * Kontrol sonuçlarını işle ve bildirimleri oluştur
     * @param {object} sonuclar - Tazelik kontrolü sonuçları
     */
    kontrolSonuclariniIsle(sonuclar) {
        // Tarihi geçmiş ürünler için bildirim
        if (sonuclar.tarihiGecmisUrunler.length > 0) {
            this.tehlikeBildirimiEkle(sonuclar.tarihiGecmisUrunler);
        }

        // Kritik ürünler için bildirim
        if (sonuclar.kritikUrunler.length > 0) {
            const oneriler = tarifOneriMotoru.kritikUrunlerIcinOneriler(sonuclar.kritikUrunler);
            this.bildirimleriGoster(oneriler);
        }

        // Bildirim sayısını güncelle
        this.bildirimSayisiGuncelle();
    }

    /**
     * Bildirimleri göster
     * @param {Array} oneriler - Öneri listesi
     */
    bildirimleriGoster(oneriler) {
        if (!this.bildirimListesi) return;

        oneriler.forEach(oneri => {
            // Aynı ürün için bildirim var mı kontrol et
            const mevcutBildirim = this.bildirimler.find(b => b.urunId === oneri.urun.id);
            if (mevcutBildirim) return; // Zaten var, tekrar ekleme

            this.bildirimSayaci++;

            const bildirimVerisi = {
                id: this.bildirimSayaci,
                urunId: oneri.urun.id,
                urunIsmi: oneri.urun.isim,
                kalanGun: oneri.kalanGun,
                tarif: oneri.oncelikliTarif,
                genelOneri: oneri.genelOneri,
                zaman: new Date(),
                okundu: false
            };

            this.bildirimler.unshift(bildirimVerisi);

            // Bildirim animasyonu
            this.bildirimAnimasyonu();
        });

        this.bildirimListesiGuncelle();
    }

    /**
     * Tehlike bildirimi ekle (tarihi geçmiş)
     * @param {Array} gecmisUrunler - Tarihi geçmiş ürün listesi
     */
    tehlikeBildirimiEkle(gecmisUrunler) {
        gecmisUrunler.forEach(g => {
            // Aynı ürün için bildirim var mı kontrol et
            const mevcutBildirim = this.bildirimler.find(b => b.urunId === g.urun.id);
            if (mevcutBildirim) return;

            this.bildirimSayaci++;

            const bildirimVerisi = {
                id: this.bildirimSayaci,
                urunId: g.urun.id,
                urunIsmi: g.urun.isim,
                kalanGun: g.kalanGun,
                tehlike: true,
                zaman: new Date(),
                okundu: false
            };

            this.bildirimler.unshift(bildirimVerisi);
        });

        this.bildirimListesiGuncelle();
    }

    /**
     * Bildirim listesini güncelle
     */
    bildirimListesiGuncelle() {
        if (!this.bildirimListesi) return;

        if (this.bildirimler.length === 0) {
            this.bildirimListesi.innerHTML = `
                <div class="bos-bildirim">
                    <span class="ikon">🔔</span>
                    <p>Henüz bildirim yok</p>
                </div>
            `;
            return;
        }

        let html = '';

        this.bildirimler.slice(0, 10).forEach(bildirim => { // Son 10 bildirim
            const zamanMetni = this.zamanFarkiHesapla(bildirim.zaman);

            if (bildirim.tehlike) {
                html += `
                    <div class="mobil-bildirim tehlike ${bildirim.okundu ? 'okundu' : ''}" 
                         onclick="mobilArayuz.bildirimOku(${bildirim.id})">
                        <div class="bildirim-ikon">⛔</div>
                        <div class="bildirim-icerik">
                            <div class="bildirim-baslik">${bildirim.urunIsmi}</div>
                            <div class="bildirim-mesaj">
                                Tarihi ${Math.abs(bildirim.kalanGun)} gün önce geçti! Bu ürünü tüketmeyin.
                            </div>
                            <div class="bildirim-zaman">${zamanMetni}</div>
                        </div>
                    </div>
                `;
            } else {
                html += `
                    <div class="mobil-bildirim uyari ${bildirim.okundu ? 'okundu' : ''}"
                         onclick="mobilArayuz.bildirimOku(${bildirim.id})">
                        <div class="bildirim-ikon">⚠️</div>
                        <div class="bildirim-icerik">
                            <div class="bildirim-baslik">${bildirim.urunIsmi}</div>
                            <div class="bildirim-mesaj">
                                ${bildirim.kalanGun} gün kaldı
                                ${bildirim.tarif ? `<br>🍳 Öneri: ${bildirim.tarif.isim}` : ''}
                            </div>
                            <div class="bildirim-zaman">${zamanMetni}</div>
                        </div>
                    </div>
                `;
            }
        });

        this.bildirimListesi.innerHTML = html;
        this.bildirimSayisiGuncelle();
    }

    /**
     * Bildirim sayısını güncelle
     */
    bildirimSayisiGuncelle() {
        if (this.bildirimSayisi) {
            const okunmamis = this.bildirimler.filter(b => !b.okundu).length;

            if (okunmamis > 0) {
                this.bildirimSayisi.textContent = okunmamis;
                this.bildirimSayisi.classList.add('goster');
            } else {
                this.bildirimSayisi.classList.remove('goster');
            }
        }
    }

    /**
     * Bildirimi okundu olarak işaretle
     * @param {number} bildirimId - Bildirim ID'si
     */
    bildirimOku(bildirimId) {
        const bildirim = this.bildirimler.find(b => b.id === bildirimId);
        if (bildirim) {
            bildirim.okundu = true;
            this.bildirimListesiGuncelle();

            // Tarif detayını göster
            if (bildirim.tarif) {
                this.tarifDetayGoster(bildirim.tarif);
            }
        }
    }

    /**
     * Tarif detayını göster
     * @param {object} tarif - Tarif nesnesi
     */
    tarifDetayGoster(tarif) {
        if (!this.tarifOneriAlani) return;

        this.tarifOneriAlani.innerHTML = `
            <div class="tarif-detay-kart">
                <h3>🍳 ${tarif.isim}</h3>
                <p class="aciklama">${tarif.aciklama}</p>
                
                <div class="tarif-bilgiler">
                    <div class="bilgi">
                        <span class="etiket">⏱️ Süre</span>
                        <span class="deger">${tarif.hazirlanma_suresi}</span>
                    </div>
                    <div class="bilgi">
                        <span class="etiket">🔥 Kalori</span>
                        <span class="deger">${tarif.kalori} kcal</span>
                    </div>
                </div>
                
                <div class="malzeme-listesi">
                    <h4>📝 Ek Malzemeler:</h4>
                    <ul>
                        ${tarif.ek_malzemeler.map(m => `<li>${m}</li>`).join('')}
                    </ul>
                </div>
            </div>
        `;
    }

    /**
     * Zaman farkını hesapla
     * @param {Date} zaman - Bildirim zamanı
     * @returns {string}
     */
    zamanFarkiHesapla(zaman) {
        const simdi = new Date();
        const farkMs = simdi - zaman;
        const farkDakika = Math.floor(farkMs / 60000);
        const farkSaat = Math.floor(farkDakika / 60);

        if (farkDakika < 1) {
            return "Az önce";
        } else if (farkDakika < 60) {
            return `${farkDakika} dakika önce`;
        } else if (farkSaat < 24) {
            return `${farkSaat} saat önce`;
        } else {
            return zaman.toLocaleDateString('tr-TR');
        }
    }

    /**
     * Bildirim animasyonu
     */
    bildirimAnimasyonu() {
        const mobilPanel = document.getElementById('mobil-panel');
        if (mobilPanel) {
            mobilPanel.classList.add('yeni-bildirim');
            setTimeout(() => {
                mobilPanel.classList.remove('yeni-bildirim');
            }, 500);
        }
    }

    /**
     * Tüm bildirimleri temizle
     */
    bildirimleriTemizle() {
        this.bildirimler = [];
        this.bildirimListesiGuncelle();
    }

    /**
     * Okunmamış bildirimleri al
     * @returns {Array}
     */
    okunmamisBildirimler() {
        return this.bildirimler.filter(b => !b.okundu);
    }
}

// Singleton instance
const mobilArayuz = new MobilArayuz();

// Modül dışa aktarımı
window.MobilArayuz = MobilArayuz;
window.mobilArayuz = mobilArayuz;

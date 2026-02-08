/**
 * Buzdolabı Arayüz Kontrol Modülü
 * 
 * Bu modül, buzdolabının yerleşik ekranını simüle eder.
 * Ürün listesi, kritik uyarılar ve perde kontrolü gösterir.
 */

/**
 * Buzdolabı Arayüzü Sınıfı
 */
class BuzdolabiArayuz {
    constructor() {
        this.konteynerSecici = '#buzdolabi-panel';
        this.baslatilamiDi = false;

        console.log("🧊 Buzdolabı arayüzü başlatıldı.");
    }

    /**
     * Arayüzü başlat ve olay dinleyicilerini bağla
     */
    baslat() {
        // DOM elementlerini al
        this.urunListesiAlani = document.getElementById('urun-listesi');
        this.uyariAlani = document.getElementById('uyari-alani');
        this.perdeButonAc = document.getElementById('perde-ac');
        this.perdeButonKapat = document.getElementById('perde-kapat');
        this.perdeDurumMetni = document.getElementById('perde-durum');
        this.perdeGorsel = document.getElementById('perde-gorsel');
        this.barkodTaraButonu = document.getElementById('barkod-tara');
        this.manuelEkleButonu = document.getElementById('manuel-ekle');
        this.demoYukleButonu = document.getElementById('demo-yukle');
        this.istatistikAlani = document.getElementById('istatistik-alani');

        // Buton olaylarını bağla
        this.olaylariBindle();

        // Envanter olaylarını dinle
        envanterYoneticisi.olayDinle('envanterDegisti', () => {
            this.urunListesiGuncelle();
            this.istatistikleriGuncelle();
        });

        // Tazelik izleyici olaylarını dinle
        tazelikIzleyici.olayDinle('kritikUrunTespit', (kritikler) => {
            this.kritikUyarilariGoster(kritikler);
        });

        tazelikIzleyici.olayDinle('tarihGecmisTespit', (gecmisler) => {
            this.tarihiGecmisUyariGoster(gecmisler);
        });

        // Perde durumu olaylarını dinle
        motorluPerde.olayDinle('durumDegisti', (durum) => {
            this.perdeDurumuGuncelle(durum);
        });

        // Barkod tarama olayını dinle
        barkodOkuyucu.olayDinle('tarama', (urunVerisi) => {
            envanterYoneticisi.urunEkle(urunVerisi);
            this.taramaBildirimiGoster(urunVerisi);
        });

        // İlk güncellemeyi yap
        this.urunListesiGuncelle();
        this.istatistikleriGuncelle();

        this.baslatilamiDi = true;
        console.log("✅ Buzdolabı arayüzü hazır.");
    }

    /**
     * Buton olaylarını bağla
     */
    olaylariBindle() {
        // Perde kontrol butonları
        if (this.perdeButonAc) {
            this.perdeButonAc.addEventListener('click', async () => {
                await motorluPerde.ac();
            });
        }

        if (this.perdeButonKapat) {
            this.perdeButonKapat.addEventListener('click', async () => {
                await motorluPerde.kapat();
            });
        }

        // Barkod tarama butonu
        if (this.barkodTaraButonu) {
            this.barkodTaraButonu.addEventListener('click', () => {
                barkodOkuyucu.rastgeleTara();
            });
        }

        // Manuel ekleme butonu
        if (this.manuelEkleButonu) {
            this.manuelEkleButonu.addEventListener('click', () => {
                this.manuelEklemeDialoguGoster();
            });
        }

        // Demo verileri yükleme
        if (this.demoYukleButonu) {
            this.demoYukleButonu.addEventListener('click', () => {
                envanterYoneticisi.demoVerileriYukle();
                tazelikIzleyici.kontrolEt();
            });
        }
    }

    /**
     * Ürün listesini güncelle
     */
    urunListesiGuncelle() {
        if (!this.urunListesiAlani) return;

        const urunler = envanterYoneticisi.tariheGoreSirala(true);

        if (urunler.length === 0) {
            this.urunListesiAlani.innerHTML = `
                <div class="bos-liste">
                    <span class="ikon">📦</span>
                    <p>Buzdolabınız boş</p>
                    <p class="alt-metin">Ürün eklemek için barkod tarayın veya manuel ekleme yapın</p>
                </div>
            `;
            return;
        }

        let html = '';

        urunler.forEach(urun => {
            const kalanGun = urun.kalanGunHesapla();
            const tarihler = urun.formatliTarihler();
            const kategori = KATEGORILER[urun.kategori] || KATEGORILER.diger;

            html += `
                <div class="urun-karti ${urun.durumRengi()}" data-id="${urun.id}">
                    <div class="urun-baslik">
                        <span class="kategori-ikon">${kategori.ikon}</span>
                        <span class="urun-isim">${urun.isim}</span>
                    </div>
                    <div class="urun-detay">
                        <div class="tarih-bilgisi">
                            <span class="etiket">TETT:</span>
                            <span class="deger">${tarihler.sonKullanmaTarihi}</span>
                        </div>
                        <div class="kalan-gun">
                            ${urun.durumMetni()}
                        </div>
                    </div>
                    <button class="sil-buton" onclick="buzdolabiArayuz.urunSil('${urun.id}')">
                        🗑️ Sil
                    </button>
                </div>
            `;
        });

        this.urunListesiAlani.innerHTML = html;
    }

    /**
     * İstatistikleri güncelle
     */
    istatistikleriGuncelle() {
        if (!this.istatistikAlani) return;

        const istat = envanterYoneticisi.istatistikler();

        this.istatistikAlani.innerHTML = `
            <div class="istatistik-kart">
                <span class="istatistik-sayi">${istat.toplamUrun}</span>
                <span class="istatistik-etiket">Toplam Ürün</span>
            </div>
            <div class="istatistik-kart iyi">
                <span class="istatistik-sayi">${istat.saglikliUrunSayisi}</span>
                <span class="istatistik-etiket">Sağlıklı</span>
            </div>
            <div class="istatistik-kart uyari">
                <span class="istatistik-sayi">${istat.kritikUrunSayisi}</span>
                <span class="istatistik-etiket">Kritik</span>
            </div>
            <div class="istatistik-kart tehlike">
                <span class="istatistik-sayi">${istat.tarihiGecmisSayisi}</span>
                <span class="istatistik-etiket">Tarihi Geçmiş</span>
            </div>
        `;
    }

    /**
     * Kritik uyarıları göster
     * @param {Array} kritikler - Kritik ürün listesi
     */
    kritikUyarilariGoster(kritikler) {
        if (!this.uyariAlani || kritikler.length === 0) return;

        // Tarif önerilerini al
        const oneriler = tarifOneriMotoru.kritikUrunlerIcinOneriler(kritikler);

        let html = `<div class="uyari-baslik">⚠️ KRİTİK UYARILAR</div>`;

        oneriler.forEach(oneri => {
            html += `
                <div class="uyari-karti kritik">
                    <div class="uyari-ust">
                        <span class="urun-adi">${oneri.urun.isim}</span>
                        <span class="kalan">${oneri.kalanGun} gün kaldı</span>
                    </div>
                    ${oneri.oncelikliTarif ? `
                        <div class="tarif-oneri">
                            <span class="tarif-baslik">🍳 Öneri: ${oneri.oncelikliTarif.isim}</span>
                            <p class="tarif-aciklama">${oneri.oncelikliTarif.aciklama}</p>
                        </div>
                    ` : oneri.genelOneri ? `
                        <div class="genel-oneri">
                            <p>💡 ${oneri.genelOneri}</p>
                        </div>
                    ` : ''}
                </div>
            `;
        });

        this.uyariAlani.innerHTML = html;

        // Mobil arayüze de bildir
        if (window.mobilArayuz) {
            mobilArayuz.bildirimleriGoster(oneriler);
        }
    }

    /**
     * Tarihi geçmiş uyarısı göster
     * @param {Array} gecmisler - Tarihi geçmiş ürün listesi
     */
    tarihiGecmisUyariGoster(gecmisler) {
        if (!this.uyariAlani) return;

        let mevcutIcerik = this.uyariAlani.innerHTML;

        let html = `<div class="uyari-baslik tehlike">⛔ TARİHİ GEÇMİŞ ÜRÜNLER</div>`;

        gecmisler.forEach(g => {
            html += `
                <div class="uyari-karti tehlike">
                    <div class="uyari-ust">
                        <span class="urun-adi">${g.urun.isim}</span>
                        <span class="gecmis">${Math.abs(g.kalanGun)} gün önce geçti!</span>
                    </div>
                    <p class="tehlike-uyari">Bu ürünü tüketmemenizi öneririz. Lütfen atın.</p>
                </div>
            `;
        });

        this.uyariAlani.innerHTML = html + mevcutIcerik;
    }

    /**
     * Tarama bildirimini göster
     * @param {object} urunVerisi - Taranan ürün verisi
     */
    taramaBildirimiGoster(urunVerisi) {
        // Geçici bildirim göster
        const bildirim = document.createElement('div');
        bildirim.className = 'tarama-bildirimi';
        bildirim.innerHTML = `
            <span class="ikon">✅</span>
            <span class="metin">${urunVerisi.isim} eklendi!</span>
        `;

        document.body.appendChild(bildirim);

        // Animasyon ve kaldırma
        setTimeout(() => {
            bildirim.classList.add('goster');
        }, 10);

        setTimeout(() => {
            bildirim.classList.remove('goster');
            setTimeout(() => bildirim.remove(), 300);
        }, 2000);

        // Tazelik kontrolü yap
        setTimeout(() => {
            tazelikIzleyici.kontrolEt();
        }, 100);
    }

    /**
     * Perde durumunu güncelle
     * @param {object} durum - Perde durumu
     */
    perdeDurumuGuncelle(durum) {
        if (this.perdeDurumMetni) {
            this.perdeDurumMetni.textContent = `Perde: ${motorluPerde.durumMetniAl()}`;
        }

        if (this.perdeGorsel) {
            this.perdeGorsel.style.height = `${100 - durum.yuzde}%`;

            if (durum.islem === 'aciliyor' || durum.islem === 'kapaniyor') {
                this.perdeGorsel.classList.add('hareket');
            } else {
                this.perdeGorsel.classList.remove('hareket');
            }
        }

        // Buton durumlarını güncelle
        if (this.perdeButonAc && this.perdeButonKapat) {
            if (durum.durum === PERDE_DURUMU.HAREKET_EDIYOR) {
                this.perdeButonAc.disabled = true;
                this.perdeButonKapat.disabled = true;
            } else {
                this.perdeButonAc.disabled = (durum.yuzde >= 100);
                this.perdeButonKapat.disabled = (durum.yuzde <= 0);
            }
        }
    }

    /**
     * Manuel ekleme dialogu göster
     */
    manuelEklemeDialoguGoster() {
        const dialog = document.getElementById('manuel-dialog');
        if (dialog) {
            dialog.classList.add('goster');
        }
    }

    /**
     * Manuel ürün ekle
     * @param {string} isim - Ürün adı
     * @param {number} rafOmru - Raf ömrü (gün)
     */
    manuelUrunEkle(isim, rafOmru) {
        if (!isim || !rafOmru) {
            alert("Lütfen tüm alanları doldurun.");
            return;
        }

        barkodOkuyucu.manuelGiris(isim, parseInt(rafOmru));

        const dialog = document.getElementById('manuel-dialog');
        if (dialog) {
            dialog.classList.remove('goster');
        }

        // Form temizle
        document.getElementById('manuel-isim').value = '';
        document.getElementById('manuel-raf-omru').value = '';
    }

    /**
     * Ürün sil
     * @param {string} urunId - Silinecek ürün ID'si
     */
    urunSil(urunId) {
        if (confirm("Bu ürünü silmek istediğinize emin misiniz?")) {
            envanterYoneticisi.urunSil(urunId);
            tazelikIzleyici.kontrolEt();
        }
    }
}

// Singleton instance
const buzdolabiArayuz = new BuzdolabiArayuz();

// Modül dışa aktarımı
window.BuzdolabiArayuz = BuzdolabiArayuz;
window.buzdolabiArayuz = buzdolabiArayuz;

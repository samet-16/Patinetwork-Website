# 🐾 PatiNetwork - Kurumsal Web Sitesi

Sokak hayvanlarının beslenme ihtiyaçlarını IoT (Nesnelerin İnterneti) tabanlı akıllı mama kaplarıyla çözen yenilikçi start-up projemiz **PatiNetwork**'ün resmi web sitesi kaynak kodlarıdır.

Bu proje, sadece statik bir tanıtım sitesi değil, aynı zamanda kullanıcılarla etkileşime giren, Node.js tabanlı çalışan bir backend altyapısına sahiptir.

## ✨ Özellikler

- **Modern ve Teknolojik Tasarım:** Karanlık mod (Dark Mode) ve neon renk geçişleriyle desteklenen, Glassmorphism detaylarına sahip arayüz.
- **Tam Mobil Uyumlu (Responsive):** Tüm cihaz ekranlarında (telefon, tablet, masaüstü) sorunsuz görünüm.
- **Aktif İletişim Formu:** Kullanıcıların gönderdiği mesajları Node.js ve Nodemailer kullanarak sistem yöneticisine e-posta olarak iletir ve veritabanına (`messages.json`) kaydeder.
- **Bülten Abonelik Sistemi:** Site üzerinden e-bültene kayıt olan kullanıcıları `users.json` dosyasına kaydeder ve anında otomatik hoş geldin e-postası (logolu) gönderir.
- **Admin Panelleri:** Yönetici yetkisiyle siteye gelen mesajları ve abone listesini tablo halinde okumayı sağlayan özel kontrol panelleri.

## 🛠️ Kullanılan Teknolojiler

- **Frontend:** HTML5, CSS3, JavaScript (Vanilla)
- **Backend:** Node.js, Express.js
- **Mail Servisi:** Nodemailer
- **Veritabanı:** JSON File System (fs) modülü ile lokal dosya kaydı

## 🚀 Kurulum ve Çalıştırma

Projeyi kendi bilgisayarınızda (lokal ortamda) çalıştırmak için aşağıdaki adımları izleyin:

### 1. Projeyi Klonlayın
```bash
git clone [https://github.com/KULLANICI_ADINIZ/PatiNetwork-Website.git](https://github.com/KULLANICI_ADINIZ/PatiNetwork-Website.git)
cd PatiNetwork-Website

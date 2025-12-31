const express = require('express');
const fs = require('fs');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const nodemailer = require('nodemailer');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// --- DOSYA İSİMLERİ ---
const DB_FILE = 'users.json';       // Aboneler burada tutulur
const MESSAGES_FILE = 'messages.json'; // YENİ: Mesajlar burada tutulacak

// --- MAİL GÖNDERME AYARLARI ---
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'patinetworkk@gmail.com', // Kendi Gmail adresin
        pass: 'GIZLENDI'         // Uygulama Şifren
    }
});

// --- 1. ABONE OLMA ROTASI ---
app.post('/abone-ol', (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ mesaj: 'Lütfen bir e-posta adresi girin.' });
    }

    fs.readFile(DB_FILE, (err, data) => {
        let aboneler = [];
        if (!err && data.length > 0) {
            try { aboneler = JSON.parse(data); } catch (e) {}
        }

        const yeniAbone = {
            id: Date.now(),
            email: email,
            tarih: new Date().toLocaleString('tr-TR')
        };
        aboneler.push(yeniAbone);

        fs.writeFile(DB_FILE, JSON.stringify(aboneler, null, 2), (err) => {
            if (err) return res.status(500).json({ mesaj: 'Veritabanı hatası!' });

            // Otomatik Mail Gönderimi
            const mailIcerigi = {
                from: '"PatiNetwork Ekibi" <patinetworkk@gmail.com>',
                to: email,
                subject: 'Aramıza Hoş Geldin! 🐾',
                html: `
                    <div style="font-family: Arial, sans-serif; color: #333;">
                        <h2 style="color: #00d1b2;">Merhaba! PatiNetwork'e Hoş Geldin.</h2>
                        <p>Bültenimize kaydın başarıyla oluşturuldu.</p>
                        <br>
                        <p>Sevgiler,<br><b>PatiNetwork Ekibi</b></p>
                        <img src="cid:logo" alt="PatiNetwork Logo" width="100" style="display:block; margin-top:10px;">
                    </div>
                `,
                attachments: [
                    {
                        filename: 'logo.png',
                        path: __dirname + '/public/images/logo.png',
                        cid: 'logo'
                    }
                ]
            };

            transporter.sendMail(mailIcerigi, (error, info) => {
                if (error) {
                    console.log('Mail hatası:', error);
                    res.json({ mesaj: 'Kaydınız alındı (Mail gönderilemedi ama kaydoldunuz).' });
                } else {
                    res.json({ mesaj: 'Kaydınız alındı ve bilgilendirme maili gönderildi! 📩' });
                }
            });
        });
    });
});

// --- 2. İLETİŞİM FORMU ROTASI (GÜNCELLENDİ) ---
app.post('/iletisim', (req, res) => {
    const { name, email, topic, message } = req.body;

    // A) Mail Gönderme İşlemleri
    const adminMailOptions = {
        from: '"PatiNetwork İletişim" <patinetworkk@gmail.com>',
        to: 'patinetworkk@gmail.com', 
        subject: `🔔 Yeni Bildirim: ${topic}`,
        html: `<h3>Yeni Mesaj</h3><p><strong>Kimden:</strong> ${name} (${email})</p><p><strong>Mesaj:</strong> ${message}</p>`
    };

    const userMailOptions = {
        from: '"PatiNetwork Ekibi" <patinetworkk@gmail.com>',
        to: email,
        subject: 'Mesajınızı Aldık! 🐾',
       html: `
            <h3>Merhaba ${name},</h3>
            <p>Bizimle iletişime geçtiğin için teşekkürler. "${topic}" hakkındaki mesajın ekibimize ulaştı.</p>
            <p>En kısa sürede inceleyip dönüş yapacağız.</p>
            <br>
            <p>Sevgiler,<br><b>PatiNetwork Ekibi</b></p>
        `
    };

    transporter.sendMail(adminMailOptions);
    transporter.sendMail(userMailOptions);

    // B) Dosyaya Kaydetme İşlemi (İŞTE BURASI EKLENDİ)
    fs.readFile(MESSAGES_FILE, (err, data) => {
        let mesajlar = [];
        if (!err && data.length > 0) {
            try { mesajlar = JSON.parse(data); } catch (e) {}
        }

        const yeniMesaj = {
            id: Date.now(),
            tarih: new Date().toLocaleString('tr-TR'),
            ad: name,
            email: email,
            konu: topic,
            mesaj: message
        };

        mesajlar.push(yeniMesaj);

        fs.writeFile(MESSAGES_FILE, JSON.stringify(mesajlar, null, 2), (err) => {
            if (err) console.log('Mesaj kaydedilemedi:', err);
        });
    });

    res.json({ success: true, message: 'Mesajınız başarıyla gönderildi!' });
});

// --- 3. ADMİN PANELİ (ABONELER) ---
app.get('/admin', (req, res) => {
    fs.readFile(DB_FILE, (err, data) => {
        let aboneler = [];
        if (!err && data.length > 0) { try { aboneler = JSON.parse(data); } catch (e) {} }

        let html = `
            <html>
            <head>
                <title>Aboneler</title>
                <style>
                    body { font-family: sans-serif; padding: 30px; background: #f0f2f5; }
                    h1 { color: #00d1b2; }
                    table { width: 100%; border-collapse: collapse; background: white; box-shadow: 0 2px 5px rgba(0,0,0,0.1); }
                    th, td { border-bottom: 1px solid #ddd; padding: 15px; text-align: left; }
                    th { background-color: #333; color: white; }
                    .btn { display:inline-block; margin-bottom: 20px; padding: 10px 20px; background: #00d1b2; color: white; text-decoration: none; border-radius: 5px;}
                </style>
            </head>
            <body>
                <a href="/admin-mesaj" class="btn">📩 Mesajları Gör</a>
                <h1>👥 Bülten Aboneleri (${aboneler.length})</h1>
                <table>
                    <tr><th>Tarih</th><th>Email Adresi</th></tr>
                    ${aboneler.map(k => `<tr><td>${k.tarih}</td><td>${k.email}</td></tr>`).join('')}
                </table>
            </body>
            </html>
        `;
        res.send(html);
    });
});

// --- 4. YENİ ADMİN PANELİ (GELEN MESAJLAR) ---
app.get('/admin-mesaj', (req, res) => {
    fs.readFile(MESSAGES_FILE, (err, data) => {
        let mesajlar = [];
        if (!err && data.length > 0) { try { mesajlar = JSON.parse(data); } catch (e) {} }

        // En yeni mesaj en üstte görünsün diye listeyi ters çeviriyoruz
        mesajlar.reverse();

        let html = `
            <html>
            <head>
                <title>Gelen Mesajlar</title>
                <style>
                    body { font-family: sans-serif; padding: 30px; background: #2d3748; color: white; }
                    h1 { color: #39ff14; }
                    table { width: 100%; border-collapse: collapse; background: #1a202c; border-radius: 8px; overflow: hidden; }
                    th, td { border-bottom: 1px solid #4a5568; padding: 15px; text-align: left; }
                    th { background-color: #00d1b2; color: #1a202c; }
                    tr:hover { background-color: #2d3748; }
                    .btn { display:inline-block; margin-bottom: 20px; padding: 10px 20px; background: #4a5568; color: white; text-decoration: none; border-radius: 5px;}
                </style>
            </head>
            <body>
                <a href="/admin" class="btn">⬅️ Abonelere Dön</a>
                <h1>📬 Gelen Kutusu (${mesajlar.length})</h1>
                <table>
                    <tr>
                        <th>Tarih</th>
                        <th>Gönderen</th>
                        <th>Konu</th>
                        <th>Mesaj</th>
                    </tr>
                    ${mesajlar.map(m => `
                        <tr>
                            <td style="font-size:0.9em; color:#a0aec0;">${m.tarih}</td>
                            <td><strong>${m.ad}</strong><br><small>${m.email}</small></td>
                            <td style="color:#39ff14;">${m.konu}</td>
                            <td>${m.mesaj}</td>
                        </tr>
                    `).join('')}
                </table>
            </body>
            </html>
        `;
        res.send(html);
    });
});

app.listen(PORT, () => {
    console.log(`Site çalışıyor: http://localhost:${PORT}`);
});
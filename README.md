
RUMAH MASKER SRAGEN - Web Scan Package
=====================================

Isi paket:
 - index.html      -> Halaman utama (scanner, tabel, tombol export)
 - styles.css      -> Styling sederhana, responsive
 - app.js          -> Logika (jam, scanner via html5-qrcode, export, push ke Google Sheets/Firebase)
 - firebase-config-sample.js -> Contoh file konfigurasi Firebase (kosong, isi sendiri)
 - README.md       -> File ini

Cara pakai (local):
 1. Ekstrak ZIP, buka index.html di browser.
 2. Untuk akses kamera pada Chrome, jalankan file lewat server lokal (contoh: `npx http-server .` atau `python -m http.server`) jika browser memblokir kamera untuk file:// URL.

Deploy cepat (GitHub Pages):
 1. Buat repository GitHub baru.
 2. Upload semua file (index.html, styles.css, app.js, firebase-config-sample.js).
 3. Aktifkan GitHub Pages di Settings -> Pages -> Branch: main -> Save.
 4. Laman Anda akan tersedia di https://username.github.io/repo-name/

Deploy cepat (Netlify):
 1. Buka https://app.netlify.com/drop
 2. Drag & drop folder berisi file -> Netlify langsung memberi URL

Menautkan ke Google Sheets (Opsional):
 1. Buat Google Sheet baru.
 2. Buka https://script.google.com -> New Project.
 3. Tempelkan kode Apps Script berikut dan simpan:

    function doPost(e){
      var ss = SpreadsheetApp.openById('PASTE_SHEET_ID_HERE');
      var sheet = ss.getSheetByName('Sheet1');
      var data = JSON.parse(e.postData.contents);
      var rows = data.rows; // array of rows: [[id,scan,waktu,jenis], ...]
      for(var i=0;i<rows.length;i++){
        sheet.appendRow(rows[i]);
      }
      return ContentService.createTextOutput(JSON.stringify({status:'ok'})).setMimeType(ContentService.MimeType.JSON);
    }

 4. Deploy -> Deploy as web app -> Execute as: Me -> Who has access: Anyone, even anonymous -> Deploy.
 5. Salin URL Web App dan paste saat menekan tombol "Kirim ke Google Sheet" di aplikasi.

Menautkan ke Firebase (Opsional):
 1. Buat project di https://console.firebase.google.com
 2. Aktifkan Realtime Database (atau Firestore) dan pilih rules sesuai kebutuhan.
 3. Ambil konfigurasi SDK di Project Settings -> General -> Your apps -> SDK setup.
 4. Isi firebase-config-sample.js dengan object firebaseConfig.
 5. Di index.html, jika perlu, tambahkan Firebase SDK script tags (app.js will lazy-load compat SDKs).

Catatan keamanan & privasi:
 - Jika Anda memilih deploy Apps Script sebagai "Anyone, even anonymous", siapapun yang memiliki URL dapat menulis ke spreadsheet. Pertimbangkan menambahkan token atau validasi jika dibutuhkan.
 - Untuk penggunaan produksi, pertimbangkan menambahkan otentikasi, validasi input, dan sanitasi data.

Butuh bantuan lebih lanjut?
 - Saya bisa bantu: mengisi firebaseConfig, membuat skrip Apps Script lengkap, atau hostkan langsung jika Anda beri akses repo.


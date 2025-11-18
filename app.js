
/* app.js
 - Handles clock, scanning, table, export, Google Sheets & Firebase hooks.
 - To use Google Sheets: deploy a Google Apps Script Web App and paste its URL into pushToGoogleSheet(url, rowData)
 - To use Firebase: fill firebaseConfig in firebase-config-sample.js and the firebase SDK must be included by user if they deploy server-side or modify index.html to include Firebase SDKs.
*/

let scanner = null;
let scanning = false;

function updateClock() {
  const now = new Date();
  document.getElementById('clock').innerText = now.toLocaleTimeString('id-ID');
  document.getElementById('waktu').value = now.toLocaleString('id-ID');
}
setInterval(updateClock, 1000);
updateClock();

// Table helpers
function addRow(idpaket, scanned, waktu, jenis, pushToUI=true) {
  const tbody = document.getElementById('dataBody');
  const tr = document.createElement('tr');
  tr.innerHTML = `<td>${escapeHtml(idpaket)}</td><td>${escapeHtml(scanned)}</td><td>${escapeHtml(waktu)}</td><td>${escapeHtml(jenis)}</td>`;
  tbody.prepend(tr);
}

function escapeHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// Scan success handler
function onScanSuccess(decodedText, decodedResult) {
  const id = document.getElementById('idPaket').value || '(kosong)';
  const waktu = document.getElementById('waktu').value;
  const jenis = document.getElementById('jenis').value;
  addRow(id, decodedText, waktu, jenis);
  // Optionally auto-push to Google Sheet or Firebase here.
}

// Start / stop scanner using html5-qrcode
const readerId = 'reader';
document.getElementById('startBtn').addEventListener('click', async () => {
  if (scanning) return;
  scanner = new Html5Qrcode(readerId);
  try {
    const devices = await Html5Qrcode.getCameras();
    const cameraId = devices && devices.length ? devices[0].id : null;
    await scanner.start(cameraId, { fps: 10, qrbox: 250 }, onScanSuccess);
    scanning = true;
    document.getElementById('startBtn').disabled = true;
    document.getElementById('stopBtn').disabled = false;
  } catch(err) {
    alert('Gagal memulai kamera: ' + err);
  }
});

document.getElementById('stopBtn').addEventListener('click', async () => {
  if (!scanning) return;
  await scanner.stop();
  scanner.clear();
  scanning = false;
  document.getElementById('startBtn').disabled = false;
  document.getElementById('stopBtn').disabled = true;
});

document.getElementById('clearBtn').addEventListener('click', ()=> {
  document.getElementById('dataBody').innerHTML = '';
});

// Export as simple Excel-compatible HTML file
document.getElementById('exportBtn').addEventListener('click', ()=> {
  const tableHtml = document.getElementById('dataTable').outerHTML;
  const blob = new Blob([tableHtml], { type: 'application/vnd.ms-excel' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'scan-data.xls'; a.click();
  URL.revokeObjectURL(url);
});

// Google Sheets push (requires Apps Script web app URL)
async function pushToGoogleSheet(webAppUrl) {
  const rows = Array.from(document.querySelectorAll('#dataBody tr')).map(tr => {
    return Array.from(tr.children).map(td => td.innerText);
  });
  if (!rows.length) return alert('Tidak ada data untuk dikirim.');
  try {
    const res = await fetch(webAppUrl, {
      method: 'POST',
      headers: { 'Content-Type':'application/json' },
      body: JSON.stringify({ rows })
    });
    const j = await res.json();
    alert('Selesai: ' + (j.status||JSON.stringify(j)));
  } catch(e) {
    alert('Gagal kirim ke Google Sheets: ' + e);
  }
}

document.getElementById('pushSheetBtn').addEventListener('click', ()=> {
  const url = prompt('Masukkan URL Web App Google Apps Script (deploy sebagai "Anyone, even anonymous"):','');
  if (url) pushToGoogleSheet(url);
});

// Firebase push (requires firebase-config-sample.js to define firebaseConfig and firebase SDK included by user)
async function pushToFirebase() {
  if (typeof firebaseConfig === 'undefined') return alert('firebaseConfig tidak ditemukan. Edit firebase-config-sample.js dan isi konfigurasi Firebase Anda.');
  // Lazy load Firebase SDKs
  if (typeof firebase === 'undefined') {
    await loadScript('https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js');
    await loadScript('https://www.gstatic.com/firebasejs/9.23.0/firebase-database-compat.js');
  }
  firebase.initializeApp(firebaseConfig);
  const db = firebase.database();
  const rows = Array.from(document.querySelectorAll('#dataBody tr')).map(tr => {
    const cells = Array.from(tr.children).map(td => td.innerText);
    return { idPaket: cells[0], scanned: cells[1], waktu: cells[2], jenis: cells[3] };
  });
  const ref = db.ref('scans');
  try {
    await ref.push({ createdAt: new Date().toISOString(), rows });
    alert('Berhasil push ke Firebase (path: /scans)');
  } catch(e) {
    alert('Gagal push ke Firebase: ' + e);
  }
}

document.getElementById('pushFirebaseBtn').addEventListener('click', ()=> {
  pushToFirebase();
});

function loadScript(src){ return new Promise((resolve, reject) => {
  const s = document.createElement('script'); s.src = src; s.onload = resolve; s.onerror = reject; document.head.appendChild(s);
}); }

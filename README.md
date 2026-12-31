# Heroes — Intelligent Mail & Workspace

Dibuat oleh [Lalu Arif Trasna Ashari](https://github.com/LALUARIFTA) · [Portofolio](https://porto.laluarif.site/)

Template frontend responsif untuk dasbor email, webinar, jadwal, dan tugas. Dibuat dengan JavaScript, Tailwind CSS, dan Chart.js; tidak memerlukan akun, server aplikasi, atau kunci API.

**[Buka demo publik](https://laluarifta.github.io/heroes_intelligent_mail_workspace-/)** · **[Gunakan sebagai template](https://github.com/LALUARIFTA/heroes_intelligent_mail_workspace-/generate)**

## Preview

![Heroes Workspace: daftar pesan di kiri, detail email di tengah, serta panel webinar, acara, dan tugas di kanan](docs/images/workspace-preview.png)

## Jalankan secara lokal

Prasyarat: Node.js 22.12 atau lebih baru dan npm.

```bash
npm ci
npm run dev
```

Buka URL lokal yang ditampilkan Vite. Untuk mencoba hasil build produksi:

```bash
npm run build
npm run preview
```

Demo memakai data contoh dan menyimpan perubahan di browser (`localStorage`). Pengiriman email, balasan, dan lampiran disimulasikan; tidak ada pesan atau berkas yang dikirim ke server. Untuk mengembalikan data awal, gunakan **Reset Data** dari menu profil.

## Struktur proyek

```text
.github/workflows/    Deployment GitHub Pages
public/images/        Avatar, gambar kantor, dan ikon situs
src/
  data/               Data awal workspace
  styles/             Tema visual dan CSS
  workspace.js        Tampilan dan interaksi workspace
index.html            Entri HTML dan kerangka halaman
```

Ubah isi demo di `src/data/demo-state.js`, aset di `public/images/`, dan warna serta tipografi di `tailwind.config.js` dan `src/styles/workspace.css`.

## Publikasikan salinan Anda

1. Pilih **Use this template** untuk membuat repositori baru.
2. Buka **Settings → Pages**, pilih **GitHub Actions** pada bagian **Build and deployment**.
3. Push ke `main` atau jalankan workflow **Deploy to GitHub Pages** secara manual dari tab **Actions**. URL situs muncul pada hasil deployment.

Untuk host statis lain, unggah isi folder `dist/` setelah `npm run build`. Aset menggunakan jalur relatif, sehingga situs dapat dipasang di subfolder tanpa mengubah konfigurasi.

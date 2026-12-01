
const cors = require('cors');
const express = require('express');
const pool = require('./db');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
    console.log("=== ADA REQUEST MASUK ===");
    console.log("Method:", req.method, "| URL:", req.url);
    next();
});


app.get('/api/alat', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM alat ORDER BY id_alat ASC'
        );

        return res.status(200).json(result.rows);

    } catch (error) {
        console.error('Gagal mengambil alat:', error.message);

        return res.status(500).json({
            message: 'Gagal mengambil data alat!'
        });
    }
});


app.get('/api/alat/:id', async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'ID alat tidak valid!'
        });
    }

    try {
        const result = await pool.query(
            'SELECT * FROM alat WHERE id_alat = $1',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Alat tidak ditemukan!'
            });
        }

        return res.status(200).json(result.rows[0]);

    } catch (error) {
        console.error('Gagal mengambil alat:', error.message);

        return res.status(500).json({
            message: 'Gagal mengambil data alat!'
        });
    }
});


app.post('/api/alat', async (req, res) => {
    const { id_kategori, nama_alat, kondisi, stok, lokasi } = req.body;

    if (
        !Number.isSafeInteger(Number(id_kategori)) ||
        Number(id_kategori) <= 0 ||
        typeof nama_alat !== 'string' ||
        !nama_alat.trim() ||
        stok === undefined ||
        !Number.isSafeInteger(Number(stok)) ||
        Number(stok) < 0
    ) {
        return res.status(400).json({
            message: 'Data alat tidak valid!'
        });
    }

    try {
        const result = await pool.query(
            `INSERT INTO alat
             (id_kategori, nama_alat, kondisi, stok, lokasi)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
            [
                Number(id_kategori),
                nama_alat.trim(),
                kondisi ? kondisi.trim() : null,
                Number(stok),
                lokasi || null
            ]
        );

        return res.status(201).json({
            message: 'Alat berhasil ditambahkan!',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Gagal menambahkan alat:', error.message);

        return res.status(500).json({
            message: 'Gagal menambahkan alat: ' + error.message
        });
    }
});


app.put('/api/alat/:id', async (req, res) => {
    const id = Number(req.params.id);
    const { id_kategori, nama_alat, kondisi, stok, lokasi } = req.body;

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'ID alat tidak valid!'
        });
    }

    try {
        const result = await pool.query(
            `UPDATE alat
             SET id_kategori = $1,
                 nama_alat = $2,
                 kondisi = $3,
                 stok = $4,
                 lokasi = $5
             WHERE id_alat = $6
             RETURNING *`,
            [
                id_kategori,
                nama_alat ? nama_alat.trim() : nama_alat,
                kondisi ? kondisi.trim() : null,
                stok,
                lokasi,
                id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Alat tidak ditemukan!'
            });
        }

        return res.status(200).json({
            message: 'Alat berhasil diperbarui!',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Gagal memperbarui alat:', error.message);

        return res.status(500).json({
            message: 'Gagal memperbarui alat: ' + error.message
        });
    }
});


app.delete('/api/alat/:id', async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'ID alat tidak valid!'
        });
    }

    try {

        const cekPeminjaman = await pool.query(
            `SELECT id_peminjaman
             FROM peminjaman
             WHERE id_alat = $1
             LIMIT 1`,
            [id]
        );

        if (cekPeminjaman.rows.length > 0) {
            return res.status(409).json({
                message: 'Gagal menghapus alat! Alat masih digunakan dalam data peminjaman. Hapus atau selesaikan data peminjaman terlebih dahulu.'
            });
        }

        const result = await pool.query(
            `DELETE FROM alat
             WHERE id_alat = $1
             RETURNING *`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Data alat tidak ditemukan!'
            });
        }

        return res.status(200).json({
            message: 'Data alat berhasil dihapus!',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Gagal menghapus alat:', error.message);

        if (error.code === '23503') {
            return res.status(409).json({
                message: 'Alat tidak dapat dihapus karena masih terhubung dengan data peminjaman!'
            });
        }

        return res.status(500).json({
            message: 'Terjadi kesalahan saat menghapus data alat!'
        });
    }
});


app.get('/api/kategori_alat', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM kategori_alat ORDER BY id_kategori ASC'
        );

        return res.status(200).json(result.rows);

    } catch (error) {
        console.error('Gagal mengambil kategori:', error.message);

        return res.status(500).json({
            message: 'Gagal mengambil data kategori!'
        });
    }
});


app.get('/api/kategori-alat', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM kategori_alat ORDER BY id_kategori ASC'
        );

        return res.status(200).json(result.rows);

    } catch (error) {
        console.error('Gagal mengambil kategori:', error.message);

        return res.status(500).json({
            message: 'Gagal mengambil data kategori!'
        });
    }
});


app.get('/api/kategori_alat/:id', async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'ID kategori tidak valid!'
        });
    }

    try {
        const result = await pool.query(
            'SELECT * FROM kategori_alat WHERE id_kategori = $1',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Kategori tidak ditemukan!'
            });
        }

        return res.status(200).json(result.rows[0]);

    } catch (error) {
        console.error('Gagal mengambil kategori:', error.message);

        return res.status(500).json({
            message: 'Gagal mengambil data kategori!'
        });
    }
});


app.post('/api/kategori_alat', async (req, res) => {
    const { nama_kategori, deskripsi } = req.body;

    if (
        typeof nama_kategori !== 'string' ||
        !nama_kategori.trim()
    ) {
        return res.status(400).json({
            message: 'Nama kategori wajib diisi!'
        });
    }

    try {
        const result = await pool.query(
            `INSERT INTO kategori_alat
             (nama_kategori, deskripsi)
             VALUES ($1, $2)
             RETURNING *`,
            [
                nama_kategori.trim(),
                typeof deskripsi === 'string' && deskripsi.trim()
                    ? deskripsi.trim()
                    : null
            ]
        );

        return res.status(201).json({
            message: 'Kategori berhasil ditambahkan!',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Gagal menambahkan kategori:', error.message);

        if (error.code === '23505') {
            return res.status(409).json({
                message: 'Nama kategori sudah digunakan!'
            });
        }

        return res.status(500).json({
            message: 'Gagal menyimpan kategori: ' + error.message
        });
    }
});


app.put('/api/kategori_alat/:id', async (req, res) => {
    const id = Number(req.params.id);
    const { nama_kategori, deskripsi } = req.body;

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'ID kategori tidak valid!'
        });
    }

    if (
        typeof nama_kategori !== 'string' ||
        !nama_kategori.trim()
    ) {
        return res.status(400).json({
            message: 'Nama kategori wajib diisi!'
        });
    }

    try {
        const result = await pool.query(
            `UPDATE kategori_alat
             SET nama_kategori = $1,
                 deskripsi = $2
             WHERE id_kategori = $3
             RETURNING *`,
            [
                nama_kategori.trim(),
                typeof deskripsi === 'string' && deskripsi.trim()
                    ? deskripsi.trim()
                    : null,
                id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Kategori tidak ditemukan!'
            });
        }

        return res.status(200).json({
            message: 'Kategori berhasil diperbarui!',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Gagal memperbarui kategori:', error.message);

        if (error.code === '23505') {
            return res.status(409).json({
                message: 'Nama kategori sudah digunakan!'
            });
        }

        return res.status(500).json({
            message: 'Gagal memperbarui kategori: ' + error.message
        });
    }
});


app.delete('/api/kategori_alat/:id', async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'ID kategori tidak valid!'
        });
    }

    try {
        // CEK APAKAH KATEGORI MASIH DIGUNAKAN OLEH ALAT
        const alat = await pool.query(
            `SELECT id_alat
             FROM alat
             WHERE id_kategori = $1
             LIMIT 1`,
            [id]
        );

        if (alat.rows.length > 0) {
            return res.status(409).json({
                message: 'Kategori tidak bisa dihapus karena masih digunakan oleh alat!'
            });
        }

        const result = await pool.query(
            `DELETE FROM kategori_alat
             WHERE id_kategori = $1
             RETURNING *`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Kategori tidak ditemukan!'
            });
        }

        return res.status(200).json({
            message: 'Kategori berhasil dihapus!',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Gagal menghapus kategori:', error.message);

        if (error.code === '23503') {
            return res.status(409).json({
                message: 'Kategori masih terhubung dengan data lain dan tidak dapat dihapus!'
            });
        }

        return res.status(500).json({
            message: 'Gagal menghapus kategori!'
        });
    }
});


app.get('/api/peminjaman', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                p.*,
                a.nama_alat
            FROM peminjaman p
            LEFT JOIN alat a
                ON p.id_alat = a.id_alat
            ORDER BY p.id_peminjaman ASC
        `);

        return res.status(200).json(result.rows);

    } catch (error) {
        console.error('Gagal mengambil peminjaman:', error.message);

        return res.status(500).json({
            message: 'Gagal mengambil data peminjaman!'
        });
    }
});


app.post('/api/peminjaman', async (req, res) => {
    const {
        id_alat,
        nama_peminjam,
        kelas,
        jumlah
    } = req.body;

    if (
        !Number.isSafeInteger(id_alat) ||
        id_alat <= 0 ||
        typeof nama_peminjam !== 'string' ||
        !nama_peminjam.trim() ||
        typeof kelas !== 'string' ||
        !kelas.trim() ||
        !Number.isSafeInteger(jumlah) ||
        jumlah <= 0
    ) {
        return res.status(400).json({
            message: 'Data peminjaman tidak valid!'
        });
    }

    try {
        const result = await pool.query(
            `INSERT INTO peminjaman
             (id_alat, nama_peminjam, kelas, jumlah)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [
                id_alat,
                nama_peminjam.trim(),
                kelas.trim(),
                jumlah
            ]
        );

        return res.status(201).json({
            message: 'Peminjaman berhasil ditambahkan!',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Gagal menambahkan peminjaman:', error.message);

        return res.status(400).json({
            message: 'Gagal menambahkan peminjaman: ' + error.message
        });
    }
});

app.put('/api/peminjaman/:id', async (req, res) => {
    const id = Number(req.params.id);

    const {
        id_alat,
        nama_peminjam,
        kelas,
        tanggal_pinjam,
        tanggal_kembali,
        jumlah,
        status
    } = req.body;

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'ID peminjaman tidak valid!'
        });
    }

    const statusValid = [
        'Dipinjam',
        'Dikembalikan',
        'Terlambat'
    ];

    if (!statusValid.includes(status)) {
        return res.status(400).json({
            message: 'Status peminjaman tidak valid!'
        });
    }

    try {
        const result = await pool.query(
            `UPDATE peminjaman
             SET id_alat = $1,
                 nama_peminjam = $2,
                 kelas = $3,
                 tanggal_pinjam = $4,
                 tanggal_kembali = $5,
                 jumlah = $6,
                 status = $7
             WHERE id_peminjaman = $8
             RETURNING *`,
            [
                id_alat,
                nama_peminjam,
                kelas,
                tanggal_pinjam,
                tanggal_kembali,
                jumlah,
                status,
                id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Peminjaman tidak ditemukan!'
            });
        }

        return res.status(200).json({
            message: 'Peminjaman berhasil diperbarui!',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Gagal memperbarui peminjaman:', error.message);

        return res.status(500).json({
            message: 'Gagal memperbarui peminjaman: ' + error.message
        });
    }
});


app.delete('/api/peminjaman/:id', async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'ID peminjaman tidak valid!'
        });
    }

    try {
        const result = await pool.query(
            `DELETE FROM peminjaman
             WHERE id_peminjaman = $1
             RETURNING *`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Peminjaman tidak ditemukan!'
            });
        }

        return res.status(200).json({
            message: 'Peminjaman berhasil dihapus!',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Gagal menghapus peminjaman:', error.message);

        return res.status(500).json({
            message: 'Gagal menghapus peminjaman!'
        });
    }
});



app.get('/api/test-id/:id', (req, res) => {
    const number = Number(req.params.id);
    const parse = parseInt(req.params.id);

    return res.status(200).json({
        input: req.params.id,
        number: Number.isNaN(number) ? 'NaN' : number,
        parseInt: Number.isNaN(parse) ? 'NaN' : parse
    });
});



app.listen(PORT, () => {
    console.log(`Server berjalan di port ${PORT}`);
});

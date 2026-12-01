import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'

const guidance = 'Saya bisa membantu seputar platform GROMAR: belanja, kontrak B2B, akun, pembayaran, dan pesanan. Bagian mana yang ingin kamu tanyakan?'
const topics: [RegExp, string][] = [
  [/\b(kontak|bantuan|support|komplain|keluhan|pengaduan)\b/, 'Untuk menghubungi tim GROMAR, buka halaman Kontak (/contact). Jika terkait pesanan atau kontrak, sertakan nomor referensinya.'],
  [/\b(kontrak|contract|b2b|pasokan|perjanjian)\b/, 'Buka halaman Kontrak (/contract). Untuk mengajukan pasokan, pilih Ajukan Kontrak Sekarang, isi detail kebutuhan, lalu kirim. Untuk melihat status atau dokumen, buka kontrak yang sudah diajukan.'],
  [/\b(bayar|membayar|pembayaran|checkout|keranjang|beli|membeli|belanja|memesan)\b/, 'Pilih produk di Shop (/shop), tambahkan ke keranjang (/cart), lalu lanjut ke checkout. Ikuti instruksi pembayaran dan cek hasilnya di Pesanan (/orders).'],
  [/\b(pesanan|order|pengiriman|lacak|resi|riwayat)\b/, 'Masuk ke akun GROMAR lalu buka Pesanan (/orders) untuk melihat transaksi dan status pesanan milikmu.'],
  [/\b(akun|login|masuk|register|registrasi|profil|password|sandi)\b|daftar (sebagai|akun)/, 'Untuk membuat akun, buka /register. Jika sudah terdaftar, masuk di /login. Setelah masuk, buka /profile untuk melihat profil akunmu.'],
  [/\b(dashboard|dasbor)\b/, 'Setelah masuk, buka /dashboard. Menu yang tersedia mengikuti peran akunmu.'],
]
const loadCatalog = () => prisma.product.findMany({
  select: { name: true, price: true, stock: true, unit: true, category: { select: { name: true } } },
  orderBy: { price: 'asc' },
})
let cached: Awaited<ReturnType<typeof loadCatalog>> = []
let expires = 0

export async function handleChat(req: Request, res: Response): Promise<void> {
  const messages = req.body?.messages
  const last = Array.isArray(messages) && [...messages].reverse().find(m => m?.role === 'user')
  if (typeof last?.content !== 'string' || !last.content.trim()) {
    res.status(400).json({ success: false, message: 'Pertanyaan wajib diisi' })
    return
  }
  const q = last.content.toLowerCase().trim()
  let reply = guidance
  try {
    const topic = topics.find(([pattern]) => pattern.test(q))
    if (topic) reply = topic[1]
    else if (/\b(produk|katalog|kategori|stok|harga|termurah|termahal|tersedia|jual|rekomendasi)\b/.test(q)) {
      if (Date.now() >= expires) {
        cached = await loadCatalog()
        expires = Date.now() + 30_000
      }
      const words = new Set(q.match(/[\p{L}\p{N}]+/gu) || [])
      const matches = cached.filter(p => `${p.name} ${p.category.name}`.toLowerCase().split(/\s+/).some(w => words.has(w)))
      const list = matches.length ? matches : /\b(produk|katalog|kategori|termurah|termahal)\b/.test(q) ? cached : []
      const selected = /termahal/.test(q) ? list.slice(-1) : /termurah/.test(q) ? list.slice(0, 1) : list.slice(0, 10)
      reply = selected.length ? selected.map(p => `${p.name} — Rp${p.price.toLocaleString('id-ID')}/${p.unit}, stok ${p.stock} ${p.unit}`).join('\n') : 'Produk tidak ditemukan di katalog GROMAR.'
    } else if (/\b(gromar|marketplace|platform|fitur)\b/.test(q)) {
      reply = 'GROMAR adalah platform perdagangan pertanian dan kelautan. Kamu bisa belanja melalui Shop (/shop), mengajukan kerja sama pasokan di Kontrak (/contract), dan memantau transaksi di Pesanan (/orders).'
    }
  } catch {
    reply = 'Katalog produk belum bisa diakses. Silakan coba lagi sebentar.'
  }
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8')
  res.setHeader('Cache-Control', 'no-cache, no-transform')
  res.end(`data: ${JSON.stringify({ text: reply })}\n\ndata: [DONE]\n\n`)
}

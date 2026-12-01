import { Request, Response } from 'express'
import { prisma } from '../lib/prisma'

const guidance = 'Saya hanya membantu seputar produk GROMAR. Coba “daftar produk”, “produk termurah”, atau “stok tomat”.'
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
    if (/\b(produk|katalog|kategori|stok|harga|termurah|termahal|tersedia|jual|rekomendasi)\b/.test(q)) {
      if (Date.now() >= expires) {
        cached = await loadCatalog()
        expires = Date.now() + 30_000
      }
      const words = new Set(q.match(/[\p{L}\p{N}]+/gu) || [])
      const matches = cached.filter(p => `${p.name} ${p.category.name}`.toLowerCase().split(/\s+/).some(w => words.has(w)))
      const list = matches.length ? matches : /\b(produk|katalog|kategori|termurah|termahal)\b/.test(q) ? cached : []
      const selected = /termahal/.test(q) ? list.slice(-1) : /termurah/.test(q) ? list.slice(0, 1) : list.slice(0, 10)
      reply = selected.length ? selected.map(p => `${p.name} — Rp${p.price.toLocaleString('id-ID')}/${p.unit}, stok ${p.stock} ${p.unit}`).join('\n') : 'Produk tidak ditemukan di katalog GROMAR.'
    }
  } catch {
    reply = 'Katalog produk belum bisa diakses. Silakan coba lagi sebentar.'
  }
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8')
  res.setHeader('Cache-Control', 'no-cache, no-transform')
  res.end(`data: ${JSON.stringify({ text: reply })}\n\ndata: [DONE]\n\n`)
}

import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingCart,
  Store,
  Tag,
  Check,
  NotebookPen,
} from 'lucide-react'

const CART_STORAGE_KEY = 'kantinkita_cart'

function formatPrice(price) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(price)
}

function getCustomOptionsByCategory(category) {
  if (category === 'Minuman') {
    return {
      variantLabel: 'Tingkat Gula',
      variants: ['Normal Sugar', 'Less Sugar', 'No Sugar'],
      extrasLabel: 'Pilihan Tambahan',
      extras: [
        { id: 'es-banyak', label: 'Es Banyak', price: 0 },
        { id: 'es-sedikit', label: 'Es Sedikit', price: 0 },
        { id: 'tanpa-es', label: 'Tanpa Es', price: 0 },
      ],
    }
  }

  if (category === 'Camilan') {
    return {
      variantLabel: 'Pilihan Sambal',
      variants: ['Sambal Kecap', 'Sambal Pedas', 'Tanpa Sambal'],
      extrasLabel: 'Pilihan Tambahan',
      extras: [
        { id: 'extra-sambal', label: 'Extra Sambal', price: 2000 },
        { id: 'extra-saos', label: 'Saos Tomat / Sambal', price: 0 },
      ],
    }
  }

  return {
    variantLabel: 'Level Pedas',
    variants: ['Tidak Pedas', 'Level 1', 'Level 2', 'Level 3', 'Level 4', 'Level 5'],
    extrasLabel: 'Topping / Tambahan',
    extras: [
      { id: 'telur-ceplok', label: 'Telur Ceplok', price: 4000 },
      { id: 'nasi-extra', label: 'Extra Nasi', price: 3000 },
      { id: 'extra-sambal', label: 'Extra Sambal', price: 2000 },
      { id: 'kerupuk', label: 'Kerupuk', price: 2000 },
    ],
  }
}

export default function DetailMenu() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [menu, setMenu] = useState(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [selectedVariant, setSelectedVariant] = useState('')
  const [selectedExtras, setSelectedExtras] = useState([])
  const [note, setNote] = useState('')
  const [addedToast, setAddedToast] = useState(false)

  useEffect(() => {
    async function loadMenu() {
      try {
        const res = await fetch('/data/menus.json')
        const data = await res.json()
        const found = data.find((item) => item.id === id)
        setMenu(found || null)
        if (found) {
          const opts = getCustomOptionsByCategory(found.category)
          setSelectedVariant(opts.variants[0])
        }
      } catch (err) {
        console.error('Gagal memuat menu:', err)
      } finally {
        setLoading(false)
      }
    }
    loadMenu()
  }, [id])

  if (loading) {
    return (
      <div className="min-h-[70vh] bg-[#F8FAFC] px-5 py-16 text-center text-sm text-slate-500">
        Memuat detail menu...
      </div>
    )
  }

  if (!menu) {
    return (
      <div className="min-h-[70vh] bg-[#F8FAFC] px-5 py-16">
        <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-extrabold text-slate-900">
            Menu Tidak Ditemukan
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Menu yang kamu cari tidak tersedia.
          </p>
          <Link
            to="/kantin"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#CC0000] px-5 py-3 text-sm font-bold text-white transition hover:bg-red-800"
          >
            Kembali ke Daftar Kantin
          </Link>
        </div>
      </div>
    )
  }

  const options = getCustomOptionsByCategory(menu.category)
  const extrasTotal = selectedExtras.reduce((sum, extra) => sum + extra.price, 0)
  const unitPrice = menu.price + extrasTotal
  const totalPrice = unitPrice * quantity

  function toggleExtra(extra) {
    setSelectedExtras((prev) => {
      const exists = prev.some((item) => item.id === extra.id)
      if (exists) {
        return prev.filter((item) => item.id !== extra.id)
      }
      return [...prev, extra]
    })
  }

  function handleAddToCart(goToCart = false) {
    const existingCart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]')
    const extrasKey = selectedExtras
      .map((e) => e.id)
      .sort()
      .join(',')
    const cartItemId = `${menu.id}__${selectedVariant}__${extrasKey}__${note.trim()}`

    const existingIndex = existingCart.findIndex((item) => item.id === cartItemId)

    if (existingIndex >= 0) {
      existingCart[existingIndex].quantity += quantity
    } else {
      existingCart.push({
        id: cartItemId,
        menuId: menu.id,
        name: menu.name,
        canteen: menu.canteen,
        category: menu.category,
        image: menu.image,
        basePrice: menu.price,
        price: unitPrice,
        quantity,
        customOrder: {
          variantLabel: options.variantLabel,
          variant: selectedVariant,
          extras: selectedExtras,
          note: note.trim(),
        },
      })
    }

    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(existingCart))

    if (goToCart) {
      navigate('/keranjang')
    } else {
      setAddedToast(true)
      setTimeout(() => setAddedToast(false), 2000)
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-8">
      <div className="mx-auto max-w-5xl px-5 lg:px-8">
        {/* Tombol Kembali */}
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-slate-600 transition hover:text-[#CC0000]"
        >
          <ArrowLeft size={18} />
          Kembali
        </button>

        <div className="grid grid-cols-1 gap-7 lg:grid-cols-5">
          {/* Kolom Kiri: Gambar & Info Menu */}
          <div className="lg:col-span-2">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <img
                src={menu.image}
                alt={menu.name}
                className="h-64 w-full object-cover sm:h-72"
              />
              <div className="p-5">
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                  <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-3 py-1 text-[#CC0000]">
                    <Tag size={12} />
                    {menu.category}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-slate-600">
                    <Store size={12} />
                    {menu.canteen}
                  </span>
                </div>

                <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
                  {menu.name}
                </h1>

                <p className="mt-2 text-xl font-extrabold text-[#CC0000]">
                  {formatPrice(menu.price)}
                </p>

                <p className="mt-3 text-sm leading-6 text-slate-500">
                  {menu.description}
                </p>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Custom Order */}
          <div className="lg:col-span-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-extrabold text-slate-900">
                Custom Order
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Sesuaikan pesananmu sebelum dimasukkan ke keranjang.
              </p>

              {/* Pilihan Varian (Level Pedas / Gula / Sambal) */}
              <div className="mt-6">
                <p className="text-sm font-bold text-slate-800">
                  {options.variantLabel}{' '}
                  <span className="text-xs font-semibold text-[#CC0000]">
                    (Wajib)
                  </span>
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {options.variants.map((variant) => {
                    const active = selectedVariant === variant
                    return (
                      <button
                        key={variant}
                        type="button"
                        onClick={() => setSelectedVariant(variant)}
                        className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                          active
                            ? 'border-[#CC0000] bg-red-50 text-[#CC0000]'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {variant}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Pilihan Tambahan */}
              <div className="mt-6 border-t border-slate-100 pt-5">
                <p className="text-sm font-bold text-slate-800">
                  {options.extrasLabel}{' '}
                  <span className="text-xs font-normal text-slate-400">
                    (Opsional)
                  </span>
                </p>
                <div className="mt-3 space-y-2.5">
                  {options.extras.map((extra) => {
                    const checked = selectedExtras.some((e) => e.id === extra.id)
                    return (
                      <button
                        key={extra.id}
                        type="button"
                        onClick={() => toggleExtra(extra)}
                        className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition ${
                          checked
                            ? 'border-[#CC0000] bg-red-50'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <span className="flex items-center gap-3 font-semibold text-slate-800">
                          <span
                            className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                              checked
                                ? 'border-[#CC0000] bg-[#CC0000] text-white'
                                : 'border-slate-300 bg-white'
                            }`}
                          >
                            {checked && <Check size={13} />}
                          </span>
                          {extra.label}
                        </span>
                        <span className="font-bold text-slate-600">
                          {extra.price > 0 ? `+${formatPrice(extra.price)}` : 'Gratis'}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Catatan Khusus */}
              <div className="mt-6 border-t border-slate-100 pt-5">
                <label
                  htmlFor="custom-note"
                  className="inline-flex items-center gap-2 text-sm font-bold text-slate-800"
                >
                  <NotebookPen size={16} className="text-[#CC0000]" />
                  Catatan untuk Penjual
                  <span className="text-xs font-normal text-slate-400">
                    (Opsional)
                  </span>
                </label>
                <textarea
                  id="custom-note"
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Contoh: tanpa bawang goreng, sambal dipisah..."
                  className="mt-2.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-[#CC0000] focus:bg-white"
                />
              </div>

              {/* Jumlah & Total */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Kurangi jumlah"
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:border-[#CC0000] hover:text-[#CC0000]"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="min-w-8 text-center text-base font-extrabold text-slate-900">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Tambah jumlah"
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#CC0000] text-white transition hover:bg-red-800"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <div className="text-right">
                  <p className="text-xs font-semibold text-slate-400">
                    Total Harga
                  </p>
                  <p className="text-xl font-extrabold text-[#CC0000]">
                    {formatPrice(totalPrice)}
                  </p>
                </div>
              </div>

              {/* Tombol Aksi */}
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => handleAddToCart(false)}
                  className="flex items-center justify-center gap-2 rounded-xl border-2 border-[#CC0000] px-5 py-3.5 text-sm font-bold text-[#CC0000] transition hover:bg-red-50"
                >
                  <ShoppingCart size={18} />
                  Tambah ke Keranjang
                </button>
                <button
                  type="button"
                  onClick={() => handleAddToCart(true)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#CC0000] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-red-800"
                >
                  Pesan Sekarang
                </button>
              </div>

              {addedToast && (
                <div className="mt-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-center text-sm font-semibold text-green-700">
                  Berhasil ditambahkan ke keranjang!
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
import React, { useEffect, useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import {
  FileText,
  MessageCircle,
  Download,
  CheckCircle2,
  Clock,
  Globe,
  Settings,
  X,
} from 'lucide-react';

const SEED_ORDERS = [
  {
    id: 'ord-5021',
    number: '#5021',
    date: '2026-12-26',
    customer: 'Amina Bello',
    phone: '+2348095550142',
    paymentMethod: 'COD (Cash on Delivery)',
    status: 'cod_pending',
    currency: 'USD',
    items: [
      { name: 'Minimalist Ceramic Vase', qty: 1, price: 42 },
      { name: 'Express Shipping', qty: 1, price: 8 },
    ],
  },
  {
    id: 'ord-5020',
    number: '#5020',
    date: '2026-12-26',
    customer: 'James Miller',
    phone: '+14155550198',
    paymentMethod: 'Shopify Payments',
    status: 'paid',
    currency: 'USD',
    items: [
      { name: 'Organic Linen Bedding Set', qty: 1, price: 129 },
      { name: 'Pillowcase Pair (Ivory)', qty: 2, price: 24 },
    ],
  },
  {
    id: 'ord-5019',
    number: '#5019',
    date: '2026-12-25',
    customer: 'Priya Nair',
    phone: '+919820555123',
    paymentMethod: 'COD (Cash on Delivery)',
    status: 'paid',
    currency: 'USD',
    items: [{ name: 'Hydrating Botanical Serum', qty: 2, price: 32 }],
  },
];

const totalOf = (o) => o.items.reduce((s, i) => s + i.qty * i.price, 0);

export default function App() {
  const [lang, setLang] = useState('en');
  const zh = lang === 'zh';
  const [orders, setOrders] = useState(SEED_ORDERS);
  const [selected, setSelected] = useState(null);
  const [storeName, setStoreName] = useState('Northwind Goods');
  const [storeNote, setStoreNote] = useState('Thank you for shopping with us! Zero hidden fees.');
  const [showSettings, setShowSettings] = useState(false);
  const [busy, setBusy] = useState(false);
  const cardRef = useRef(null);

  useEffect(() => {
    try {
      window.shopify?.idToken?.();
    } catch {}
  }, []);

  const buildWaUrl = (order) => {
    const sum = totalOf(order).toFixed(2);
    const text =
      order.status === 'cod_pending'
        ? `Hello ${order.customer}! Confirming your COD order ${order.number} from ${storeName} (Total: $${sum}). Please reply YES so we can ship it right away. Thank you!`
        : `Hello ${order.customer}! Thank you for your order ${order.number} at ${storeName}. Payment received: $${sum}. Reply here anytime if you need help!`;
    const clean = order.phone.replace(/[^\d]/g, '');
    return `https://wa.me/${clean}?text=${encodeURIComponent(text)}`;
  };

  const downloadPdf = async () => {
    if (!cardRef.current || !selected) return;
    setBusy(true);
    try {
      const canvas = await html2canvas(cardRef.current, { scale: 2, backgroundColor: '#ffffff' });
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
      const w = pdf.internal.pageSize.getWidth() - 64;
      const h = (canvas.height * w) / canvas.width;
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 32, 32, w, h);
      pdf.save(`Invoice-${selected.number.replace('#', '')}.pdf`);
    } finally {
      setBusy(false);
    }
  };

  const markConfirmed = (id) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status: 'paid' } : o)));
    if (selected?.id === id) setSelected((p) => ({ ...p, status: 'paid' }));
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-700 text-white shadow-sm">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-extrabold text-slate-900">QuickBill</span>
                <span className="rounded bg-sky-50 px-1.5 py-0.5 text-[10px] font-bold text-sky-700 ring-1 ring-sky-200">
                  Zero Meta Fees
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                {zh ? 'PDF 发票收据 + 一键 WhatsApp 确认（0 额外消息费）' : 'PDF Invoices & 1-Click WhatsApp Order Confirm'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowSettings(true)}
              className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
            >
              <Settings className="h-3.5 w-3.5" /> {zh ? '设置' : 'Settings'}
            </button>
            <button
              onClick={() => setLang((l) => (l === 'en' ? 'zh' : 'en'))}
              className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
            >
              <Globe className="h-3.5 w-3.5" /> {zh ? 'EN' : '中文'}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 space-y-5">
        <div className="rounded-2xl bg-gradient-to-r from-sky-900 to-sky-700 p-5 text-white shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-sky-200">
              {zh ? '为什么商家从昂贵插件切换过来' : 'No Double-Billing • Transparent Pricing'}
            </div>
            <h1 className="mt-1 text-lg font-extrabold">
              {zh
                ? '免费 50 单/月 • Pro 仅 $7.99/月不限量（0 额外 Meta API 消息费）'
                : 'Free: 50 orders/mo • Pro: $7.99/mo unlimited (0 Meta per-message fees)'}
            </h1>
          </div>
          <span className="rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-bold text-emerald-200 ring-1 ring-emerald-300/30">
            wa.me Direct
          </span>
        </div>

        <div className="space-y-3">
          {orders.map((order) => (
            <div
              key={order.id}
              className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-extrabold text-slate-900">
                    {order.number}
                  </span>
                  {order.status === 'paid' ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                      <CheckCircle2 className="h-3.5 w-3.5" /> {zh ? '已确认/已付款' : 'Paid / Confirmed'}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700 ring-1 ring-amber-200">
                      <Clock className="h-3.5 w-3.5" /> {zh ? 'COD 待确认' : 'COD Pending'}
                    </span>
                  )}
                  <span className="text-xs text-slate-400">{order.date}</span>
                </div>
                <div className="mt-1 text-sm font-semibold text-slate-800">
                  {order.customer} • ${totalOf(order).toFixed(2)}
                </div>
                <div className="text-xs text-slate-500">{order.paymentMethod}</div>
              </div>

              <div className="flex flex-wrap gap-2">
                <a
                  href={buildWaUrl(order)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1fb85a]"
                >
                  <MessageCircle className="h-4 w-4" />
                  {order.status === 'cod_pending'
                    ? zh ? 'WhatsApp 确认 COD' : 'Confirm COD'
                    : zh ? '发 WhatsApp 收据' : 'Send Receipt'}
                </a>
                <button
                  onClick={() => setSelected(order)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-sky-800"
                >
                  <Download className="h-4 w-4" /> {zh ? 'PDF 发票' : 'PDF Invoice'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Invoice Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Invoice {selected.number}
              </h3>
              <button onClick={() => setSelected(null)} className="text-slate-400 hover:text-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div ref={cardRef} className="rounded-xl border border-slate-200 p-5 space-y-3 bg-white">
              <div className="flex justify-between items-start border-b border-dashed border-slate-200 pb-3">
                <div>
                  <div className="text-base font-extrabold text-sky-900">{storeName}</div>
                  <div className="text-xs text-slate-500">{selected.date}</div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] font-bold uppercase text-sky-700">Invoice</div>
                  <div className="font-mono text-xs font-bold">{selected.number}</div>
                </div>
              </div>
              <div className="text-xs">
                <span className="text-slate-400">Bill To: </span>
                <span className="font-bold text-slate-900">{selected.customer}</span>
              </div>
              <div className="space-y-1.5 text-xs">
                {selected.items.map((it, i) => (
                  <div key={i} className="flex justify-between">
                    <span>{it.name} × {it.qty}</span>
                    <span className="font-semibold">${(it.qty * it.price).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between rounded-lg bg-sky-50 px-3 py-2 text-sm font-extrabold text-sky-900">
                <span>TOTAL</span>
                <span>${totalOf(selected).toFixed(2)}</span>
              </div>
              <p className="text-center text-[11px] text-slate-400">{storeNote}</p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={downloadPdf}
                disabled={busy}
                className="rounded-xl bg-sky-700 py-2.5 text-xs font-bold text-white hover:bg-sky-800"
              >
                {busy ? 'Generating…' : 'Download PDF'}
              </button>
              {selected.status === 'cod_pending' ? (
                <button
                  onClick={() => markConfirmed(selected.id)}
                  className="rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  Mark Confirmed
                </button>
              ) : (
                <a
                  href={buildWaUrl(selected)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl bg-[#25D366] py-2.5 text-center text-xs font-bold text-white hover:bg-[#1fb85a]"
                >
                  Open WhatsApp
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Store Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Store Invoice Branding</h3>
              <button onClick={() => setShowSettings(false)}><X className="h-5 w-5 text-slate-400" /></button>
            </div>
            <input
              type="text"
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <textarea
              rows={2}
              value={storeNote}
              onChange={(e) => setStoreNote(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <button
              onClick={() => setShowSettings(false)}
              className="w-full rounded-xl bg-sky-700 py-2.5 text-xs font-bold text-white"
            >
              Save
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

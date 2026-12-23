import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownTrayIcon, ClipboardDocumentListIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import api from '../utils/api';

interface Product {
  _id: string;
  name: string;
  sku?: string;
  stock: number;
  minStock: number;
  unit: string;
  costPrice?: number;
  category?: { name: string };
  supplier?: { name: string };
}

type Filter = 'all' | 'out' | 'low';
const csvCell = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;

export default function InventoryAlerts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const load = () => {
    setLoading(true);
    setFailed(false);
    api.get<{ success: boolean; data: Product[] }>('/products/low-stock')
      .then((response) => setProducts(response.data.data))
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const counts = useMemo(() => ({
    all: products.length,
    out: products.filter((product) => product.stock === 0).length,
    low: products.filter((product) => product.stock > 0).length,
  }), [products]);

  const visible = useMemo(() => products
    .filter((product) => filter === 'all' || (filter === 'out' ? product.stock === 0 : product.stock > 0))
    .filter((product) => `${product.name} ${product.sku || ''} ${product.supplier?.name || ''}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => (a.stock - a.minStock) - (b.stock - b.minStock)), [products, filter, search]);

  const exportCsv = () => {
    const rows = [['Product', 'SKU', 'Stock', 'Minimum stock', 'Suggested reorder', 'Supplier', 'Unit cost'], ...visible.map((product) => [product.name, product.sku || '', product.stock, product.minStock, Math.max(product.minStock * 2 - product.stock, product.minStock || 1), product.supplier?.name || '', product.costPrice || 0])];
    const blob = new Blob([`\uFEFF${rows.map((row) => row.map(csvCell).join(',')).join('\r\n')}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `stock-alerts-${new Date().toISOString().slice(0, 10)}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
    toast.success('Stock alert report downloaded');
  };

  return <div className="p-6 md:p-8 space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h1 className="text-2xl font-bold text-slate-900">Stock Alerts</h1><p className="mt-1 text-sm text-slate-500">Review products at or below their minimum stock level.</p></div>
      <div className="flex gap-2"><button className="btn-ghost" onClick={exportCsv} disabled={!visible.length}><ArrowDownTrayIcon className="w-4 h-4" /> Export list</button><Link className="btn-primary" to="/purchase-orders"><ClipboardDocumentListIcon className="w-4 h-4" /> Purchase Orders</Link></div>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {([['all', 'Needs attention', counts.all], ['out', 'Out of stock', counts.out], ['low', 'Low stock', counts.low]] as const).map(([key, label, count]) => <button key={key} onClick={() => setFilter(key)} className={`card p-4 text-left transition ring-1 ${filter === key ? 'ring-primary' : 'ring-transparent'}`}><p className="text-2xl font-bold text-slate-900">{count}</p><p className="text-xs text-slate-500 mt-1">{label}</p></button>)}
    </div>

    <div className="flex flex-wrap items-center gap-3"><input className="input max-w-sm" placeholder="Search product, SKU, or supplier..." value={search} onChange={(event) => setSearch(event.target.value)} /><span className="text-xs text-slate-500">Suggested reorder raises stock to twice the minimum.</span></div>

    {failed ? <div role="alert" className="card p-6"><p className="text-sm text-slate-600">Could not load stock alerts.</p><button className="btn-primary mt-3" onClick={load}>Try again</button></div> : <div className="card p-0 overflow-x-auto"><table className="w-full min-w-[760px]"><thead className="bg-gray-50"><tr>{['Product', 'SKU', 'On hand', 'Minimum', 'Suggested reorder', 'Supplier'].map((heading) => <th className="th" key={heading}>{heading}</th>)}</tr></thead><tbody>
      {loading ? <tr><td className="td text-center py-10" colSpan={6}>Loading stock alerts...</td></tr> : visible.length ? visible.map((product) => <tr className="tr" key={product._id}><td className="td font-medium">{product.name}<span className="block text-xs text-slate-400">{product.category?.name || 'Uncategorized'}</span></td><td className="td font-mono text-xs text-slate-500">{product.sku || '—'}</td><td className="td"><span className={`badge ${product.stock === 0 ? 'badge-red' : 'badge-amber'}`}>{product.stock} {product.unit}</span></td><td className="td">{product.minStock} {product.unit}</td><td className="td font-semibold">{Math.max(product.minStock * 2 - product.stock, product.minStock || 1)} {product.unit}</td><td className="td">{product.supplier?.name || <span className="text-amber-600">No supplier assigned</span>}</td></tr>) : <tr><td colSpan={6} className="td py-12 text-center"><ExclamationTriangleIcon className="w-7 h-7 mx-auto mb-2 text-green-500" /><p className="font-medium text-slate-700">{products.length ? 'No products match this search.' : 'Inventory is healthy.'}</p><p className="text-sm text-slate-500 mt-1">{products.length ? 'Try another product or supplier name.' : 'Products appear here when stock reaches their minimum level.'}</p></td></tr>}
    </tbody></table></div>}
  </div>;
}

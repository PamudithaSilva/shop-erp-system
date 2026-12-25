import { useEffect, useState } from 'react';
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import api from '../utils/api';

interface ProductAlert {
  _id: string;
  name: string;
  sku?: string;
  stock: number;
  minStock: number;
  unit: string;
  supplier?: { name: string };
}

export default function InventoryAlerts() {
  const [products, setProducts] = useState<ProductAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(false);
    api.get<{ success: boolean; data: ProductAlert[] }>('/products/low-stock')
      .then(({ data }) => { if (active) setProducts(data.data); })
      .catch(() => { if (active) setLoadError(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [attempt]);

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Stock Alerts</h1>
        <p className="mt-1 text-sm text-slate-500">Products at or below their minimum stock level.</p>
      </div>

      {loading ? (
        <div role="status" className="card p-6 text-sm text-slate-500">Loading stock alerts...</div>
      ) : loadError ? (
        <div role="alert" className="card p-6 max-w-lg">
          <h2 className="text-lg font-bold text-slate-900">Stock alerts unavailable</h2>
          <p className="mt-2 text-slate-600">We couldn't load stock alerts. Check your connection and try again.</p>
          <button className="btn-primary mt-4" onClick={() => setAttempt((value) => value + 1)}>Try again</button>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="flex items-center gap-2 border-b border-slate-100 bg-red-50 px-5 py-3 text-sm font-medium text-red-700">
            <ExclamationTriangleIcon className="h-5 w-5" />
            {products.length} {products.length === 1 ? 'product needs' : 'products need'} attention
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px]">
              <thead>
                <tr>{['Product', 'SKU', 'In stock', 'Minimum', 'Supplier'].map((heading) => <th className="th" key={heading}>{heading}</th>)}</tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr className="tr" key={product._id}>
                    <td className="td font-medium">{product.name}</td>
                    <td className="td text-slate-500">{product.sku || '—'}</td>
                    <td className="td font-semibold text-red-600">{product.stock} {product.unit}</td>
                    <td className="td">{product.minStock} {product.unit}</td>
                    <td className="td text-slate-500">{product.supplier?.name || '—'}</td>
                  </tr>
                ))}
                {products.length === 0 && (
                  <tr><td colSpan={5} className="td py-10 text-center text-slate-500">All products are sufficiently stocked.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

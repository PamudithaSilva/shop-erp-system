import { useEffect, useState } from 'react';
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import api from '../utils/api';

interface InventoryAlertProduct {
  _id: string;
  name: string;
  sku?: string;
  stock: number;
  minStock: number;
  unit: string;
  category?: { name: string };
  supplier?: { name: string };
}

export default function InventoryAlerts() {
  const [products, setProducts] = useState<InventoryAlertProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<{ data: InventoryAlertProduct[] }>('/products/low-stock')
      .then(({ data }) => setProducts(data.data))
      .catch(() => toast.error('Could not load inventory alerts'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-6 space-y-4">
      <div>
        <h1 className="text-xl font-bold">Inventory Alerts</h1>
        <p className="text-sm text-gray-500">Products at or below their minimum stock level.</p>
      </div>
      <div className="card p-0 overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              {['Product', 'SKU', 'Category', 'Stock', 'Minimum stock', 'Supplier'].map((heading) => (
                <th key={heading} className="th">{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="td text-center text-gray-400 py-10">Loading inventory alerts...</td></tr>
            ) : products.length ? products.map((product) => (
              <tr className="tr" key={product._id}>
                <td className="td font-medium">{product.name}</td>
                <td className="td">{product.sku || '—'}</td>
                <td className="td">{product.category?.name || '—'}</td>
                <td className="td text-amber-600 font-medium">{product.stock} {product.unit}</td>
                <td className="td">{product.minStock} {product.unit}</td>
                <td className="td">{product.supplier?.name || '—'}</td>
              </tr>
            )) : (
              <tr>
                <td colSpan={6} className="td text-center text-gray-400 py-10">
                  <ExclamationTriangleIcon className="w-7 h-7 mx-auto mb-2" />
                  No low-stock products.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import type { Product, ProductCreate } from './types/product';
import { productApi } from './services/api';
import { ProductList } from './components/ProductList';
import { ProductForm } from './components/ProductForm';
import { ChatPanel } from './components/ChatPanel';

function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showChat, setShowChat] = useState(false);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const data = await productApi.getAll();
      setProducts(data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch products. Make sure the backend is running.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleCreate = async (data: ProductCreate) => {
    try {
      await productApi.create(data);
      setShowForm(false);
      fetchProducts();
    } catch (err) {
      setError('Failed to create product');
      console.error(err);
    }
  };

  const handleUpdate = async (data: ProductCreate) => {
    if (!editingProduct) return;
    try {
      await productApi.update(editingProduct.id, data);
      setEditingProduct(null);
      setShowForm(false);
      fetchProducts();
    } catch (err) {
      setError('Failed to update product');
      console.error(err);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await productApi.delete(id);
      fetchProducts();
    } catch (err) {
      setError('Failed to delete product');
      console.error(err);
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingProduct(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="py-8 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <header className="mb-8 p-6 bg-white rounded-2xl border border-gray-100 shadow-lg shadow-indigo-100/50">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 bg-clip-text text-transparent">
                  Product Management
                </h1>
                <p className="text-gray-500 mt-1">Manage your inventory with ease</p>
              </div>
              <button
                onClick={() => setShowForm(true)}
                className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl font-semibold shadow-lg shadow-indigo-200 hover:shadow-indigo-300 hover:from-indigo-600 hover:to-purple-600 transform hover:-translate-y-0.5 transition-all duration-200"
              >
                <span className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Add Product
                </span>
              </button>
            </div>
          </header>

          {/* Error Alert */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex justify-between items-center">
              <span className="text-red-600">{error}</span>
              <button
                onClick={() => setError(null)}
                className="text-red-400 hover:text-red-600 p-1 hover:bg-red-100 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          )}

          {/* Main Content */}
          <main className="bg-white rounded-2xl border border-gray-100 shadow-lg shadow-indigo-100/50 overflow-hidden">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-500 rounded-full animate-spin mb-4"></div>
                <p className="text-gray-400">Loading products...</p>
              </div>
            ) : (
              <ProductList
                products={products}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            )}
          </main>

          {/* Footer Stats */}
          <div className="mt-6 grid grid-cols-3 gap-4">
            <div className="p-4 bg-white rounded-xl border border-gray-100 shadow-md shadow-indigo-100/30">
              <p className="text-gray-500 text-sm">Total Products</p>
              <p className="text-2xl font-bold text-gray-800">{products.length}</p>
            </div>
            <div className="p-4 bg-white rounded-xl border border-gray-100 shadow-md shadow-indigo-100/30">
              <p className="text-gray-500 text-sm">Total Stock</p>
              <p className="text-2xl font-bold text-gray-800">{products.reduce((sum, p) => sum + p.stock, 0)}</p>
            </div>
            <div className="p-4 bg-white rounded-xl border border-gray-100 shadow-md shadow-indigo-100/30">
              <p className="text-gray-500 text-sm">Total Value</p>
              <p className="text-2xl font-bold bg-gradient-to-r from-emerald-500 to-teal-500 bg-clip-text text-transparent">
                ${products.reduce((sum, p) => sum + p.price * p.stock, 0).toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {showForm && (
        <ProductForm
          product={editingProduct}
          onSubmit={editingProduct ? handleUpdate : handleCreate}
          onCancel={handleCloseForm}
        />
      )}

      {/* Chat Toggle Button */}
      {!showChat && (
        <button
          onClick={() => setShowChat(true)}
          className="fixed right-4 bottom-4 w-14 h-14 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-full shadow-lg shadow-indigo-200 hover:shadow-indigo-300 hover:from-indigo-600 hover:to-purple-600 transform hover:scale-105 transition-all duration-200 flex items-center justify-center z-40"
        >
          <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
        </button>
      )}

      {/* Chat Panel */}
      <ChatPanel
        isOpen={showChat}
        onClose={() => setShowChat(false)}
        onCommandExecuted={fetchProducts}
      />
    </div>
  );
}

export default App;

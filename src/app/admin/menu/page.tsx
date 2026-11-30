'use client';

import React, { useState, useEffect } from 'react';
import AdminHeader from '@/components/admin/AdminHeader';
import Toast from '@/components/admin/Toast';
import ConfirmModal from '@/components/admin/ConfirmModal';
import ImagePicker from '@/components/admin/ImagePicker';
import { MenuItem, MenuCategory } from '@/types';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Check,
  X,
  Sparkles,
  UtensilsCrossed,
  Upload,
} from 'lucide-react';

export default function AdminMenuPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    categoryId: '',
    description: '',
    price: '',
    image: '',
    isVeg: true,
    isAvailable: true,
    isFeatured: false,
  });

  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Confirmation Modal State
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Toast Notification State
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [itemsRes, catRes] = await Promise.all([
        fetch('/api/admin/menu'),
        fetch('/api/admin/categories'),
      ]);

      const itemsData = await itemsRes.json();
      const catData = await catRes.json();

      if (itemsData.items) setItems(itemsData.items);
      if (catData.categories) setCategories(catData.categories);
    } catch {
      setToast({ type: 'error', message: 'Failed to load menu items' });
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setEditingItem(null);
    setFormData({
      name: '',
      categoryId: categories[0]?.id || '',
      description: '',
      price: '',
      image: '',
      isVeg: true,
      isAvailable: true,
      isFeatured: false,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item: MenuItem) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      categoryId: item.categoryId,
      description: item.description || '',
      price: item.price.toString(),
      image: item.image || '',
      isVeg: item.isVeg,
      isAvailable: item.isAvailable,
      isFeatured: item.isFeatured,
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    const isDirty =
      editingItem
        ? formData.name !== editingItem.name ||
          formData.categoryId !== editingItem.categoryId ||
          formData.price !== editingItem.price.toString() ||
          formData.description !== (editingItem.description || '') ||
          formData.image !== (editingItem.image || '') ||
          formData.isVeg !== editingItem.isVeg ||
          formData.isAvailable !== editingItem.isAvailable ||
          formData.isFeatured !== editingItem.isFeatured
        : Boolean(
            formData.name.trim() ||
              formData.price.trim() ||
              formData.description.trim() ||
              formData.image.trim()
          );

    if (isDirty) {
      if (!window.confirm('You have unsaved changes. Discard them?')) return;
    }
    setIsModalOpen(false);
  };

  const handleImageUpload = async (file: File) => {
    setUploadingImage(true);
    const body = new FormData();
    body.append('file', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to upload image');

      setFormData((prev) => ({ ...prev, image: data.imageUrl }));
      setToast({ type: 'success', message: 'Food image uploaded successfully!' });
    } catch (err: any) {
      setToast({ type: 'error', message: err.message || 'Failed to upload image' });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.categoryId || !formData.price) {
      setToast({ type: 'error', message: 'Please fill in all required fields.' });
      return;
    }

    setSaving(true);
    try {
      const url = '/api/admin/menu';
      const method = editingItem ? 'PUT' : 'POST';
      const payload = editingItem ? { ...formData, id: editingItem.id } : formData;

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save menu item');

      setToast({
        type: 'success',
        message: editingItem ? 'Menu item updated!' : 'New menu item created!',
      });
      setIsModalOpen(false);
      fetchData();
    } catch (err: any) {
      setToast({ type: 'error', message: err.message || 'Operation failed' });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleAvailability = async (item: MenuItem) => {
    try {
      const res = await fetch('/api/admin/menu', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id, isAvailable: !item.isAvailable }),
      });
      if (!res.ok) throw new Error('Failed to update status');

      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, isAvailable: !i.isAvailable } : i))
      );
      setToast({
        type: 'success',
        message: `${item.name} marked as ${!item.isAvailable ? 'Available' : 'Unavailable'}`,
      });
    } catch {
      setToast({ type: 'error', message: 'Failed to toggle availability' });
    }
  };

  const handleToggleFeatured = async (item: MenuItem) => {
    try {
      const res = await fetch('/api/admin/menu', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id, isFeatured: !item.isFeatured }),
      });
      if (!res.ok) throw new Error('Failed to update status');

      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, isFeatured: !i.isFeatured } : i))
      );
      setToast({
        type: 'success',
        message: `${item.name} ${!item.isFeatured ? 'added to' : 'removed from'} featured list`,
      });
    } catch {
      setToast({ type: 'error', message: 'Failed to toggle featured status' });
    }
  };

  const confirmDelete = async () => {
    if (!deletingId) return;

    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/menu?id=${deletingId}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete');

      setItems((prev) => prev.filter((i) => i.id !== deletingId));
      setToast({ type: 'success', message: 'Menu item deleted successfully' });
    } catch (err: any) {
      setToast({ type: 'error', message: err.message || 'Deletion failed' });
    } finally {
      setDeleting(false);
      setDeletingId(null);
    }
  };

  // Filter items
  const filteredItems = items.filter((item) => {
    if (categoryFilter !== 'all' && item.categoryId !== categoryFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category?.name.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="flex-1 pb-12 bg-gray-50">
      <AdminHeader
        title="Menu Management"
        subtitle="Add, edit, delete, and control availability of restaurant dishes"
      />

      {toast && (
        <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />
      )}

      <ConfirmModal
        isOpen={Boolean(deletingId)}
        loading={deleting}
        title="Delete Menu Item?"
        message="Are you sure you want to delete this menu item? This action will permanently remove it from the public website."
        onConfirm={confirmDelete}
        onCancel={() => setDeletingId(null)}
      />

      <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-5">
        {/* Top Controls Bar */}
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200 shadow-sm p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto">
            {/* Search */}
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-green-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search dish name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-full pl-10 pr-4 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 min-h-[44px]"
              />
            </div>

            {/* Category Filter */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full sm:w-auto bg-gray-50 border border-gray-200 rounded-full px-4 py-2 text-sm text-gray-800 focus:outline-none focus:border-green-500 min-h-[44px]"
            >
              <option value="all">All Categories ({items.length})</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={openAddModal}
            className="w-full md:w-auto px-5 py-2.5 rounded-full text-sm font-bold bg-green-600 hover:bg-green-700 text-white shadow flex items-center justify-center gap-2 transition min-h-[44px] focus:outline-none focus:ring-2 focus:ring-green-600"
          >
            <Plus className="w-4 h-4" /> Add Menu Item
          </button>
        </div>

        {/* Menu Data: Mobile Card View (below md) + Desktop Table (md and above) */}
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-sm text-green-700">Loading menu data...</div>
          ) : filteredItems.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <UtensilsCrossed className="w-10 h-10 text-green-300 mx-auto" />
              <p className="text-sm font-bold text-gray-700">No menu items found</p>
              <p className="text-xs text-gray-400">Click &ldquo;Add Menu Item&rdquo; above to create one.</p>
            </div>
          ) : (
            <>
              {/* MOBILE CARDS (visible on < md) */}
              <div className="md:hidden divide-y divide-gray-100">
                {filteredItems.map((item) => (
                  <div key={item.id} className="p-4 space-y-3 hover:bg-green-50/20 transition">
                    <div className="flex items-start gap-3">
                      <img
                        src={
                          item.image ||
                          'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=120&q=80'
                        }
                        alt={item.name}
                        className="w-16 h-16 rounded-2xl object-cover border border-gray-200 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-bold text-gray-900 text-sm truncate">{item.name}</h3>
                          <span className="font-mono font-bold text-green-700 text-sm shrink-0">
                            ₹{item.price.toFixed(0)}
                          </span>
                        </div>
                        <p className="text-xs text-green-700 font-semibold mt-0.5">
                          {item.category?.name || 'Unassigned'}
                        </p>
                        {item.description && (
                          <p className="text-xs text-gray-400 line-clamp-2 mt-1">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-gray-50">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {item.isVeg ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-green-100 text-green-700 border border-green-300">
                            Veg
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-100 text-red-700 border border-red-300">
                            Non-Veg
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => handleToggleAvailability(item)}
                          className={`px-3 py-1.5 min-h-[36px] rounded-full text-xs font-bold transition inline-flex items-center gap-1 ${
                            item.isAvailable
                              ? 'bg-green-100 text-green-700 border border-green-300'
                              : 'bg-red-100 text-red-600 border border-red-200'
                          }`}
                        >
                          {item.isAvailable ? (
                            <><Check className="w-3 h-3" /> Available</>
                          ) : (
                            <><X className="w-3 h-3" /> Hidden</>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleFeatured(item)}
                          aria-label="Toggle Featured"
                          title="Toggle Featured"
                          className={`p-2 min-h-[36px] min-w-[36px] rounded-xl border flex items-center justify-center transition ${
                            item.isFeatured
                              ? 'bg-yellow-100 text-yellow-600 border-yellow-300'
                              : 'text-gray-300 border-gray-200 hover:text-yellow-500'
                          }`}
                        >
                          <Sparkles className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          aria-label={`Edit ${item.name}`}
                          className="p-2.5 min-h-[44px] min-w-[44px] rounded-xl text-blue-600 hover:bg-blue-50 border border-blue-100 transition flex items-center justify-center"
                          title="Edit Item"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingId(item.id)}
                          aria-label={`Delete ${item.name}`}
                          className="p-2.5 min-h-[44px] min-w-[44px] rounded-xl text-red-500 hover:bg-red-50 border border-red-100 transition flex items-center justify-center"
                          title="Delete Item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* DESKTOP TABLE (visible on md and above) */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 text-xs text-gray-500 uppercase tracking-wider bg-gray-50">
                      <th className="py-4 px-4">Item &amp; Image</th>
                      <th className="py-4 px-4">Category</th>
                      <th className="py-4 px-4">Price</th>
                      <th className="py-4 px-4">Dietary</th>
                      <th className="py-4 px-4 text-center">Available</th>
                      <th className="py-4 px-4 text-center">Featured</th>
                      <th className="py-4 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-gray-700">
                    {filteredItems.map((item) => (
                      <tr key={item.id} className="hover:bg-green-50/40 transition">
                        <td className="py-3 px-4 flex items-center gap-3">
                          <img
                            src={
                              item.image ||
                              'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=100&q=80'
                            }
                            alt={item.name}
                            className="w-10 h-10 rounded-xl object-cover border border-gray-200 shrink-0"
                          />
                          <div>
                            <p className="font-semibold text-gray-900 text-sm">{item.name}</p>
                            <p className="text-xs text-gray-400 line-clamp-1 max-w-xs">
                              {item.description}
                            </p>
                          </div>
                        </td>

                        <td className="py-3 px-4 text-green-700 font-medium text-xs">
                          {item.category?.name || 'Unassigned'}
                        </td>

                        <td className="py-3 px-4 font-mono font-bold text-green-700">
                          ₹{item.price.toFixed(0)}
                        </td>

                        <td className="py-3 px-4">
                          {item.isVeg ? (
                            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700 border border-green-300">
                              Veg
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700 border border-red-300">
                              Non-Veg
                            </span>
                          )}
                        </td>

                        <td className="py-3 px-4 text-center">
                          <button
                            type="button"
                            onClick={() => handleToggleAvailability(item)}
                            className={`px-3 py-1.5 min-h-[36px] rounded-full text-xs font-bold transition inline-flex items-center gap-1 ${
                              item.isAvailable
                                ? 'bg-green-100 text-green-700 border border-green-300'
                                : 'bg-red-100 text-red-600 border border-red-200'
                            }`}
                          >
                            {item.isAvailable ? (
                              <><Check className="w-3 h-3" /> Available</>
                            ) : (
                              <><X className="w-3 h-3" /> Hidden</>
                            )}
                          </button>
                        </td>

                        <td className="py-3 px-4 text-center">
                          <button
                            type="button"
                            onClick={() => handleToggleFeatured(item)}
                            aria-label="Toggle Featured"
                            className={`p-2 min-h-[36px] min-w-[36px] rounded-xl transition ${
                              item.isFeatured
                                ? 'bg-yellow-100 text-yellow-500 border border-yellow-300'
                                : 'text-gray-300 hover:text-yellow-400'
                            }`}
                            title="Toggle Featured"
                          >
                            <Sparkles className="w-4 h-4" />
                          </button>
                        </td>

                        <td className="py-3 px-4 text-right space-x-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            aria-label={`Edit ${item.name}`}
                            className="p-2.5 min-h-[44px] min-w-[44px] rounded-xl text-blue-500 hover:bg-blue-50 border border-transparent hover:border-blue-200 transition inline-flex items-center justify-center"
                            title="Edit Item"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingId(item.id)}
                            aria-label={`Delete ${item.name}`}
                            className="p-2.5 min-h-[44px] min-w-[44px] rounded-xl text-red-400 hover:bg-red-50 border border-transparent hover:border-red-200 transition inline-flex items-center justify-center"
                            title="Delete Item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Add / Edit Item Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white max-w-xl w-full p-5 sm:p-7 rounded-3xl border border-gray-200 shadow-2xl relative my-auto max-h-[92vh] overflow-y-auto">
            <button
              type="button"
              onClick={handleCloseModal}
              aria-label="Close dialog"
              className="absolute top-4 right-4 sm:top-5 sm:right-5 p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition min-h-[44px] min-w-[44px] flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-lg font-extrabold text-gray-900 mb-5 flex items-center gap-2">
              <UtensilsCrossed className="w-5 h-5 text-green-600" />
              {editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                  Dish Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Paneer Tikka Pizza"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 min-h-[44px]"
                />
              </div>

              {/* Category & Price */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                    Category *
                  </label>
                  <select
                    required
                    value={formData.categoryId}
                    onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-800 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 min-h-[44px]"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="99"
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 font-mono min-h-[44px]"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Short description of the dish..."
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
                />
              </div>

              {/* Food Image Upload & URL */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                  Food Image
                </label>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  {formData.image && (
                    <img
                      src={formData.image}
                      alt="Preview"
                      className="w-14 h-14 rounded-xl object-cover border border-gray-200 shrink-0 mx-auto sm:mx-0"
                    />
                  )}
                  <input
                    type="text"
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    placeholder="Image URL or upload file..."
                    className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-green-500 min-h-[44px]"
                  />
                  <label className="px-4 py-2.5 rounded-xl bg-green-50 border border-green-200 text-green-700 text-sm font-semibold cursor-pointer hover:bg-green-100 transition shrink-0 flex items-center justify-center gap-1.5 min-h-[44px]">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingImage ? 'Uploading...' : 'Upload'}</span>
                    <ImagePicker onCropped={handleImageUpload} width={1200} height={720} disabled={uploadingImage} />
                  </label>
                </div>
              </div>

              {/* Toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-gray-50 border border-gray-200 cursor-pointer hover:bg-green-50 transition min-h-[44px]">
                  <input
                    type="checkbox"
                    checked={formData.isVeg}
                    onChange={(e) => setFormData({ ...formData, isVeg: e.target.checked })}
                    className="rounded accent-green-600 w-4 h-4"
                  />
                  <span className="text-xs font-semibold text-gray-700">Vegetarian</span>
                </label>

                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-gray-50 border border-gray-200 cursor-pointer hover:bg-green-50 transition min-h-[44px]">
                  <input
                    type="checkbox"
                    checked={formData.isAvailable}
                    onChange={(e) => setFormData({ ...formData, isAvailable: e.target.checked })}
                    className="rounded accent-green-600 w-4 h-4"
                  />
                  <span className="text-xs font-semibold text-gray-700">Available</span>
                </label>

                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-gray-50 border border-gray-200 cursor-pointer hover:bg-green-50 transition min-h-[44px]">
                  <input
                    type="checkbox"
                    checked={formData.isFeatured}
                    onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                    className="rounded accent-green-600 w-4 h-4"
                  />
                  <span className="text-xs font-semibold text-gray-700">Featured</span>
                </label>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 transition min-h-[44px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl text-sm font-bold bg-green-600 hover:bg-green-700 text-white shadow transition min-h-[44px] disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editingItem ? 'Save Changes' : 'Create Dish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

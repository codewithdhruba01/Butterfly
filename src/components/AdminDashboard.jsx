import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CATEGORIES } from '../data/defaultProducts';
import {
  X,
  PlusCircle,
  Package,
  Layers,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  RotateCcw,
  LogOut,
  ShoppingBag,
  DollarSign,
  TrendingUp,
  Image,
  Sparkles,
  Save
} from 'lucide-react';

export const AdminDashboard = () => {
  const {
    products,
    updateProductPrice,
    toggleProductStock,
    addProduct,
    updateProduct,
    deleteProduct,
    resetProducts,
    bookings,
    updateBookingStatus,
    isAdminOpen,
    setIsAdminOpen,
    logoutAdmin
  } = useApp();

  const [activeTab, setActiveTab] = useState('inventory'); // 'inventory' | 'add' | 'bookings'
  const [adminSearch, setAdminSearch] = useState('');

  // Add Item Form State
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Deshi Daru');
  const [newPrice, setNewPrice] = useState('');
  const [newVolume, setNewVolume] = useState('750ml');
  const [newAlcohol, setNewAlcohol] = useState('42.8%');
  const [newStock, setNewStock] = useState(true);
  const [newBadge, setNewBadge] = useState('New Arrival');
  const [newDescription, setNewDescription] = useState('');
  const [newImage, setNewImage] = useState('https://images.unsplash.com/photo-1569529465841-dfecdab7503b?w=600&auto=format&fit=crop&q=80');

  // Edit Modal State
  const [editingItem, setEditingItem] = useState(null);

  if (!isAdminOpen) return null;

  // Preset image suggestions for easy picking
  const imagePresets = [
    { label: 'Deshi Earthen Bottle', url: 'https://images.unsplash.com/photo-1569529465841-dfecdab7503b?w=600&auto=format&fit=crop&q=80' },
    { label: 'Whiskey Classic Glass', url: 'https://images.unsplash.com/photo-1527281400683-1aae777175f8?w=600&auto=format&fit=crop&q=80' },
    { label: 'Dark Rum Bottle', url: 'https://images.unsplash.com/photo-1614313511387-1436a4480ebb?w=600&auto=format&fit=crop&q=80' },
    { label: 'Chilled Beer Bottle', url: 'https://images.unsplash.com/photo-1608270191754-051838621d95?w=600&auto=format&fit=crop&q=80' },
    { label: 'Premium Vodka', url: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=600&auto=format&fit=crop&q=80' },
    { label: 'Fine Red Wine', url: 'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?w=600&auto=format&fit=crop&q=80' }
  ];

  const handleAddNewItem = (e) => {
    e.preventDefault();
    if (!newName.trim() || !newPrice) {
      alert('Kripya Daru ka Name aur Price zaroor dalein!');
      return;
    }

    addProduct({
      name: newName,
      category: newCategory,
      price: newPrice,
      volume: newVolume,
      alcohol: newAlcohol,
      stock: newStock,
      badge: newBadge,
      description: newDescription || `${newName} premium selection bottle.`,
      image: newImage
    });

    // Reset Form
    setNewName('');
    setNewPrice('');
    setNewDescription('');
    setActiveTab('inventory');
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editingItem) return;

    updateProduct(editingItem.id, editingItem);
    setEditingItem(null);
  };

  const inStockCount = products.filter(p => p.stock).length;
  const outOfStockCount = products.filter(p => !p.stock).length;

  const filteredInventory = products.filter(p => {
    const q = adminSearch.toLowerCase();
    return p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
  });

  return (
    <div className="admin-modal-overlay">
      <div className="admin-modal-container">
        {/* Admin Header */}
        <div className="admin-header">
          <div className="admin-header-title">
            <span className="admin-crown-badge">👑 Admin Panel</span>
            <h2>Deshi Daru Management Dashboard</h2>
            <p>Maintain daru names, update prices, toggle stock & add new inventory items</p>
          </div>
          <div className="admin-header-actions">
            <button
              onClick={() => {
                logoutAdmin();
                setIsAdminOpen(false);
              }}
              className="admin-logout-btn"
              title="Admin Logout"
            >
              <LogOut size={16} />
              <span>Logout</span>
            </button>
            <button
              onClick={() => setIsAdminOpen(false)}
              className="admin-close-btn"
              title="Close Dashboard"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Quick Stats Cards */}
        <div className="admin-stats-bar">
          <div className="admin-stat-card">
            <Package size={22} className="stat-icon amber" />
            <div>
              <div className="stat-val">{products.length}</div>
              <div className="stat-lbl">Kul Daru Items</div>
            </div>
          </div>
          <div className="admin-stat-card">
            <CheckCircle size={22} className="stat-icon green" />
            <div>
              <div className="stat-val">{inStockCount}</div>
              <div className="stat-lbl">In Stock (Available)</div>
            </div>
          </div>
          <div className="admin-stat-card">
            <XCircle size={22} className="stat-icon red" />
            <div>
              <div className="stat-val">{outOfStockCount}</div>
              <div className="stat-lbl">Stock Khatam (Out)</div>
            </div>
          </div>
          <div className="admin-stat-card">
            <ShoppingBag size={22} className="stat-icon purple" />
            <div>
              <div className="stat-val">{bookings.length}</div>
              <div className="stat-lbl">Total Bookings</div>
            </div>
          </div>
        </div>

        {/* Dashboard Tabs Navigation */}
        <div className="admin-tabs-nav">
          <button
            onClick={() => setActiveTab('inventory')}
            className={`admin-tab-btn ${activeTab === 'inventory' ? 'active' : ''}`}
          >
            <Layers size={18} />
            <span>Manage Inventory & Prices ({products.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('add')}
            className={`admin-tab-btn ${activeTab === 'add' ? 'active' : ''}`}
          >
            <PlusCircle size={18} />
            <span>+ Add New Daru Item</span>
          </button>
          <button
            onClick={() => setActiveTab('bookings')}
            className={`admin-tab-btn ${activeTab === 'bookings' ? 'active' : ''}`}
          >
            <ShoppingBag size={18} />
            <span>Customer Bookings ({bookings.length})</span>
          </button>
        </div>

        {/* TAB 1: INVENTORY & STOCK MANAGEMENT */}
        {activeTab === 'inventory' && (
          <div className="admin-tab-content">
            <div className="admin-inventory-toolbar">
              <input
                type="text"
                placeholder="Search inventory by name or category..."
                value={adminSearch}
                onChange={(e) => setAdminSearch(e.target.value)}
                className="admin-search-input"
              />
              <div className="admin-inventory-right">
                <button
                  onClick={() => {
                    if (window.confirm('Kya aap sure hain? Sabhi changes reset hokar original catalog restore ho jayega.')) {
                      resetProducts();
                    }
                  }}
                  className="reset-catalog-btn"
                  title="Default catalog restore karein"
                >
                  <RotateCcw size={15} />
                  <span>Reset Default Catalog</span>
                </button>
              </div>
            </div>

            <div className="admin-table-wrapper">
              <table className="admin-data-table">
                <thead>
                  <tr>
                    <th>Item / Bottle</th>
                    <th>Category</th>
                    <th>Current Price (₹)</th>
                    <th>Stock Status</th>
                    <th>Quick Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInventory.map((item) => (
                    <tr key={item.id} className={!item.stock ? 'row-out-stock' : ''}>
                      <td>
                        <div className="table-item-cell">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="table-thumb"
                            onError={(e) => {
                              e.target.style.display = 'none';
                            }}
                          />
                          <div>
                            <div className="table-item-name">{item.name}</div>
                            <div className="table-item-meta">
                              {item.volume} • {item.alcohol || '40%'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="table-category-badge">{item.category}</span>
                      </td>
                      <td>
                        <div className="table-price-editor">
                          <span className="rupee-sign">₹</span>
                          <input
                            type="number"
                            defaultValue={item.price}
                            key={item.price}
                            onBlur={(e) => updateProductPrice(item.id, e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                updateProductPrice(item.id, e.target.value);
                                e.target.blur();
                              }
                            }}
                            className="table-price-input"
                            title="Naya price likhkar bahar click karein ya Enter dabayein"
                          />
                        </div>
                      </td>
                      <td>
                        <button
                          onClick={() => toggleProductStock(item.id)}
                          className={`stock-toggle-switch ${item.stock ? 'switch-in' : 'switch-out'}`}
                          title="Click to toggle Stock Status"
                        >
                          {item.stock ? (
                            <>
                              <CheckCircle size={15} />
                              <span>In Stock</span>
                            </>
                          ) : (
                            <>
                              <XCircle size={15} />
                              <span>Stock Khatam</span>
                            </>
                          )}
                        </button>
                      </td>
                      <td>
                        <div className="table-action-btns">
                          <button
                            onClick={() => setEditingItem({ ...item })}
                            className="btn-tbl-edit"
                            title="Edit Full Details (Name, Price, Category)"
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(`"${item.name}" ko catalog se delete karein?`)) {
                                deleteProduct(item.id);
                              }
                            }}
                            className="btn-tbl-delete"
                            title="Delete Item"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: ADD NEW ITEM */}
        {activeTab === 'add' && (
          <div className="admin-tab-content">
            <form onSubmit={handleAddNewItem} className="add-item-form-grid">
              <div className="form-card-section">
                <h3>1. Daru Ki Basic Information</h3>

                <div className="form-row">
                  <div className="form-field full-width">
                    <label>Daru / Liquor ka Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Royal Challenge Classic Whiskey / Santra No. 1"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="form-row two-cols">
                  <div className="form-field">
                    <label>Category *</label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="form-select"
                    >
                      {CATEGORIES.filter(c => c !== 'All').map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Price (₹ Rupees) *</label>
                    <input
                      type="number"
                      required
                      min="10"
                      placeholder="e.g. 650"
                      value={newPrice}
                      onChange={(e) => setNewPrice(e.target.value)}
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="form-row three-cols">
                  <div className="form-field">
                    <label>Bottle Volume</label>
                    <input
                      type="text"
                      placeholder="e.g. 750ml / 650ml"
                      value={newVolume}
                      onChange={(e) => setNewVolume(e.target.value)}
                      className="form-input"
                    />
                  </div>
                  <div className="form-field">
                    <label>Alcohol ABV %</label>
                    <input
                      type="text"
                      placeholder="e.g. 42.8%"
                      value={newAlcohol}
                      onChange={(e) => setNewAlcohol(e.target.value)}
                      className="form-input"
                    />
                  </div>
                  <div className="form-field">
                    <label>Badge Tag</label>
                    <input
                      type="text"
                      placeholder="e.g. Bestseller / Special"
                      value={newBadge}
                      onChange={(e) => setNewBadge(e.target.value)}
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-field full-width">
                    <label>Initial Stock Status</label>
                    <div className="radio-stock-group">
                      <label className={`stock-radio-label ${newStock ? 'selected' : ''}`}>
                        <input
                          type="radio"
                          name="newStock"
                          checked={newStock}
                          onChange={() => setNewStock(true)}
                        />
                        <span>🟢 In Stock (Available for Booking)</span>
                      </label>
                      <label className={`stock-radio-label ${!newStock ? 'selected' : ''}`}>
                        <input
                          type="radio"
                          name="newStock"
                          checked={!newStock}
                          onChange={() => setNewStock(false)}
                        />
                        <span>🔴 Out of Stock (Khatam)</span>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="form-field full-width">
                  <label>Description / Taste Notes</label>
                  <textarea
                    rows={2}
                    placeholder="Short description of taste, aroma, distill notes..."
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    className="form-textarea"
                  />
                </div>
              </div>

              <div className="form-card-section">
                <h3>2. Bottle Image Selection</h3>

                <div className="form-field full-width">
                  <label>Image URL</label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={newImage}
                    onChange={(e) => setNewImage(e.target.value)}
                    className="form-input"
                  />
                </div>

                <div className="preset-images-label">
                  <Image size={15} />
                  <span>Ya niche diye gaye sample photo chuney:</span>
                </div>
                <div className="image-presets-grid">
                  {imagePresets.map((preset, idx) => (
                    <div
                      key={idx}
                      className={`preset-thumb-card ${newImage === preset.url ? 'active' : ''}`}
                      onClick={() => setNewImage(preset.url)}
                    >
                      <img src={preset.url} alt={preset.label} />
                      <span>{preset.label}</span>
                    </div>
                  ))}
                </div>

                <div className="new-item-preview">
                  <h4>Preview:</h4>
                  <div className="mini-preview-card">
                    <img src={newImage} alt="Preview" />
                    <div>
                      <strong>{newName || 'Daru Name Yahan Aayega'}</strong>
                      <div>₹{newPrice || '0'} • {newCategory}</div>
                    </div>
                  </div>
                </div>

                <button type="submit" className="add-product-submit-btn">
                  <PlusCircle size={18} />
                  <span>Naya Item Catalog Me Add Karein</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 3: CUSTOMER BOOKINGS & ORDERS */}
        {activeTab === 'bookings' && (
          <div className="admin-tab-content">
            {bookings.length === 0 ? (
              <div className="empty-bookings-box">
                <ShoppingBag size={48} className="empty-booking-icon" />
                <h3>Abhi tak koi booking order nahi aaya hai</h3>
                <p>Jaise hi customer website se daru book karega, sabhi details yahan dikhegi.</p>
              </div>
            ) : (
              <div className="bookings-grid">
                {bookings.map((booking) => (
                  <div key={booking.id} className="booking-admin-card">
                    <div className="booking-card-header">
                      <div>
                        <span className="booking-id-tag">{booking.id}</span>
                        <div className="booking-time">{booking.timestamp}</div>
                      </div>
                      <select
                        value={booking.status}
                        onChange={(e) => updateBookingStatus(booking.id, e.target.value)}
                        className={`booking-status-select status-${booking.status.toLowerCase().replace(/\s+/g, '-')}`}
                      >
                        <option value="Confirmed">Confirmed</option>
                        <option value="Out for Delivery">Out for Delivery</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>

                    <div className="booking-customer-info">
                      <div><strong>Customer:</strong> {booking.customerName}</div>
                      <div><strong>Phone:</strong> {booking.phone}</div>
                      <div><strong>Address:</strong> {booking.address}</div>
                      <div><strong>Order Type:</strong> {booking.orderType}</div>
                      <div><strong>Payment:</strong> {booking.paymentMethod}</div>
                    </div>

                    <div className="booking-items-list">
                      <div className="items-title">Booked Items:</div>
                      {booking.items.map((it, idx) => (
                        <div key={idx} className="booking-item-line">
                          <span>{it.quantity}x {it.product.name} ({it.product.volume})</span>
                          <span>₹{it.product.price * it.quantity}</span>
                        </div>
                      ))}
                    </div>

                    <div className="booking-total-row">
                      <span>Total Amount:</span>
                      <strong>₹{booking.totalAmount}</strong>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* EDIT ITEM POPUP MODAL */}
        {editingItem && (
          <div className="edit-modal-backdrop" onClick={() => setEditingItem(null)}>
            <div className="edit-modal-box" onClick={(e) => e.stopPropagation()}>
              <div className="edit-modal-header">
                <h3>Edit Daru Details</h3>
                <button onClick={() => setEditingItem(null)} className="close-edit-btn">
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSaveEdit} className="edit-form">
                <div className="form-field">
                  <label>Daru Name</label>
                  <input
                    type="text"
                    required
                    value={editingItem.name}
                    onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                    className="form-input"
                  />
                </div>

                <div className="form-row two-cols">
                  <div className="form-field">
                    <label>Category</label>
                    <select
                      value={editingItem.category}
                      onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                      className="form-select"
                    >
                      {CATEGORIES.filter(c => c !== 'All').map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Price (₹)</label>
                    <input
                      type="number"
                      required
                      value={editingItem.price}
                      onChange={(e) => setEditingItem({ ...editingItem, price: e.target.value })}
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="form-row two-cols">
                  <div className="form-field">
                    <label>Volume</label>
                    <input
                      type="text"
                      value={editingItem.volume || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, volume: e.target.value })}
                      className="form-input"
                    />
                  </div>
                  <div className="form-field">
                    <label>Stock Status</label>
                    <select
                      value={editingItem.stock ? 'true' : 'false'}
                      onChange={(e) => setEditingItem({ ...editingItem, stock: e.target.value === 'true' })}
                      className="form-select"
                    >
                      <option value="true">🟢 In Stock</option>
                      <option value="false">🔴 Out of Stock</option>
                    </select>
                  </div>
                </div>

                <div className="form-field">
                  <label>Image URL</label>
                  <input
                    type="url"
                    value={editingItem.image}
                    onChange={(e) => setEditingItem({ ...editingItem, image: e.target.value })}
                    className="form-input"
                  />
                </div>

                <div className="form-field">
                  <label>Description</label>
                  <textarea
                    rows={2}
                    value={editingItem.description || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                    className="form-textarea"
                  />
                </div>

                <div className="edit-modal-actions">
                  <button type="button" onClick={() => setEditingItem(null)} className="btn-cancel">
                    Cancel
                  </button>
                  <button type="submit" className="btn-save">
                    <Save size={16} />
                    <span>Save Changes</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};


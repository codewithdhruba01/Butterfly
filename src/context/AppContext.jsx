import React, { createContext, useContext, useState, useEffect } from 'react';
import { DEFAULT_PRODUCTS } from '../data/defaultProducts';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // 1. Theme State (Light / Dark)
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('deshi_theme');
      if (saved) return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const metaColor = document.querySelector('meta[name="color-scheme"]');
    if (metaColor) metaColor.content = theme;
    localStorage.setItem('deshi_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  // 2. Products State (Stored in localStorage)
  const [products, setProducts] = useState(() => {
    try {
      const saved = localStorage.getItem('deshi_products');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Failed to parse saved products:', e);
    }
    return DEFAULT_PRODUCTS;
  });

  useEffect(() => {
    localStorage.setItem('deshi_products', JSON.stringify(products));
  }, [products]);

  // 3. Cart State
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('deshi_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('deshi_cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product) => {
    if (!product.stock) {
      showToast('Yeh daru filhal out of stock hai!', 'warning');
      return;
    }
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { id: product.id, product, quantity: 1 }];
    });
    showToast(`${product.name} cart me add ho gaya! 🍾`, 'success');
  };

  const removeFromCart = (productId) => {
    setCart(prev => prev.filter(item => item.id !== productId));
    showToast('Item cart se hata diya gaya', 'info');
  };

  const updateCartQuantity = (productId, delta) => {
    setCart(prev => {
      return prev
        .map(item => {
          if (item.id === productId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean);
    });
  };

  const clearCart = () => setCart([]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  // 4. Admin Management Actions
  const [isAdmin, setIsAdmin] = useState(() => {
    return localStorage.getItem('deshi_is_admin') === 'true';
  });

  const loginAdmin = (pin) => {
    if (pin === '1234' || pin === 'admin') {
      setIsAdmin(true);
      localStorage.setItem('deshi_is_admin', 'true');
      showToast('Admin Mode Sakriya Ho Gaya! 👑', 'success');
      return true;
    }
    showToast('Galat PIN! Default PIN: 1234 hai', 'error');
    return false;
  };

  const logoutAdmin = () => {
    setIsAdmin(false);
    localStorage.removeItem('deshi_is_admin');
    showToast('Admin mode se logout ho gaye', 'info');
  };

  // Quick Price Update
  const updateProductPrice = (id, newPrice) => {
    const numPrice = Number(newPrice);
    if (isNaN(numPrice) || numPrice < 0) {
      showToast('Kripya valid price dalein!', 'error');
      return false;
    }
    setProducts(prev =>
      prev.map(p => (p.id === id ? { ...p, price: numPrice } : p))
    );
    showToast('Price successfully update ho gaya!', 'success');
    return true;
  };

  // Quick Stock Status Toggle (In Stock / Out of Stock)
  const toggleProductStock = (id) => {
    let updatedStatus = false;
    setProducts(prev =>
      prev.map(p => {
        if (p.id === id) {
          updatedStatus = !p.stock;
          return { ...p, stock: updatedStatus };
        }
        return p;
      })
    );
    showToast(
      updatedStatus ? 'Daru Stock me aa gayi! 🟢' : 'Daru Out of Stock mark ho gayi! 🔴',
      'info'
    );
  };

  // Add New Product
  const addProduct = (productData) => {
    const newId = 'dd-' + Date.now().toString().slice(-6);
    const newProduct = {
      id: newId,
      name: productData.name.trim(),
      category: productData.category || 'Deshi Daru',
      price: Number(productData.price) || 100,
      volume: productData.volume?.trim() || '750ml',
      alcohol: productData.alcohol?.trim() || '40%',
      stock: Boolean(productData.stock),
      rating: 4.5,
      description: productData.description?.trim() || 'Deshi Daru premium selection bottle.',
      image: productData.image?.trim() || 'https://images.unsplash.com/photo-1569529465841-dfecdab7503b?w=600&auto=format&fit=crop&q=80',
      badge: productData.badge?.trim() || 'New Arrival'
    };

    setProducts(prev => [newProduct, ...prev]);
    showToast(`"${newProduct.name}" catalog me add ho gaya! ✨`, 'success');
    return true;
  };

  // Update existing product details
  const updateProduct = (id, updatedData) => {
    setProducts(prev =>
      prev.map(p => (p.id === id ? { ...p, ...updatedData, price: Number(updatedData.price) } : p))
    );
    showToast('Product details update ho gayi!', 'success');
  };

  // Delete product
  const deleteProduct = (id) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    showToast('Product catalog se delete kar diya gaya', 'warning');
  };

  // Reset to default catalog
  const resetProducts = () => {
    setProducts(DEFAULT_PRODUCTS);
    localStorage.setItem('deshi_products', JSON.stringify(DEFAULT_PRODUCTS));
    showToast('Default catalog reset ho gaya!', 'info');
  };

  // 5. Booking / Orders Management
  const [bookings, setBookings] = useState(() => {
    try {
      const saved = localStorage.getItem('deshi_bookings');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('deshi_bookings', JSON.stringify(bookings));
  }, [bookings]);

  const placeBooking = (customerData) => {
    const bookingId = 'BK-' + Math.floor(100000 + Math.random() * 900000);
    const newBooking = {
      id: bookingId,
      customerName: customerData.name,
      phone: customerData.phone,
      address: customerData.address,
      orderType: customerData.orderType || 'Home Delivery',
      paymentMethod: customerData.paymentMethod || 'Cash On Delivery',
      items: [...cart],
      subtotal: cartSubtotal,
      deliveryFee: 40,
      totalAmount: cartSubtotal + 40,
      status: 'Confirmed',
      timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
    };

    setBookings(prev => [newBooking, ...prev]);
    clearCart();
    return newBooking;
  };

  const updateBookingStatus = (bookingId, status) => {
    setBookings(prev =>
      prev.map(b => (b.id === bookingId ? { ...b, status } : b))
    );
    showToast(`Order status "${status}" update ho gaya`, 'info');
  };

  // 6. UI Navigation & Filters
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isAdminAuthOpen, setIsAdminAuthOpen] = useState(false);

  // 7. Toast Alerts
  const [toast, setToast] = useState(null);
  const showToast = (message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast(null);
    }, 3200);
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        products,
        cart,
        cartCount,
        cartSubtotal,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        isAdmin,
        loginAdmin,
        logoutAdmin,
        updateProductPrice,
        toggleProductStock,
        addProduct,
        updateProduct,
        deleteProduct,
        resetProducts,
        bookings,
        placeBooking,
        updateBookingStatus,
        selectedCategory,
        setSelectedCategory,
        searchQuery,
        setSearchQuery,
        sortBy,
        setSortBy,
        isCartOpen,
        setIsCartOpen,
        isAdminOpen,
        setIsAdminOpen,
        isAdminAuthOpen,
        setIsAdminAuthOpen,
        toast,
        showToast
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);


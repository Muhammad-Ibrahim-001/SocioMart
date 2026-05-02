// app/context/CartContext.tsx
import { createContext, useContext, useState, useEffect } from 'react';

interface CartItem {
  product_id:   number;
  name:         string;
  price:        number;
  quantity:     number;
  vendor_id:    number;
  shop_name:    string;
  delivery_fee: number;
}

interface CartContextType {
  items:       CartItem[];
  vendor_id:   number | null;
  shop_name:   string;
  delivery_fee:number;
  addItem:     (item: Omit<CartItem, 'quantity'>) => void;
  removeItem:  (product_id: number) => void;
  updateQty:   (product_id: number, quantity: number) => void;
  clearCart:   () => void;
  totalItems:  number;
  totalPrice:  number;
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items,     setItems]     = useState<CartItem[]>([]);
  const [vendor_id, setVendorId]  = useState<number | null>(null);
  const [shop_name, setShopName]  = useState('');
  const [delivery_fee, setDeliveryFee] = useState(20);

  // Persist cart to localStorage
  useEffect(() => {
    const saved = localStorage.getItem('cart');
    if (saved) {
      const { items, vendor_id, shop_name, delivery_fee } = JSON.parse(saved);
      setItems(items || []);
      setVendorId(vendor_id || null);
      setShopName(shop_name || '');
      setDeliveryFee(delivery_fee || 20);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify({ items, vendor_id, shop_name, delivery_fee }));
  }, [items, vendor_id, shop_name, delivery_fee]);

  // Sync across tabs
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'cart' && e.newValue) {
        const { items, vendor_id, shop_name } = JSON.parse(e.newValue);
        setItems(items || []);
        setVendorId(vendor_id || null);
        setShopName(shop_name || '');
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  function addItem(item: Omit<CartItem, 'quantity'>) {
    // If adding from a different shop, clear cart first
    if (vendor_id && vendor_id !== item.vendor_id) {
      if (!confirm(`Your cart has items from ${shop_name}. Clear cart and add from ${item.shop_name}?`)) {
        return;
      }
      setItems([]);
    }

    setVendorId(item.vendor_id);
    setShopName(item.shop_name);
    setDeliveryFee(item.delivery_fee);

    setItems(prev => {
      const existing = prev.find(i => i.product_id === item.product_id);
      if (existing) {
        return prev.map(i => i.product_id === item.product_id
          ? { ...i, quantity: i.quantity + 1 }
          : i
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  }

  function removeItem(product_id: number) {
    setItems(prev => {
      const updated = prev.filter(i => i.product_id !== product_id);
      if (updated.length === 0) { setVendorId(null); setShopName(''); }
      return updated;
    });
  }

  function updateQty(product_id: number, quantity: number) {
    if (quantity <= 0) { removeItem(product_id); return; }
    setItems(prev => prev.map(i => i.product_id === product_id ? { ...i, quantity } : i));
  }

  function clearCart() {
    setItems([]);
    setVendorId(null);
    setShopName('');
    setDeliveryFee(20);
    localStorage.removeItem('cart');
  }

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <CartContext.Provider value={{
      items, vendor_id, shop_name, delivery_fee,
      addItem, removeItem, updateQty, clearCart,
      totalItems, totalPrice,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNotification } from './NotificationContext';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [restaurantId, setRestaurantId] = useState(null);
  const { showToast } = useNotification();

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    const savedRestId = localStorage.getItem('cartRestaurantId');
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart));
      } catch (e) {
        console.error(e);
      }
    }
    if (savedRestId) {
      setRestaurantId(savedRestId);
    }
  }, []);

  // Save to localStorage when changed
  const saveCart = (items, restId) => {
    setCartItems(items);
    setRestaurantId(restId);
    localStorage.setItem('cart', JSON.stringify(items));
    if (restId) {
      localStorage.setItem('cartRestaurantId', restId);
    } else {
      localStorage.removeItem('cartRestaurantId');
    }
  };

  const addToCart = (item, restId) => {
    if (restaurantId && restaurantId !== restId) {
      // Prompt user or automatically clear (let's automatically clear and show notification to be user friendly, or prevent and notify)
      const confirmClear = window.confirm("You already have items from another restaurant in your cart. Clear cart and add this item instead?");
      if (!confirmClear) return;
      
      const newItems = [{ ...item, quantity: 1 }];
      saveCart(newItems, restId);
      showToast(`Cart cleared and item from new restaurant added!`);
      return;
    }

    const existingIndex = cartItems.findIndex((cartItem) => cartItem._id === item._id);
    let newItems = [...cartItems];

    if (existingIndex > -1) {
      newItems[existingIndex].quantity += 1;
    } else {
      newItems.push({ ...item, quantity: 1 });
    }

    saveCart(newItems, restId || restaurantId);
    showToast(`Added ${item.name} to cart`);
  };

  const removeFromCart = (itemId) => {
    const existingIndex = cartItems.findIndex((cartItem) => cartItem._id === itemId);
    if (existingIndex === -1) return;

    let newItems = [...cartItems];
    if (newItems[existingIndex].quantity > 1) {
      newItems[existingIndex].quantity -= 1;
    } else {
      newItems.splice(existingIndex, 1);
    }

    const nextRestId = newItems.length === 0 ? null : restaurantId;
    saveCart(newItems, nextRestId);
    showToast(`Removed item from cart`);
  };

  const clearCart = () => {
    saveCart([], null);
  };

  const cartTotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <CartContext.Provider value={{ cartItems, restaurantId, addToCart, removeFromCart, clearCart, cartTotal }}>
      {children}
    </CartContext.Provider>
  );
};

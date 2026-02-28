import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { api } from '../services/api';
import './Cart.css';

const Cart = () => {
  const { items, updateQuantity, removeItem, getSubtotal, getDiscount, getTotal, promoCode, applyPromo, removePromo } = useCart();
  const navigate = useNavigate();
  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleApplyPromo = async () => {
    if (!promoInput.trim()) return;
    setPromoError('');
    setLoading(true);
    try {
      const promo = await api.validatePromoCode(promoInput);
      applyPromo(promo.code, (getSubtotal() * promo.discount_percentage) / 100);
      setPromoInput('');
    } catch (error) {
      setPromoError(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="cart-empty">
        <div className="empty-cart-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="9" cy="21" r="1"></circle>
            <circle cx="20" cy="21" r="1"></circle>
            <path d="m1 1 4 4h16l-2.5 9H7.5"></path>
          </svg>
        </div>
        <h2>Your cart is empty</h2>
        <p>Looks like you haven't added anything to your cart yet.</p>
        <Link to="/products" className="continue-shopping-btn">Continue Shopping</Link>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-container">
        <h1>Shopping Cart ({items.length} items)</h1>
        
        <div className="cart-content">
          <div className="cart-items">
            <div className="cart-header">
              <span>Product</span>
              <span>Quantity</span>
              <span>Price</span>
              <span>Total</span>
            </div>
            
            {items.map((item) => (
              <div key={item.productId} className="cart-item">
                <div className="item-product">
                  <img src={item.image} alt={item.name} />
                  <div className="item-details">
                    <h3>{item.name}</h3>
                    <button 
                      className="remove-btn"
                      onClick={() => removeItem(item.productId)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
                
                <div className="item-quantity">
                  <div className="quantity-controls">
                    <button onClick={() => updateQuantity(item.productId, item.quantity - 1)}>-</button>
                    <span>{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.productId, item.quantity + 1)}>+</button>
                  </div>
                </div>
                
                <div className="item-price">
                  ${item.price.toFixed(2)}
                </div>
                
                <div className="item-total">
                  ${(item.price * item.quantity).toFixed(2)}
                </div>
              </div>
            ))}
          </div>
          
          <div className="cart-summary">
            <h2>Order Summary</h2>
            
            <div className="summary-row">
              <span>Subtotal</span>
              <span>${getSubtotal().toFixed(2)}</span>
            </div>
            
            {promoCode && (
              <div className="summary-row discount">
                <span>Discount</span>
                <span>-${getDiscount().toFixed(2)}</span>
              </div>
            )}
            
            <div className="promo-section">
              {promoCode ? (
                <div className="promo-applied">
                  <span>Promo: {promoCode}</span>
                  <button onClick={removePromo}>Remove</button>
                </div>
              ) : (
                <>
                  <input
                    type="text"
                    placeholder="Enter promo code"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                  />
                  <button 
                    onClick={handleApplyPromo}
                    disabled={loading || !promoInput.trim()}
                  >
                    Apply
                  </button>
                  {promoError && <p className="promo-error">{promoError}</p>}
                </>
              )}
            </div>
            
            <div className="summary-row shipping">
              <span>Shipping</span>
              <span>Free</span>
            </div>
            
            <div className="summary-row total">
              <span>Total</span>
              <span>${getTotal().toFixed(2)}</span>
            </div>
            
            <button 
              className="checkout-btn"
              onClick={() => navigate('/checkout')}
            >
              Proceed to Checkout
            </button>
            
            <Link to="/products" className="continue-link">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;

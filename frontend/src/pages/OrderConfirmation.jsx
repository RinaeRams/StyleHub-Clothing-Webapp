import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import './OrderConfirmation.css';

const OrderConfirmation = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const data = await api.getOrder(id);
        setOrder(data);
      } catch (error) {
        console.error('Error fetching order:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!order) {
    return (
      <div className="order-error">
        <h2>Order not found</h2>
        <Link to="/">Go Home</Link>
      </div>
    );
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="order-confirmation">
      <div className="confirmation-container">
        <div className="success-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
            <polyline points="22 4 12 14.01 9 11.01"></polyline>
          </svg>
        </div>

        <h1>Thank You for Your Order!</h1>
        <p className="order-number">Order #{order.id}</p>
        <p className="order-date">Placed on {formatDate(order.created_at)}</p>

        <div className="order-status">
          <span className={`status-badge ${order.status}`}>{order.status}</span>
        </div>

        <div className="order-details">
          <div className="details-section">
            <h3>Shipping Address</h3>
            <p>{order.shipping_name}</p>
            <p>{order.shipping_address}</p>
            <p>{order.shipping_city}, {order.shipping_postal_code}</p>
            <p>{order.shipping_country}</p>
            <p>{order.shipping_phone}</p>
          </div>

          <div className="details-section">
            <h3>Payment Method</h3>
            <p>{order.payment_method === 'card' ? 'Credit/Debit Card' : 'PayPal'}</p>
          </div>
        </div>

        <div className="order-items">
          <h3>Order Items</h3>
          {order.items && order.items.map((item) => (
            <div key={item.id} className="order-item">
              <img src={item.image} alt={item.name} />
              <div className="item-info">
                <h4>{item.name}</h4>
                <p>Quantity: {item.quantity}</p>
              </div>
              <span className="item-price">${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
        </div>

        <div className="order-total">
          <span>Total</span>
          <span>${parseFloat(order.total_amount).toFixed(2)}</span>
        </div>

        <div className="confirmation-actions">
          <Link to="/orders" className="view-orders-btn">View Orders</Link>
          <Link to="/products" className="continue-btn">Continue Shopping</Link>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;

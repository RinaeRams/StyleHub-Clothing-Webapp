import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import './Orders.css';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await api.getOrders();
        setOrders(data);
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatStatus = (status) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="orders-page">
      <div className="orders-container">
        <h1>My Orders</h1>

        {orders.length === 0 ? (
          <div className="no-orders">
            <p>You haven't placed any orders yet.</p>
            <Link to="/products" className="shop-btn">Start Shopping</Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <div key={order.id} className="order-card">
                <div className="order-header">
                  <div className="order-info">
                    <span className="order-id">Order #{order.id}</span>
                    <span className="order-date">{formatDate(order.created_at)}</span>
                  </div>
                  <span className={`status-badge ${order.status}`}>
                    {formatStatus(order.status)}
                  </span>
                </div>

                <div className="order-details">
                  <div className="detail-item">
                    <span className="label">Shipping Address</span>
                    <span className="value">
                      {order.shipping_address}, {order.shipping_city} {order.shipping_postal_code}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Payment Method</span>
                    <span className="value">
                      {order.payment_method === 'card' ? 'Credit/Debit Card' : 'PayPal'}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Total</span>
                    <span className="value total">${parseFloat(order.total_amount).toFixed(2)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;

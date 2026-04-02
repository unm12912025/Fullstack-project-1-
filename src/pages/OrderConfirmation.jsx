import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./OrderConfirmation.css";

export default function OrderConfirmation() {
  const location = useLocation();
  const navigate = useNavigate();
  const { order } = location.state || {};

  useEffect(() => {
    if (!order) {
      navigate("/");
    }
  }, [order, navigate]);

  if (!order) return null;

  return (
    <div className="confirmation-page">
      <div className="confirmation-card">
        <div className="success-icon">✓</div>
        <h1>Order Confirmed!</h1>
        <p className="confirmation-message">
          Thank you for your purchase. Your order has been successfully placed.
        </p>

        <div className="order-details">
          <div className="detail-row">
            <span>Order Number</span>
            <span className="order-number">{order.orderNumber}</span>
          </div>
          <div className="detail-row">
            <span>Order Date</span>
            <span>{new Date(order.createdAt).toLocaleDateString("en-IN")}</span>
          </div>
          <div className="detail-row">
            <span>Total Amount</span>
            <span className="total-amount">₹{order.pricing.total.toLocaleString("en-IN")}</span>
          </div>
          <div className="detail-row">
            <span>Payment Method</span>
            <span className="payment-method">{order.payment.method.toUpperCase()}</span>
          </div>
          <div className="detail-row">
            <span>Status</span>
            <span className="status-badge">{order.status}</span>
          </div>
        </div>

        <div className="shipping-info">
          <h3>Shipping Address</h3>
          <p>{order.shippingAddress.street}</p>
          <p>{order.shippingAddress.city}, {order.shippingAddress.state}</p>
          <p>{order.shippingAddress.zipCode}</p>
          <p>{order.shippingAddress.country}</p>
        </div>

        <div className="order-items">
          <h3>Order Items</h3>
          {order.items.map((item, index) => (
            <div key={index} className="order-item">
              <span className="item-name">{item.name}</span>
              <span className="item-details">
                × {item.quantity} = ₹{(item.price * item.quantity).toLocaleString("en-IN")}
              </span>
            </div>
          ))}
        </div>

        <div className="confirmation-actions">
          <button className="primary-btn" onClick={() => navigate("/orders")}>
            View My Orders
          </button>
          <button className="secondary-btn" onClick={() => navigate("/")}>
            Continue Shopping
          </button>
        </div>

        <p className="support-note">
          Need help? Contact our support team at support@luxe.com
        </p>
      </div>
    </div>
  );
}

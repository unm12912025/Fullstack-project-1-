import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { cartAPI, orderAPI } from "../services/api";
import "./CheckoutPage.css";

export default function CheckoutPage() {
  const navigate = useNavigate();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [errors, setErrors] = useState({});
  
  const [shippingAddress, setShippingAddress] = useState({
    street: "",
    city: "",
    state: "",
    zipCode: "",
    country: "India",
    phone: "",
  });

  const [paymentMethod, setPaymentMethod] = useState("cod");
  const sameAsShipping = true;

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      const response = await cartAPI.getCart();
      setCart(response.data.cart);
      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch cart:", error);
      setLoading(false);
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!shippingAddress.street.trim()) newErrors.street = "Street address is required";
    if (!shippingAddress.city.trim()) newErrors.city = "City is required";
    if (!shippingAddress.state.trim()) newErrors.state = "State is required";
    if (!shippingAddress.zipCode.trim()) newErrors.zipCode = "ZIP code is required";
    if (!shippingAddress.phone.trim()) newErrors.phone = "Phone number is required";
    return newErrors;
  };

  const handlePlaceOrder = async () => {
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setPlacingOrder(true);

    try {
      const orderData = {
        shippingAddress,
        billingAddress: sameAsShipping ? shippingAddress : shippingAddress,
        payment: { method: paymentMethod },
      };

      const response = await orderAPI.createOrder(orderData);
      
      // Navigate to order confirmation
      navigate("/order-confirmation", { 
        state: { order: response.data.order } 
      });
    } catch (error) {
      console.error("Failed to place order:", error);
      setErrors({ submit: error.message || "Failed to place order. Please try again." });
      setPlacingOrder(false);
    }
  };

  if (loading) {
    return <div className="checkout-loading">Loading...</div>;
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="checkout-empty">
        <h2>Your cart is empty</h2>
        <p>Add some items to your cart before checkout.</p>
        <button onClick={() => navigate("/")}>Continue Shopping</button>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="checkout-header">
        <h1>Checkout</h1>
        <button className="back-btn" onClick={() => navigate("/")}>← Back to Shopping</button>
      </div>

      <div className="checkout-content">
        <div className="checkout-form">
          {/* Shipping Address */}
          <section className="checkout-section">
            <h2>Shipping Address</h2>
            <div className="form-grid">
              <div className="form-group full-width">
                <label>Street Address</label>
                <input
                  type="text"
                  value={shippingAddress.street}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, street: e.target.value })}
                  placeholder="123 Main Street, Apartment 4B"
                  className={errors.street ? "error" : ""}
                />
                {errors.street && <span className="error-msg">{errors.street}</span>}
              </div>

              <div className="form-group">
                <label>City</label>
                <input
                  type="text"
                  value={shippingAddress.city}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                  placeholder="Mumbai"
                  className={errors.city ? "error" : ""}
                />
                {errors.city && <span className="error-msg">{errors.city}</span>}
              </div>

              <div className="form-group">
                <label>State</label>
                <input
                  type="text"
                  value={shippingAddress.state}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, state: e.target.value })}
                  placeholder="Maharashtra"
                  className={errors.state ? "error" : ""}
                />
                {errors.state && <span className="error-msg">{errors.state}</span>}
              </div>

              <div className="form-group">
                <label>ZIP Code</label>
                <input
                  type="text"
                  value={shippingAddress.zipCode}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, zipCode: e.target.value })}
                  placeholder="400050"
                  className={errors.zipCode ? "error" : ""}
                />
                {errors.zipCode && <span className="error-msg">{errors.zipCode}</span>}
              </div>

              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  value={shippingAddress.phone}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className={errors.phone ? "error" : ""}
                />
                {errors.phone && <span className="error-msg">{errors.phone}</span>}
              </div>
            </div>
          </section>

          {/* Payment Method */}
          <section className="checkout-section">
            <h2>Payment Method</h2>
            <div className="payment-options">
              <label className={`payment-option ${paymentMethod === "cod" ? "selected" : ""}`}>
                <input
                  type="radio"
                  name="payment"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <span className="payment-icon">💵</span>
                <div>
                  <span className="payment-title">Cash on Delivery</span>
                  <span className="payment-desc">Pay when you receive</span>
                </div>
              </label>

              <label className={`payment-option ${paymentMethod === "card" ? "selected" : ""}`}>
                <input
                  type="radio"
                  name="payment"
                  value="card"
                  checked={paymentMethod === "card"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <span className="payment-icon">💳</span>
                <div>
                  <span className="payment-title">Credit/Debit Card</span>
                  <span className="payment-desc">Secure payment</span>
                </div>
              </label>

              <label className={`payment-option ${paymentMethod === "upi" ? "selected" : ""}`}>
                <input
                  type="radio"
                  name="payment"
                  value="upi"
                  checked={paymentMethod === "upi"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <span className="payment-icon">📱</span>
                <div>
                  <span className="payment-title">UPI</span>
                  <span className="payment-desc">Google Pay, PhonePe, etc.</span>
                </div>
              </label>
            </div>
          </section>

          {errors.submit && <div className="error-banner">{errors.submit}</div>}
        </div>

        {/* Order Summary */}
        <div className="order-summary">
          <h2>Order Summary</h2>
          
          <div className="summary-items">
            {cart.items.map((item) => (
              <div key={item._id} className="summary-item">
                <div className="item-info">
                  <span className="item-name">{item.product.name}</span>
                  <span className="item-qty">× {item.quantity}</span>
                </div>
                <span className="item-price">₹{(item.price * item.quantity).toLocaleString("en-IN")}</span>
              </div>
            ))}
          </div>

          <div className="summary-divider" />

          <div className="summary-row">
            <span>Subtotal</span>
            <span>₹{cart.subtotal?.toLocaleString("en-IN")}</span>
          </div>
          
          {cart.discountAmount > 0 && (
            <div className="summary-row discount">
              <span>Discount</span>
              <span>-₹{cart.discountAmount?.toLocaleString("en-IN")}</span>
            </div>
          )}
          
          <div className="summary-row">
            <span>Shipping</span>
            <span>{cart.subtotal > 5000 ? "Free" : "₹150"}</span>
          </div>
          
          <div className="summary-row">
            <span>Tax (18% GST)</span>
            <span>₹{Math.round(cart.subtotal * 0.18).toLocaleString("en-IN")}</span>
          </div>

          <div className="summary-divider" />

          <div className="summary-row total">
            <span>Total</span>
            <span>₹{Math.round(cart.total + (cart.subtotal > 5000 ? 0 : 150) + cart.subtotal * 0.18).toLocaleString("en-IN")}</span>
          </div>

          <button 
            className={`place-order-btn ${placingOrder ? "loading" : ""}`}
            onClick={handlePlaceOrder}
            disabled={placingOrder}
          >
            {placingOrder ? "Placing Order..." : "Place Order →"}
          </button>

          <p className="secure-note">🔒 Secure checkout. Your information is protected.</p>
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authAPI } from "../services/api";
import "./SignupPage.css";

export default function SignupPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Full name is required";
    if (!formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/))
      newErrors.email = "Enter a valid email address";
    if (formData.password.length < 8)
      newErrors.password = "Password must be at least 8 characters";
    else if (!formData.password.match(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/))
      newErrors.password = "Password must contain uppercase, lowercase, and a number";
    if (formData.password !== formData.confirmPassword)
      newErrors.confirmPassword = "Passwords do not match";
    if (formData.phone && !formData.phone.match(/^\+?[\d\s]{10,}$/))
      newErrors.phone = "Enter a valid phone number";
    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setLoading(true);

    try {
      const response = await authAPI.register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
      });

      // Save token and user data
      localStorage.setItem("luxe_token", response.data.tokens.accessToken);
      localStorage.setItem("luxe_refresh_token", response.data.tokens.refreshToken);
      localStorage.setItem(
        "luxe_session",
        JSON.stringify({ 
          name: response.data.user.name, 
          email: response.data.user.email, 
          loggedIn: true,
          userId: response.data.user.id,
        })
      );

      setLoading(false);
      navigate("/", { state: { fromSignup: true } });
    } catch (error) {
      setLoading(false);
      // Show backend validation errors
      const errorMsg = error.message || "Registration failed. Please try again.";
      if (errorMsg.includes("email") || errorMsg.includes("Email")) {
        setErrors({ email: errorMsg });
      } else if (errorMsg.includes("password") || errorMsg.includes("Password")) {
        setErrors({ password: errorMsg });
      } else if (errorMsg.includes("phone")) {
        setErrors({ phone: errorMsg });
      } else {
        setErrors({ email: errorMsg });
      }
    }
  };

  return (
    <div className="signup-root">
      {/* Animated background orbs */}
      <div className="bg-orb orb1" />
      <div className="bg-orb orb2" />
      <div className="bg-orb orb3" />

      <div className="signup-split">
        {/* Left brand panel */}
        <div className="brand-panel">
          <div className="brand-inner">
            <p className="brand-eyebrow">Welcome to</p>
            <h1 className="brand-logo">LUXE</h1>
            <p className="brand-tagline">
              Curated luxury for the discerning few.
            </p>
            <ul className="brand-perks">
              {[
                "Exclusive member-only drops",
                "Free express delivery over ₹5,000",
                "Dedicated style concierge",
                "Easy 30-day returns",
              ].map((perk) => (
                <li key={perk}>
                  <span className="perk-dot" />
                  {perk}
                </li>
              ))}
            </ul>
          </div>
          <div className="brand-pattern" />
        </div>

        {/* Right form panel */}
        <div className="form-panel">
          <div className="form-card">
            <h2 className="form-title">Create Account</h2>
            <p className="form-subtitle">
              Already a member?{" "}
              <span className="link" onClick={() => navigate("/login")}>
                Sign in
              </span>
            </p>

            <form onSubmit={handleSubmit} noValidate>
              {/* Full Name */}
              <div className={`field-group ${errors.name ? "has-error" : ""}`}>
                <label htmlFor="name">Full Name</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Arjun Sharma"
                  value={formData.name}
                  onChange={handleChange}
                  autoComplete="name"
                />
                {errors.name && (
                  <span className="error-msg">{errors.name}</span>
                )}
              </div>

              {/* Email */}
              <div className={`field-group ${errors.email ? "has-error" : ""}`}>
                <label htmlFor="email">Email Address</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="arjun@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                />
                {errors.email && (
                  <span className="error-msg">{errors.email}</span>
                )}
              </div>

              {/* Phone */}
              <div className={`field-group ${errors.phone ? "has-error" : ""}`}>
                <label htmlFor="phone">Phone Number</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={formData.phone}
                  onChange={handleChange}
                  autoComplete="tel"
                />
                {errors.phone && (
                  <span className="error-msg">{errors.phone}</span>
                )}
              </div>

              {/* Password */}
              <div
                className={`field-group ${errors.password ? "has-error" : ""}`}
              >
                <label htmlFor="password">Password</label>
                <div className="input-with-icon">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="e.g., Password123"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="eye-btn"
                    onClick={() => setShowPassword((p) => !p)}
                    aria-label="Toggle password"
                  >
                    {showPassword ? "🙈" : "👁️"}
                  </button>
                </div>
                <span className="password-hint">Min 8 chars, uppercase, lowercase & number</span>
                {errors.password && (
                  <span className="error-msg">{errors.password}</span>
                )}
              </div>

              {/* Confirm Password */}
              <div
                className={`field-group ${
                  errors.confirmPassword ? "has-error" : ""
                }`}
              >
                <label htmlFor="confirmPassword">Confirm Password</label>
                <div className="input-with-icon">
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirm ? "text" : "password"}
                    placeholder="Re-enter password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="eye-btn"
                    onClick={() => setShowConfirm((p) => !p)}
                    aria-label="Toggle confirm password"
                  >
                    {showConfirm ? "🙈" : "👁️"}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <span className="error-msg">{errors.confirmPassword}</span>
                )}
              </div>

              <button
                type="submit"
                className={`submit-btn ${loading ? "loading" : ""}`}
                disabled={loading}
              >
                {loading ? (
                  <span className="spinner" />
                ) : (
                  "Create My Account →"
                )}
              </button>
            </form>

            <p className="terms-note">
              By signing up, you agree to our{" "}
              <span className="link">Terms of Service</span> and{" "}
              <span className="link">Privacy Policy</span>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
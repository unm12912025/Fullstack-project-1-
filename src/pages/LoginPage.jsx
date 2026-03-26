import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./LoginPage.css";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [welcomeMsg, setWelcomeMsg] = useState("");

  // Pre-fill email if coming from signup
  useEffect(() => {
    if (location.state?.fromSignup && location.state?.email) {
      setFormData((prev) => ({ ...prev, email: location.state.email }));
      setWelcomeMsg("Account created! Please sign in to continue.");
    }
  }, [location.state]);

  const validate = () => {
    const newErrors = {};
    if (!formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/))
      newErrors.email = "Enter a valid email address";
    if (!formData.password) newErrors.password = "Password is required";
    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);

    // Verify against stored user (demo logic)
    const stored = JSON.parse(localStorage.getItem("luxe_registered_user") || "{}");
    setTimeout(() => {
      setLoading(false);
      if (stored.email === formData.email && stored.password === formData.password) {
        // Save session
        localStorage.setItem(
          "luxe_session",
          JSON.stringify({ name: stored.name, email: stored.email, loggedIn: true })
        );
        navigate("/");
      } else if (!stored.email) {
        // No registered user — allow demo login
        localStorage.setItem(
          "luxe_session",
          JSON.stringify({ name: "Guest", email: formData.email, loggedIn: true })
        );
        navigate("/");
      } else {
        setErrors({ password: "Incorrect email or password" });
      }
    }, 1400);
  };

  return (
    <div className="login-root">
      <div className="login-bg">
        <div className="login-glow glow1" />
        <div className="login-glow glow2" />
        <div className="grid-overlay" />
      </div>

      <div className="login-wrapper">
        {/* Back to signup */}
        <button className="back-btn" onClick={() => navigate("/signup")}>
          ← Back
        </button>

        <div className="login-card">
          {/* Logo */}
          <div className="login-logo-wrap">
            <span className="login-logo">LUXE</span>
            <span className="logo-tagline">Premium Fashion & Lifestyle</span>
          </div>

          <h2 className="login-title">Welcome Back</h2>

          {welcomeMsg && (
            <div className="welcome-banner">
              <span className="banner-icon">✦</span>
              {welcomeMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {/* Email */}
            <div className={`field-group ${errors.email ? "has-error" : ""}`}>
              <label htmlFor="login-email">Email Address</label>
              <div className="input-row">
                <span className="field-icon">✉</span>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  placeholder="your@email.com"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                />
              </div>
              {errors.email && <span className="error-msg">{errors.email}</span>}
            </div>

            {/* Password */}
            <div className={`field-group ${errors.password ? "has-error" : ""}`}>
              <div className="label-row">
                <label htmlFor="login-password">Password</label>
                <span className="forgot-link">Forgot password?</span>
              </div>
              <div className="input-row">
                <span className="field-icon">🔒</span>
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="eye-btn"
                  onClick={() => setShowPassword((p) => !p)}
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>
              {errors.password && (
                <span className="error-msg">{errors.password}</span>
              )}
            </div>

            <button
              type="submit"
              className={`login-btn ${loading ? "loading" : ""}`}
              disabled={loading}
            >
              {loading ? <span className="spinner" /> : "Sign In →"}
            </button>
          </form>

          <div className="divider">
            <span>or continue with</span>
          </div>

          <div className="social-row">
            <button className="social-btn">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4"/>
                <path d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853"/>
                <path d="M3.964 10.707A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.707V4.961H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.039l3.007-2.332z" fill="#FBBC05"/>
                <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335"/>
              </svg>
              Google
            </button>
            <button className="social-btn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/>
              </svg>
              Instagram
            </button>
          </div>

          <p className="signup-cta">
            New to LUXE?{" "}
            <span className="link" onClick={() => navigate("/signup")}>
              Create an account
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
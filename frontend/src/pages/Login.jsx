
import { useState } from "react";
import { Link } from "react-router-dom";
import "./Login.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = (event) => {
    event.preventDefault();

    if (!email.trim() || !password.trim()) {
      setError("Please enter your email and password.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setError("Login authentication is not connected yet.");
  };

  return (
    <main className="login-page">
      <section className="login-container">
        <Link to="/" className="login-logo-link">
          <img src="/unloop-home-logo.png" alt="UNLOOP" />
        </Link>

        <h1>Welcome Back</h1>
        <p className="login-subtitle">
          Continue making informed decisions.
        </p>

        <form onSubmit={handleLogin} className="login-form">
          <label htmlFor="email">Email Address</label>
          <input
            id="email"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setError("");
            }}
          />

          <label htmlFor="password">Password</label>
          <div className="password-field">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setError("");
              }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          {error && <p className="login-error">{error}</p>}

          <button type="submit" className="login-submit">
            Log In
          </button>
        </form>

        <p className="login-register">
          Don't have an account? <Link to="/register">Sign Up</Link>
        </p>

        <Link to="/" className="login-back-home">
          Back to Home
        </Link>
      </section>
    </main>
  );
}

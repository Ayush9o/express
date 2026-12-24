
import { useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import api from "../lib/api";
import { useAuth } from "../auth/useAuth";

function Login() {
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setError("Please enter email and password");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await api.post("/users/login", {
        email,
        password,
      });

      const user = response.data.data.user;
      const accessToken = response.data.data.accessToken;
      const refreshToken = response.data.data.refreshToken;

      if (!user || !accessToken) {
        setError("Login response does not contain an access token");
        return;
      }

      login(user, accessToken);

      if (refreshToken) {
        localStorage.setItem("refreshToken", refreshToken);
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message || "Email or password does not exist",
        );
      } else {
        setError("Something went wrong");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="login-page">
      <section className="login-card">
        <h1 className="login-heading">TaskFlow</h1>

        <p className="login-subtitle">Login to your account</p>

        <section className="login-field">
          <label htmlFor="login-email">Email</label>
          <input
            id="login-email"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </section>

        <section className="login-field">
          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </section>

        <div className="text-right mt-2">
          <Link
            to="/forgot-password"
            className="text-indigo-600 text-sm font-semibold hover:underline"
          >
            Forgot Password?
          </Link>
        </div>

        {error && <p className="login-error">{error}</p>}

        <button
          onClick={handleLogin}
          disabled={loading}
          className="login-button"
        >
          {loading ? "Checking..." : "Login"}
        </button>

        <p className="text-center mt-5 text-sm text-gray-600">
          New User?{" "}
          <Link
            to="/register"
            className="text-indigo-600 font-semibold hover:underline"
          >
            Register Here
          </Link>
        </p>
      </section>
    </section>
  );
}

export default Login;

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import api from "../lib/api";

function RegisterPage() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password) {
      setError("Please fill all fields");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      await api.post("/users/register", {
        name,
        email,
        password,
      });

      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");

      setSuccess("Registration successful! Please login.");

      setTimeout(() => {
        navigate("/login");
      }, 1000);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Unable to register user");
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

        <p className="login-subtitle">Create your new account</p>

        <section className="login-field">
          <label htmlFor="register-name">Name</label>
          <input
            id="register-name"
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </section>

        <section className="login-field">
          <label htmlFor="register-email">Email</label>
          <input
            id="register-email"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </section>

        <section className="login-field">
          <label htmlFor="register-password">Password</label>
          <input
            id="register-password"
            type="password"
            placeholder="Minimum 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </section>

        {error && <p className="login-error">{error}</p>}

        {success && <p className="text-green-600 text-sm mb-4">{success}</p>}

        <button
          onClick={handleRegister}
          disabled={loading}
          className="login-button"
        >
          {loading ? "Registering..." : "Register"}
        </button>
      </section>
    </section>
  );
}

export default RegisterPage;

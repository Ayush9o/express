import { useState } from "react";
import axios from "axios";
import { api } from "../lib/api";

type Props = {
  onLogin: () => void;
};

function Login({ onLogin }: Props) {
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

      const response = await api.post("users/login", {
        email,
        password,
      });

      const accessToken =
        response.data?.data?.accessToken ?? response.data?.accessToken;

      if (!accessToken) {
        setError("Login response does not contain an access token");
        return;
      }

      localStorage.setItem("accessToken", accessToken);

      onLogin();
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
    <section className="min-h-screen flex items-center justify-center">
      <section className="border rounded-xl p-8 w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-2">TaskFlow</h1>

        <p className="text-gray-500 text-center mb-6">Login to your account</p>

        <section className="mb-4">
          <label className="block mb-2">Email</label>

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border rounded-lg px-4 py-3"
          />
        </section>

        <section className="mb-4">
          <label className="block mb-2">Password</label>

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border rounded-lg px-4 py-3"
          />
        </section>

        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

        <button
          onClick={handleLogin}
          disabled={loading}
          className="w-full border rounded-lg py-3"
        >
          {loading ? "Checking..." : "Login"}
        </button>
      </section>
    </section>
  );
}

export default Login;

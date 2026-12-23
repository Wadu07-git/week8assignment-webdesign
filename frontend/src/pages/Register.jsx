import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

function Register() {
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      navigate("/login", { replace: true, state: { registered: true } });
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <h2>Create account</h2>

      {error && <div className="notice error" role="alert">{error}</div>}

      <form onSubmit={handleSubmit} className="stack">
        <label className="field">
          Name
          <input name="name" value={form.name} onChange={handleChange} required />
        </label>

        <label className="field">
          Email
          <input name="email" type="email" value={form.email} onChange={handleChange} required />
        </label>

        <label className="field">
          Password (min. 8 characters)
          <input name="password" type="password" value={form.password} onChange={handleChange} required />
        </label>

        <button type="submit" disabled={loading}>
          {loading ? "Creating..." : "Register"}
        </button>
      </form>

      <p className="switch">
        Already registered? <Link to="/login">Login</Link>
      </p>
    </div>
  );
}

export default Register;

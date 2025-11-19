import { ChangeEvent, FormEvent, useState } from "react";
import { apiFetch } from "../lib/apiClient";

interface FormState {
  name: string;
  email: string;
  password: string;
}

type FormErrors = Partial<Record<keyof FormState, string>>;

const initialState: FormState = {
  name: "",
  email: "",
  password: "",
};

export function RegisterPage() {
  const [form, setForm] = useState<FormState>(initialState);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = "Enter a valid email.";
    }
    if (form.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters.";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setServerError(null);
    setSuccessMessage(null);
    if (!validate()) return;

    try {
      setIsSubmitting(true);
      await apiFetch("/auth/register", {
        method: "POST",
        body: {
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
        },
      });
      setSuccessMessage("Registration successful! Your account is awaiting approval.");
      setForm(initialState);
    } catch (error) {
      setServerError(error instanceof Error ? error.message : "Registration failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="card" style={{ margin: "2rem auto", maxWidth: "640px" }}>
      <h1 className="section-heading">Create your account</h1>
      <p className="section-subtitle">Register to begin the onboarding process.</p>
      <form className="form-stack" onSubmit={handleSubmit} noValidate>
        <div>
          <label className="form-label" htmlFor="name">
            Full name
          </label>
          <input id="name" name="name" type="text" autoComplete="name" value={form.name} onChange={handleChange} className="input" required />
          {errors.name && <p className="field-error">{errors.name}</p>}
        </div>
        <div>
          <label className="form-label" htmlFor="email">
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={handleChange}
            className="input"
            required
          />
          {errors.email && <p className="field-error">{errors.email}</p>}
        </div>
        <div>
          <label className="form-label" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            value={form.password}
            onChange={handleChange}
            className="input"
            required
          />
          {errors.password && <p className="field-error">{errors.password}</p>}
        </div>
        {serverError && <p className="alert-error">{serverError}</p>}
        {successMessage && <p className="alert-success">{successMessage}</p>}
        <button type="submit" disabled={isSubmitting} className="btn btn-primary full-width">
          {isSubmitting ? "Submitting..." : "Register"}
        </button>
      </form>
    </section>
  );
}

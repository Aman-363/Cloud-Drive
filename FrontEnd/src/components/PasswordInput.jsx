import { useState } from "react";

// ---------- Validation rules (edit/add rules here) ----------
export const PASSWORD_RULES = [
  { id: "length", label: "At least 8 characters", test: (p) => p.length >= 8 },
  { id: "upper", label: "One uppercase letter (A-Z)", test: (p) => /[A-Z]/.test(p) },
  { id: "lower", label: "One lowercase letter (a-z)", test: (p) => /[a-z]/.test(p) },
  { id: "number", label: "One number (0-9)", test: (p) => /\d/.test(p) },
  { id: "special", label: "One special character (!@#$%^&*)", test: (p) => /[^A-Za-z0-9\s]/.test(p) },
  { id: "space", label: "No spaces", test: (p) => !/\s/.test(p) },
];

// Returns the labels of the rules that fail. Empty array = valid password.
export const getPasswordErrors = (password) =>
  PASSWORD_RULES.filter((rule) => !rule.test(password)).map((rule) => rule.label);

// ---------- Icons (inline SVG, no extra package needed) ----------
const EyeIcon = () => (
  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const EyeOffIcon = () => (
  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.6 6.1A9.8 9.8 0 0112 6c6 0 9.5 6 9.5 6a16 16 0 01-3.1 3.8M6.5 7.6C4 9.3 2.5 12 2.5 12S6 18 12 18c1.4 0 2.7-.3 3.8-.8M9.9 9.9a3 3 0 004.2 4.2" />
  </svg>
);

const CheckIcon = () => (
  <svg className="h-4 w-4 shrink-0 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
  </svg>
);

const DotIcon = () => (
  <svg className="h-4 w-4 shrink-0 text-gray-300" viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="4" fill="currentColor" />
  </svg>
);

// ---------- Component ----------
// Props:
//   value, onChange   -> controlled input (pass the string and a setter)
//   label             -> field label (default "Password")
//   showRules         -> true on Sign Up / Reset Password, false on Login
export default function PasswordInput({
  value,
  onChange,
  label = "Password",
  id = "password",
  placeholder = "••••••••",
  showRules = false,
  autoComplete = "current-password",
}) {
  const [visible, setVisible] = useState(false);
  const [touched, setTouched] = useState(false);

  const allValid = getPasswordErrors(value).length === 0;
  const displayRules = showRules && (touched || value.length > 0);

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1.5">
        {label}
      </label>

      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={() => setTouched(true)}
          autoComplete={autoComplete}
          aria-invalid={showRules && touched && !allValid}
          className={`w-full border rounded-lg px-4 py-2.5 pr-11 text-sm text-gray-800 focus:outline-none focus:ring-2 ${
            showRules && touched && !allValid
              ? "border-red-300 focus:ring-red-400"
              : "border-gray-200 focus:ring-indigo-500"
          }`}
        />

        <button
          type="button" // important: stops the button from submitting the form
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 hover:text-gray-600 focus:outline-none focus-visible:text-indigo-600"
        >
          {visible ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      </div>

      {displayRules && (
        <ul className="mt-2 space-y-1" aria-live="polite">
          {PASSWORD_RULES.map((rule) => {
            const passed = rule.test(value);
            return (
              <li
                key={rule.id}
                className={`flex items-center gap-2 text-xs ${passed ? "text-green-700" : "text-gray-500"}`}
              >
                {passed ? <CheckIcon /> : <DotIcon />}
                {rule.label}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ---------- Usage ----------

import { useState } from "react";
import PasswordInput, { getPasswordErrors } from "./PasswordInput";

// Sign up page: show rules and block submit if invalid
const [password, setPassword] = useState("");

const handleSubmit = (e) => {
  e.preventDefault();
  const errors = getPasswordErrors(password);
  if (errors.length > 0) return; // the checklist already shows what is missing
  // ...call your API
};

<PasswordInput value={password} onChange={setPassword} showRules autoComplete="new-password" />

// Login page: no rules, just the show/hide toggle
<PasswordInput value={password} onChange={setPassword} />

*/

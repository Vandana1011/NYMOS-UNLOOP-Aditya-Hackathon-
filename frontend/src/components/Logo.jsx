
import { Link } from "react-router-dom";

export default function Logo() {
  return (
    <Link to="/" className="brand-logo">
      <svg
        width="42"
        height="32"
        viewBox="0 0 64 42"
        fill="none"
        aria-label="UNLOOP logo"
      >
        <path
          d="M32 21 C22 7 10 7 7 17 C3 29 17 39 27 29 L37 13 C47 3 61 13 57 25 C54 35 42 35 32 21Z"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <span>UNLOOP</span>
    </Link>
  );
}

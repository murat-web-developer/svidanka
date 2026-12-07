export function BrandLogo({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="32" height="32" rx="9" fill="#F25C4D" />
      <rect x="6.5" y="9.5" width="19" height="13.5" rx="3" fill="#FAF7F2" />
      <path
        d="M7.5 10.8L15.1 16.6C15.63 17 16.37 17 16.9 16.6L24.5 10.8"
        stroke="#4A352E"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 14.9C16 14.9 13.7 13.4 13.7 11.95C13.7 11.15 14.32 10.55 15.05 10.55C15.5 10.55 15.85 10.78 16 11.1C16.15 10.78 16.5 10.55 16.95 10.55C17.68 10.55 18.3 11.15 18.3 11.95C18.3 13.4 16 14.9 16 14.9Z"
        fill="#F25C4D"
      />
    </svg>
  );
}

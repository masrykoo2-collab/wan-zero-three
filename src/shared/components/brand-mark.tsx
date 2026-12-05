export function BrandMark() {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width="30"
        height="30"
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="28" height="28" rx="8" fill="#121417" />
        <path
          d="M8.5 9.5V18.5M14 9.5C15.6569 9.5 17 10.8431 17 12.5V15.5C17 17.1569 15.6569 18.5 14 18.5C12.3431 18.5 11 17.1569 11 15.5V12.5C11 10.8431 12.3431 9.5 14 9.5ZM19.5 9.5H21.5L20 13.25C21.1 13.6 21.75 14.5 21.75 15.75C21.75 17.3 20.6 18.5 19.1 18.5H18.5"
          stroke="#F5F5F4"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="22.5" cy="6" r="2" fill="#2DD4BF" />
      </svg>
      <span className="ltr-isolate text-body-sm sm:text-body whitespace-nowrap font-bold tracking-tight text-ink-primary">
        ONE ZERO THREE
      </span>
    </span>
  );
}

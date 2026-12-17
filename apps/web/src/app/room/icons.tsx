const drawings = {
  star: (
    <>
      <path
        d="M12 1c-.4 8-3 10.5-11 11 8 .4 10.6 3 11 11 .5-8 3-10.6 11-11C15 11.5 12.5 9 12 1Z"
        fill="currentColor"
        stroke="none"
      />
    </>
  ),
  love: (
    <path d="M20.5 5.5C18 3 14 3.6 12 6.4 10 3.6 6 3 3.5 5.5-.2 9.6 2.2 14 12 21 21.8 14 24.2 9.6 20.5 5.5Z" />
  ),
  work: (
    <>
      <rect x="2" y="7" width="20" height="14" rx="2.5" />
      <path d="M8 7V5c0-3 8-3 8 0v2M2 11q10 5 20 0m-10 1v3" />
    </>
  ),
  path: (
    <>
      <circle cx="12" cy="12" r="9.8" />
      <path d="m16.7 7.3-3.1 6.3-6.3 3.1 3.1-6.3Z" />
    </>
  ),
  money: (
    <>
      <circle cx="9" cy="9" r="6.8" />
      <path d="M15.5 8A7 7 0 1 1 8 16m1-10v6m-1.5-4L9 6.5" />
    </>
  ),
  sound: <path d="M2 10v4m4-8v12m4-15v18m4-15v12m4-10v8m4-6v4" />,
  mute: (
    <>
      <path d="M3 9h4l5-4v14l-5-4H3zm14 1 5 5m0-5-5 5" />
    </>
  ),
  book: (
    <>
      <path d="M12 6c-3-2-7-2-10-1v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10" width="14" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2" />
    </>
  ),
  close: <path d="M5 5l14 14M19 5 5 19" />,
  arrow: <path d="M3 12h18m-7-7 7 7-7 7" />,
  back: <path d="M21 12H3m7-7-7 7 7 7" />,
  full: <path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5" />,
  collapse: <path d="M4 9h5V4m6 0v5h5M9 20v-5H4m16 0h-5v5" />,
  pin: (
    <>
      <path d="M12 22C9 18 4 14 4 10a8 8 0 0 1 16 0c0 4-5 8-8 12Z" />
      <circle cx="12" cy="10" r="2.8" />
    </>
  ),
  menu: <path d="M3 6h18M3 12h18M3 18h18" />,
  moon: <path d="M20 15A9 9 0 0 1 9 4 9 9 0 1 0 20 15Z" />,
};
export function Icon({ name, size = 20 }: { name: keyof typeof drawings; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.55"
    >
      {drawings[name]}
    </svg>
  );
}

export function Emblem() {
  return (
    <svg
      viewBox="0 0 60 60"
      fill="none"
      width="50"
      height="50"
      aria-hidden="true"
      stroke="currentColor"
    >
      <circle cx="30" cy="30" r="20.5" strokeWidth=".85" />
      <circle cx="30" cy="30" r="24" strokeWidth=".9" strokeDasharray="1 4.026" />
      <path d="m13 13 17 12 17-12-12 17 12 17-17-12-17 12 12-17Z" />
      <path fill="currentColor" d="m30 1 4 24 24 5-24 4-4 24-4-24-24-4 24-5Z" />
      <path
        fill="#1c1020"
        d="m30 16 1.8 12L44 30l-12 1.8L30 44l-1.8-12L16 30l12-1.8Z"
        stroke="none"
      />
    </svg>
  );
}

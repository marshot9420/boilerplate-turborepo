export default function Notebook() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 480 370"
      fill="none"
      className="mx-auto mt-2 max-h-48 w-full md:mt-0 md:max-h-none"
    >
      <defs>
        <pattern id="notebook-grid" width="17" height="17" patternUnits="userSpaceOnUse">
          <path d="M0 17V0h17" stroke="#d4e4e1" strokeWidth="1.4" />
        </pattern>
      </defs>
      <g stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M49 242c-47-22 7-83 8-32 0 34-63 36-22-26s71-79 89-79"
          strokeDasharray="5 8"
          strokeWidth="2"
        />
        <g transform="rotate(12 266 180)">
          <rect x="172" y="58" width="207" height="253" rx="15" fill="currentColor" />
          <rect x="170" y="46" width="207" height="253" rx="15" fill="#06685b" />
          <path d="M373 112h15q8 0 8 8v25h-23" fill="#ffd36d" />
          <path d="M373 151h21q8 0 8 8v25h-29" fill="#b7f5a0" />
        </g>
        <g transform="rotate(-11 226 180)">
          <rect x="122" y="65" width="208" height="248" rx="13" fill="#b7f5a0" />
          <rect x="115" y="57" width="208" height="248" rx="13" fill="#fffefa" />
          <path d="M130 74h178v215H130z" fill="url(#notebook-grid)" stroke="none" />
          {[142, 174, 206, 238, 270, 302].map((x) => (
            <g key={x}>
              <circle cx={x} cy="75" r="4" fill="currentColor" />
              <path d={`M${x} 75V50c0-8 13-8 13 0v6`} />
            </g>
          ))}
          <path d="M150 115h88" stroke="#b7f5a0" strokeWidth="17" />
          <path d="M150 115h82m-82 21h121m-121 14h72" />
          <rect x="149" y="178" width="83" height="68" rx="6" fill="#e1f5e8" />
          <path d="m150 231 27-31 20 20 11-12 23 24v8q0 6-6 6h-70q-6 0-6-6z" fill="#06685b" />
          <circle cx="212" cy="193" r="7" fill="#ffd36d" />
          <path d="M248 186h38m-38 15h25m-25 15h36" />
          <path d="M152 268q29-14 65-4t56 0" stroke="#06685b" />
        </g>
        <g transform="rotate(39 336 213)">
          <path d="M323 132v147l13 35 13-35V132Z" fill="#ffd36d" />
          <path d="M323 144v-22a13 13 0 0 1 26 0v22Z" fill="#fc957c" />
          <path d="M323 136h26v18h-26zM323 279l13 35 13-35-7-4-6 4-6-4Z" fill="#fffefa" />
          <path d="M336 154v122m-4 28h8" />
          <path d="m336 314-5-13h10z" fill="currentColor" />
        </g>
        <path d="M75 59q2 27 26 29-24 2-26 28-2-26-26-28 24-2 26-29z" fill="#ffd36d" />
        <path d="M418 238q2 20 19 22-17 2-19 22-2-20-19-22 17-2 19-22Z" fill="#b7f5a0" />
        <path d="M416 55v20m-10-10h20m-326 222v18m-9-9h18" />
      </g>
    </svg>
  );
}

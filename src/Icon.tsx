const paths = {
  right: 'M3 12h18m-7-7 7 7-7 7',
  left: 'M21 12H3m7-7-7 7 7 7',
  down: 'M12 2v20m-7-7 7 7 7-7',
  up: 'M12 22V2m-7 7 7-7 7 7',
  expand: 'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
  close: 'M5 5l14 14M19 5 5 19',
  menu: 'M2 8h20M2 16h20',
}
export function Icon({ name, size = 22 }: { name: keyof typeof paths; size?: number }) {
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
      strokeWidth="1.45"
    >
      <path d={paths[name]} />
    </svg>
  )
}

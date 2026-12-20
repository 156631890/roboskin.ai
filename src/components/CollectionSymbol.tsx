const marks = {
  sensors: <>
    <rect x="9" y="9" width="22" height="22" rx="5" />
    <rect x="14" y="14" width="12" height="12" rx="3" fill="currentColor" fillOpacity=".1" />
    <path d="M14 5v4m6-4v4m6-4v4M14 31v4m6-4v4m6-4v4M5 14h4m-4 6h4m-4 6h4m22-12h4m-4 6h4m-4 6h4" />
  </>,
  datasets: <>
    <path d="M7 12v16c0 3 6 5.5 13 5.5S33 31 33 28V12" />
    <path d="M7 20c0 3 6 5.5 13 5.5S33 23 33 20" />
    <ellipse cx="20" cy="12" rx="13" ry="5.5" fill="currentColor" fillOpacity=".1" />
  </>,
  research: <>
    <path d="M10 6.5h14l7 7v20H10z" />
    <path d="M23 7v8h8" fill="currentColor" fillOpacity=".1" />
    <path d="M15 14h3m-3 7h11m-11 6h8" />
  </>,
  benchmarks: <>
    <path d="M6 6v27h29" />
    <rect x="11" y="21" width="5" height="12" rx="1" fill="currentColor" fillOpacity=".1" />
    <rect x="20" y="14" width="5" height="19" rx="1" />
    <rect x="29" y="7" width="5" height="26" rx="1" fill="currentColor" fillOpacity=".1" />
  </>,
};

export default function CollectionSymbol({ name }: { name: keyof typeof marks }) {
  return <svg aria-hidden="true" viewBox="0 0 40 40" width="38" height="38" stroke="currentColor"
    fill="none" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">{marks[name]}</svg>;
}

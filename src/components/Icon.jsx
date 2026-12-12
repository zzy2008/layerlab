const paths = {
  overview: 'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z',
  spool: 'M5 4h14v3H5z M7 7v10 M17 7v10 M5 17h14v3H5z M7 9l10 3 M7 12l10 3',
  sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M12 1v3 M12 20v3 M1 12h3 M20 12h3 M4 4l2 2 M18 18l2 2 M4 20l2-2 M18 6l2-2',
  moon: 'M20.5 14a8.6 8.6 0 0 1-10.6-11A9.2 9.2 0 1 0 20.5 14z',
  filament: 'M8.5 4h7v4l-1.4 2v6l-2.1 3-2.1-3v-6L8.5 8z M8.5 8h7 M9.9 13h4.2 M12 21v1',
  cooling: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z M10 9C5 7 9 2 13 3l.5 2L13 9 M15 11c4-3 7 2 5 5l-2 .5-3-2 M12 15c1 5-4 7-7 4v-2l4-3',
  retraction: 'M5 7h14m-4-4 4 4-4 4 M19 17H5m4-4-4 4 4 4',
  quality: 'M4 6h16M4 10h16M4 14h16M4 18h16 M7 6v4m10 0v4M7 14v4',
  strength: 'm4 8 8-4 8 4v8l-8 4-8-4z M4 8l8 4 8-4 M12 12v8 M8 6l8 4v8',
  speed: 'M4.5 17a8 8 0 1 1 15 0 M8 17h8 M12 13l4-4 M6 11l1 1 M12 7v1',
  support: 'M4 6h16v3H4z M5 19h14 M7 9v10 M12 9v10 M17 9v10 M7 15l5-3 5 3',
  adhesion: 'm3 15 9 4 9-4-9-4z M3 18l9 4 9-4 M8 13V7l4-2 4 2v6 M8 7l4 2 4-2 M12 9v6',
  layers: 'm3 8 9-5 9 5-9 5z M3 12l9 5 9-5 M3 16l9 5 9-5',
  index: 'M8 6h12 M8 12h12 M8 18h12 M3 6h1 M3 12h1 M3 18h1',
  book: 'M3 5q5-1 9 2 4-3 9-2v14q-5-1-9 2-4-3-9-2z M12 7v14',
  search: 'M16 16l5 5 M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0',
  rotate: 'M3 10a8.5 8.5 0 1 1 1 7 M3 4v6h6',
  cube: 'm12 2 9 5v10l-9 5-9-5V7z M3 7l9 5 9-5 M12 12v10',
  close: 'm5 5 14 14 M19 5 5 19',
  next: 'm9 5 7 7-7 7',
  down: 'm6 9 6 6 6-6',
  monitor: 'M3 5h18v12H3z M8 21h8 M12 17v4',
  back: 'm15 5-7 7 7 7',
};
export function Icon({name}) {
  return <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}
export function Brand() {
  return <a href="#home" className="brand" aria-label="LayerLab 首页">
    <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="5" fill="var(--folio-accent-fill)"/>
      <path d="M7 12.5 16 7l9 5.5-9 5.5z" fill="var(--folio-on-accent)"/>
      <path d="m7 17 9 5.5 9-5.5M7 21.5l9 5.5 9-5.5" fill="none" stroke="var(--folio-on-accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
    <span>LayerLab</span>
  </a>;
}

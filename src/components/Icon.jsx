const paths = {
  overview: 'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z',
  spool: 'M5 4h14v3H5z M7 7v10 M17 7v10 M5 17h14v3H5z M7 9l10 3 M7 12l10 3',
  sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M12 1v3 M12 20v3 M1 12h3 M20 12h3 M4 4l2 2 M18 18l2 2 M4 20l2-2 M18 6l2-2',
  moon: 'M20.5 14a8.6 8.6 0 0 1-10.6-11A9.2 9.2 0 1 0 20.5 14z',
  layers: 'm3 8 9-5 9 5-9 5z M3 12l9 5 9-5 M3 16l9 5 9-5',
  index: 'M8 6h12 M8 12h12 M8 18h12 M3 6h1 M3 12h1 M3 18h1',
  book: 'M3 5q5-1 9 2 4-3 9-2v14q-5-1-9 2-4-3-9-2z M12 7v14',
  search: 'M16 16l5 5 M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0',
  rotate: 'M3 10a8.5 8.5 0 1 1 1 7 M3 4v6h6',
  cube: 'm12 2 9 5v10l-9 5-9-5V7z M3 7l9 5 9-5 M12 12v10',
  close: 'm5 5 14 14 M19 5 5 19',
  next: 'm9 5 7 7-7 7',
  back: 'm15 5-7 7 7 7',
};
export function Icon({name}) {
  return <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}
export function Brand() {
  return <a href="#home" className="brand" aria-label="LayerLab 首页"><span><Icon name="layers"/></span>LayerLab</a>;
}

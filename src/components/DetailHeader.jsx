import { Icon } from './Icon.jsx';
import { ReadingNav } from './ReadingNav.jsx';
import './detail.css';

export function DetailHeader({ entry, reading }) {
  return <>
    <a className="detail-return" href={reading.returnHref} onClick={reading.onReturn}>
      <Icon name="back"/>{reading.returnLabel}
    </a>
    <div className="detail-heading">
      <h1>{entry.name}</h1>
      <p className="detail-english" lang="en">{entry.english}</p>
      <p className="detail-path"><span>Bambu Studio</span> {entry.path.join(' › ')}</p>
    </div>
    <ReadingNav {...reading} compact/>
  </>;
}

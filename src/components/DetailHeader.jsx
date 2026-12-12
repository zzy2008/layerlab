import { Icon } from './Icon.jsx';
import { ReadingNav } from './ReadingNav.jsx';
import './detail.css';

export function DetailHeader({ entry, reading }) {
  return <>
    <a className="detail-return" href={reading.returnHref} onClick={reading.onReturn}>
      <Icon name="back"/>{reading.returnLabel}
    </a>
    <div className="detail-heading">
      <div>
        <h1>{entry.name}</h1>
        <p className="detail-english" lang="en">{entry.english}</p>
      </div>
      <p className="detail-path">
        <strong>Bambu Studio</strong>
        {entry.path.map((level, index) => <span key={index}>{index > 0 ? ' › ' : ' '}{level}</span>)}
      </p>
    </div>
    <ReadingNav {...reading} compact/>
  </>;
}

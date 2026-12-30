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
      <div className="detail-path">
        <span className="detail-path-app" lang="en">Bambu Studio</span>
        <ol role="list" aria-label="软件路径">
          {entry.path.map((level, index) => <li key={index}>
            {index > 0 && <span aria-hidden="true">›</span>}{level}
          </li>)}
        </ol>
      </div>
    </div>
    <ReadingNav {...reading} compact/>
  </>;
}

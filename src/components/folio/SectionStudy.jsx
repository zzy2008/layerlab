import { useId, useState } from 'react';
import exterior from '../../data/study-previews/specimen-exterior.webp';
import section from '../../data/study-previews/specimen-section.webp';
import './SectionStudy.css';

const views = [
  {
    id: 'exterior',
    label: '外形',
    image: exterior,
    alt: '陶橙色圆角环形试件，弧形外壁可见细密的 FDM 打印层纹。',
  },
  {
    id: 'section',
    label: '剖面',
    image: section,
    alt: '同一试件切去近侧的顶面和部分侧壁，露出与外壳相接的交叉网格填充。',
  },
];

export default function SectionStudy({ className, defaultMode = 'exterior' }) {
  const group = useId();
  const [mode, setMode] = useState(defaultMode);

  return (
    <div className={className ? `section-study ${className}` : 'section-study'}>
      <div className="section-study__stage">
        {views.map(view => (
          <img
            key={view.id}
            className="section-study__image"
            data-active={view.id === mode}
            aria-hidden={view.id !== mode}
            src={view.image}
            alt={view.alt}
            width={900}
            height={600}
            decoding="async"
          />
        ))}
      </div>
      <fieldset className="section-study__options">
        <legend className="section-study__visually-hidden">试件视角</legend>
        {views.map(view => (
          <label className="section-study__option" key={view.id}>
            <input
              className="section-study__visually-hidden"
              type="radio"
              name={group}
              value={view.id}
              checked={view.id === mode}
              onChange={() => setMode(view.id)}
            />
            <span>{view.label}</span>
          </label>
        ))}
      </fieldset>
    </div>
  );
}

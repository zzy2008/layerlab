import { useState } from 'react';
import { ChapterIndex, FoldoutIndex, FolioLink, ParameterRow, StepSelector } from '@/components/folio';
import SectionStudy from '@/components/folio/SectionStudy';
import { Search } from './Search.jsx';
import { lessons } from '../data/lessons.js';
import { entries, entryHref } from '../data/search.js';
import { directoryChapters } from './Directory.jsx';

const layer = lessons.find(lesson => lesson.id === 'layer');
const examples = ['layer', 'walls', 'density'].map(id => entries.find(entry => entry.id === id));

export function Components() {
  const [term, setTerm] = useState('');
  const [selected, setSelected] = useState(1);
  return <section className="page component-catalog">
    <div className="crumb"><a href="#home">设置总览</a> / 组件样册</div>
    <h1>组件样册</h1>
    <div className="catalog-layout">
      <section className="catalog-specimen">
        <h2>外形与剖面</h2>
        <SectionStudy/>
      </section>
      <div className="catalog-controls">
        <section>
          <h2>章节导航</h2>
          <ChapterIndex label="章节示例" chapters={directoryChapters}/>
        </section>
        <section>
          <h2>折叠目录与参数链接</h2>
          <FoldoutIndex items={examples} initialCount={1} label="示例参数" renderItem={entry =>
            <ParameterRow href={entryHref(entry)} description={entry.keys[0]}>{entry.name}</ParameterRow>}/>
        </section>
        <section>
          <h2>参数搜索</h2>
          <Search value={term} onChange={setTerm} suggestions placeholder="例如「层高」"/>
        </section>
        <section>
          <h2>层高档位</h2>
          <StepSelector choices={layer.choices} selectedIndex={selected} onSelect={setSelected} label="层高典型值"/>
          <p className="lede" role="status">{layer.choices[selected].note}</p>
          <FolioLink href={entryHref(layer)}>查看层高实验</FolioLink>
        </section>
      </div>
    </div>
  </section>;
}

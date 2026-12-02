import { useState } from 'react';
import { Button, GroupDisclosure, ParameterLink, PrintPresetSelector, SpecimenPanel } from '@/components/print-kit';
import { SpecimenFigure } from './print-kit/SpecimenFigure.jsx';
import { Icon } from './Icon.jsx';
import { Search } from './Search.jsx';
import { lessons } from '../data/lessons.js';
import { entries, entryHref } from '../data/search.js';

const layer = lessons.find(lesson => lesson.id === 'layer');
const examples = ['layer', 'walls', 'density'].map(id => entries.find(entry => entry.id === id));

export function Components() {
  const [term, setTerm] = useState('');
  const [selected, setSelected] = useState(1);
  return <section className="page component-catalog">
    <div className="crumb"><a href="#home">设置总览</a> / 组件样册</div>
    <h1>组件样册</h1>
    <p className="lede">试用目录、搜索和 3D 实验使用的组件。</p>
    <div className="component-grid">
      <SpecimenPanel title="图册面板与参数链接" description="工艺设置 · 打印质量与模型强度"
        count={examples.length} figure={<SpecimenFigure kind="process"/>}>
        <GroupDisclosure items={examples} initialCount={1} label="示例参数" renderItem={entry =>
          <ParameterLink href={entryHref(entry)} description={entry.keys[0]}>{entry.name}</ParameterLink>}/>
      </SpecimenPanel>
      <SpecimenPanel title="搜索与档位" description="搜索可直达手册条目；切换档位会更新下方的观察提示。" tone="material">
        <section className="component-demo">
          <h3>搜索手册</h3>
          <Search value={term} onChange={setTerm} suggestions placeholder="例如「层高」"/>
        </section>
        <section className="component-demo">
          <h3>层高典型值</h3>
          <PrintPresetSelector choices={layer.choices} selectedIndex={selected} onSelect={setSelected} label="层高典型值"/>
          <p className="lede" role="status">{layer.choices[selected].note}</p>
          <Button asChild variant="outline"><a href={entryHref(layer)}>查看层高实验<Icon name="next"/></a></Button>
        </section>
      </SpecimenPanel>
    </div>
  </section>;
}

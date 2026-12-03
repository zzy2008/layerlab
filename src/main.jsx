import { StrictMode, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import { lessons } from './data/lessons.js';
import { domainFor, domains, groups, groupsFor } from './data/groups.js';
import { entries, entryHref, entryKind, groupFor, lessonsFor, matchReason, searchLessons } from './data/search.js';
import { Reference } from './components/Reference.jsx';
import { glossary } from './data/glossary.js';
import { Icon, Brand } from './components/Icon.jsx';
import { Viewer } from './components/Viewer.jsx';
import { Directory } from './components/Directory.jsx';
import { Search } from './components/Search.jsx';
import { SliceComparison } from './components/SliceComparison.jsx';
import { FolioLink } from '@/components/folio';
import SectionStudy from '@/components/folio/SectionStudy';
import { Components } from './components/Components.jsx';
import { ThemeSwitch } from './components/ThemeSwitch.jsx';
import './components/folio/theme.css';
import './styles.css';

function subscribe(notify) {
  window.addEventListener('hashchange', notify);
  return () => window.removeEventListener('hashchange', notify);
}
const getHash = () => location.hash;
function decoded(text) {
  try { return decodeURIComponent(text); } catch { return text; }
}
function Navigation({home, activeDomain, index, openGuide}) {
  return <nav className="navigation" aria-label="主导航">
    <a aria-current={home ? 'page':undefined} href="#home"><Icon name="layers"/>设置总览</a>
    {domains.map(domain => <a key={domain.id} aria-label={domain.name} aria-current={activeDomain === domain.id ? 'location' : undefined} href={'#'+domain.id}>
      <Icon name={domain.icon}/>{domain.shortName}</a>)}
    <a aria-current={index && !activeDomain ? 'page':undefined} href="#index"><Icon name="index"/>参数索引</a>
    <button onClick={openGuide}><Icon name="book"/>使用指南</button>
  </nav>;
}
function Home() {
  const [query,setQuery] = useState('');
  const [demoOpen,setDemoOpen] = useState(false);
  const layer = lessons.find(lesson => lesson.id === 'layer');
  return <>
    <section className="home-hero" aria-labelledby="home-title">
      <div className="hero-copy" data-enter>
        <p className="hero-product">Bambu Studio</p>
        <h1 id="home-title">切片设置手册</h1>
        <p className="hero-lede">按 Studio 里的位置查温度、层高和支撑。</p>
        <Search value={query} onChange={setQuery} suggestions placeholder="搜索参数，例如「层高」"/>
        <FolioLink className="home-index" href="#index">全部 {entries.length} 项参数</FolioLink>
      </div>
      <SectionStudy className="hero-study"/>
    </section>
    <Directory>
      <details className="home-demo" onToggle={event => setDemoOpen(event.currentTarget.open)}>
        <summary><Icon name="cube"/>层高交互演示<Icon name="next"/></summary>
        {demoOpen && <Viewer lesson={layer}/>}
        <FolioLink href={entryHref(layer)}>查看层高参数与真实切片对照</FolioLink>
      </details>
    </Directory>
  </>;
}
function Index({group, domain, query}) {
  const [term,setTerm] = useState(query);
  const results = searchLessons(term, group?.id, domain?.id);
  const title = group?.name || domain?.name || '参数索引';
  const visibleGroups = group ? [group] : domain ? groupsFor(domain.id) : groups;
  const scope = group || domain;
  const sections = new Map();
  for (const entry of results) {
    const key = group ? entry.path[2] || group.name : entry.group;
    if (!sections.has(key)) sections.set(key, []);
    sections.get(key).push(entry);
  }
  const sectionKeys = group ? [...sections.keys()] : visibleGroups.map(g => g.id);
  return <section className="page">
    <div className="crumb"><a href="#home">设置总览</a> / {group && <><a href={'#'+domain.id}>{domain.name}</a> / </>}{title}</div>
    <h1>{title}</h1>
    <p className="lede">{scope?.brief || '按软件名称、常见别名或配置键查找设置。'}</p>
    <Search value={term} onChange={setTerm} placeholder={scope ? '搜索'+title+'中的参数' : '搜索全部 '+entries.length+' 项参数'}/>
    {!group && <nav className="topic-links" aria-label={domain ? '进入分组' : '按面板浏览'}>
      {domain ? visibleGroups.map(g => <a key={g.id} href={'#group/'+g.id}>{g.name}</a>)
        : domains.map(d => <a key={d.id} href={'#'+d.id}>{d.name}</a>)}
    </nav>}
    <p className="result-count" role="status">{term.trim() ? '找到' : '收录'} {results.length} 项参数</p>
    <div className="results">{sectionKeys.map(key => {
      const found = sections.get(key);
      if (!found) return null;
      const heading = group ? key : groupFor(key).parent;
      return <section key={key}><h2>{domain && !group
        ? <a className="group-title" href={'#group/'+key}>{heading}<Icon name="next"/></a>
        : heading}</h2>{found.map(entry => {
        const reason = matchReason(term,entry.id);
        return <a className="result" key={entry.id} href={entryHref(entry)}>
          <div><strong>{entry.name}</strong><code>{entry.keys[0]}</code>{reason && <p className="reason">{reason}</p>}</div>
          <small className="entry-kind">{entryKind(entry)}</small><Icon name="next"/>
        </a>;
      })}</section>;
    })}</div>
    {!results.length && <div className="empty">当前范围内没有匹配项。{scope && <a className="text-link" href={'#index/'+encodeURIComponent(term.trim())}>在全部参数中搜索</a>}</div>}
  </section>;
}
function Lesson({lesson}) {
  const group = groupFor(lesson.group);
  const related = lessonsFor(lesson.group).filter(l => l!==lesson);
  return <article className="page lesson"><div className="crumb"><a href="#home">设置总览</a> / <a href={'#'+group.domain}>{domainFor(group.domain).name}</a> / <a href={'#group/'+group.id}>{group.name}</a> / {lesson.name}</div>
    <div className="lesson-heading"><p className="technical">{lesson.english}</p><h1>{lesson.name}</h1>
      <p className="path">{lesson.path.join(' › ')}</p></div>
    <div className="lesson-grid"><div className="lesson-intro"><h2>这个设置管什么</h2><p>{lesson.meaning}</p></div>
      <Viewer lesson={lesson}/>
      <div className="lesson-text"><section><h2>什么时候值得调</h2><p>{lesson.when}</p></section>
        <section><h2>回到 Studio 试一试</h2><p>{lesson.experiment}</p></section>
        <div className="keys">配置键 {lesson.keys.map(k=><code key={k}>{k}</code>)}</div>
      </div>
    </div>
    <SliceComparison id={lesson.id}/>
    <section className="related"><h2>继续查阅</h2><div className="chips">{related.map(l=><a key={l.id} href={'#lesson/'+l.id}>{l.name}</a>)}<a href="#index">全部参数</a></div></section>
  </article>;
}
function Guide({element}) {
  return <dialog ref={element} aria-labelledby="guide-title" onClick={e=>{if(e.target===e.currentTarget) {
    const bounds=e.currentTarget.getBoundingClientRect();
    if(e.clientX<bounds.left||e.clientX>bounds.right||e.clientY<bounds.top||e.clientY>bounds.bottom)e.currentTarget.close();
  }}}>
    <div className="section-bar"><h2 id="guide-title">使用指南</h2><button className="plain-icon" aria-label="关闭指南" onClick={()=>element.current.close()}><Icon name="close"/></button></div>
    <h3>找到软件里的选项</h3><p>在目录中选择耗材或工艺分组，也可以直接搜索“层高”、Layer height 或 layer_height。在电脑上按 / 可聚焦搜索。输入“拉丝”或“支撑难拆”，可以查看相关设置与判断线索。</p>
    <h3>在同一视角切换典型值</h3><p>拖动旋转模型，点加减按钮缩放，再点档位比较同一处细节。在电脑上可用滚轮缩放，或聚焦模型后用方向键旋转、加减键缩放、Home 键复位。层纹经过放大以方便观察。</p>
    <h3>回到切片软件验证</h3><p>选择匹配的设备、耗材和打印板预设，一次调整一项，重新切片，比较路径、耗时和用料。</p>
    <p className="sources">中文名称参考 Bambu Studio 2.9.2。<a href="https://github.com/bambulab/BambuStudio/blob/v02.09.02.62/src/libslic3r/PrintConfig.cpp" target="_blank" rel="noreferrer">官方参数定义</a></p>
  </dialog>;
}
function App() {
  const hash=useSyncExternalStore(subscribe,getHash);
  const [view,raw='']=hash.slice(1).split('/');
  const lesson=view==='lesson'&&lessons.find(l=>l.id===raw);
  const group=view==='group' ? groupFor(raw) : undefined;
  const domain=domainFor(group?.domain || view);
  const reference=view==='reference'&&glossary.find(entry=>entry.id===raw);
  const index=view==='index'||Boolean(domain);
  const activeDomain=domain?.id || groupFor((lesson || reference)?.group)?.domain;
  const components=view==='components';
  const home=!index&&!lesson&&!reference&&!components;
  const guide=useRef(null);
  const main=useRef(null);
  const pendingSearch=useRef(false);
  const previous=useRef(hash);
  useEffect(()=>{
    document.title=(lesson?.name || reference?.name || group?.name || domain?.name || (index?'参数索引':components?'组件样册':'Bambu Studio 设置手册'))+' · LayerLab';
    const changed = previous.current !== hash;
    previous.current = hash;
    if (home && domains.some(domain => hash === '#home-' + domain.id)) {
      const column = document.getElementById(hash.slice(1));
      column.focus({preventScroll:true});
      column.scrollIntoView();
    } else if(changed){
      window.scrollTo(0,0);
      main.current.focus({preventScroll:true});
    }
    if(pendingSearch.current && index){
      main.current.querySelector('input[type=search]')?.focus();
      pendingSearch.current=false;
    }
  },[hash,home,index,lesson,reference,group,domain,components]);
  useEffect(()=>{
    function shortcut(e){
      if(e.key!=='/'||e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,textarea')||guide.current.open)return;
      e.preventDefault();
      if (/^#(lesson|reference)\//.test(location.hash)) {
        pendingSearch.current = true;
        location.hash = 'index';
        return;
      }
      main.current.querySelector('input[type=search]')?.focus();
    }
    document.addEventListener('keydown',shortcut);return()=>document.removeEventListener('keydown',shortcut);
  },[]);
  return <><a className="skip" href="#content" onClick={e=>{e.preventDefault();main.current.focus()}}>跳到内容</a>
    <header><div className="header-inner"><Brand/>
      <Navigation index={index} home={home} activeDomain={activeDomain} openGuide={()=>guide.current.showModal()}/><ThemeSwitch/></div></header>
    <main ref={main} id="content" tabIndex={-1}>{home ? <Home/> : components ? <Components/> : lesson ? <Lesson key={lesson.id} lesson={lesson}/> : reference ? <Reference entry={reference}/> : <Index key={hash} group={group} domain={domain} query={index&&view==='index'?decoded(raw):''}/>}</main>
    <footer><Brand/><span>Bambu Studio 设置手册 · 界面参考 2.9.2</span><FolioLink href="#components">组件样册</FolioLink></footer>
    <Guide element={guide}/>
  </>;
}
createRoot(document.getElementById('root')).render(<StrictMode><App/></StrictMode>);

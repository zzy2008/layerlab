import { StrictMode, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import { lessons } from './data/lessons.js';
import { groups } from './data/groups.js';
import { entries, entryHref, groupFor, lessonsFor, matchReason, searchLessons } from './data/search.js';
import { Reference } from './components/Reference.jsx';
import { glossary } from './data/glossary.js';
import { Icon, Brand } from './components/Icon.jsx';
import { Viewer } from './components/Viewer.jsx';
import { Directory } from './components/Directory.jsx';
import { Search } from './components/Search.jsx';
import { SliceComparison } from './components/SliceComparison.jsx';
import { ThemeSwitch } from './components/ThemeSwitch.jsx';
import './styles.css';

function subscribe(notify) {
  window.addEventListener('hashchange', notify);
  return () => window.removeEventListener('hashchange', notify);
}
const getHash = () => location.hash;
function decoded(text) {
  try { return decodeURIComponent(text); } catch { return text; }
}
function Navigation({home, openGuide}) {
  return <nav className="navigation" aria-label="主导航">
    <a aria-current={home ? 'page':undefined} href="#home"><Icon name="layers"/>设置总览</a>
    <a aria-current={!home ? 'page':undefined} href="#index"><Icon name="index"/>参数索引</a>
    <button onClick={openGuide}><Icon name="book"/>使用指南</button>
  </nav>;
}
function Home() {
  const [query,setQuery] = useState('');
  return <><section className="hero"><div className="intro">
    <span className="kicker"><Icon name="layers"/> 交互式切片手册</span>
    <h1>Bambu Studio<br/>设置手册</h1>
    <p>按软件目录查参数，用三维模型对比每次调整。</p>
    <Search value={query} onChange={setQuery} suggestions placeholder="搜索设置，例如「层高」"/>
  </div><Viewer lesson={lessons.find(l => l.id==='layer')} compact/></section><Directory/></>;
}
function Index({group,query}) {
  const [term,setTerm] = useState(query);
  const results = searchLessons(term,group?.id);
  return <section className="page">
    <div className="crumb"><a href="#home">设置总览</a> / {group?.name || '参数索引'}</div>
    <h1>{group?.name || '参数索引'}</h1>
    <p className="lede">{group?.brief || '按软件名称、常见别名或配置键查找设置。'}</p>
    <Search value={term} onChange={setTerm} placeholder={group ? '搜索本组参数' : '搜索全部 '+entries.length+' 项参数'}/>
    <div className="results">{groups.map(g => {
      const found = results.filter(l => l.group===g.id);
      if (!found.length) return null;
      return <section key={g.id}><h2>{g.parent}</h2>{found.map(l => <a className="result" key={l.id} href={entryHref(l)}>
        <div><strong>{l.name}</strong><code>{l.keys[0]}</code>{matchReason(term,l.id) && <p className="reason">{matchReason(term,l.id)}</p>}</div><small className="entry-kind">{l.condition ? '简明释义' : '交互演示'}</small><Icon name="next"/></a>)}</section>;
    })}</div>
    {!results.length && <p className="empty" role="status">未找到匹配项。可以试试“层厚”“床温”或“墙层数”。</p>}
  </section>;
}
function Lesson({lesson}) {
  const group = groupFor(lesson.group);
  const related = lessonsFor(lesson.group).filter(l => l!==lesson);
  return <article className="page lesson"><div className="crumb"><a href="#home">设置总览</a> / <a href={'#group/'+group.id}>{group.name}</a> / {lesson.name}</div>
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
  const group=view==='group'&&groupFor(raw);
  const reference=view==='reference'&&glossary.find(entry=>entry.id===raw);
  const index=view==='index'||Boolean(group);
  const home=!index&&!lesson&&!reference;
  const guide=useRef(null);
  const main=useRef(null);
  const pendingSearch=useRef(false);
  const previous=useRef(hash);
  useEffect(()=>{
    document.title=(lesson?.name || reference?.name || group?.name || (index?'参数索引':'Bambu Studio 设置手册'))+' · LayerLab';
    if(previous.current!==hash){
      previous.current=hash;
      window.scrollTo(0,0);
      main.current.focus({preventScroll:true});
    }
    if(pendingSearch.current && index){
      main.current.querySelector('input[type=search]')?.focus();
      pendingSearch.current=false;
    }
  },[hash,index,lesson,reference,group]);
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
    <header><div className="header-inner"><Brand/><span className="brand-sub">切片参数手册</span>
      <Navigation home={home} openGuide={()=>guide.current.showModal()}/><ThemeSwitch/></div></header>
    <main ref={main} id="content" tabIndex={-1}>{home ? <Home/> : lesson ? <Lesson key={lesson.id} lesson={lesson}/> : reference ? <Reference entry={reference}/> : <Index key={hash} group={group} query={index&&view==='index'?decoded(raw):''}/>}</main>
    <footer><Brand/><span>Bambu Studio 设置手册 · 界面参考 2.9.2</span></footer>
    <Guide element={guide}/>
  </>;
}
createRoot(document.getElementById('root')).render(<StrictMode><App/></StrictMode>);

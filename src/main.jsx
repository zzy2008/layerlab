import { StrictMode, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import { filamentScarfLesson, lessons } from './data/lessons.js';
import { domainFor, domains, groups, groupsFor } from './data/groups.js';
import { entries, entryHref, entryKind, groupFor, indexSections, matchReason } from './data/search.js';
import { Reference } from './components/Reference.jsx';
import { DetailHeader } from './components/DetailHeader.jsx';
import { ReadingNav } from './components/ReadingNav.jsx';
import { Icon, Brand } from './components/Icon.jsx';
import { Viewer } from './components/Viewer.jsx';
import { Directory, directoryEntriesFor } from './components/Directory.jsx';
import { Search } from './components/Search.jsx';
import { SliceComparison } from './components/SliceComparison.jsx';
import { FolioLink } from '@/components/folio';
import { Components } from './components/Components.jsx';
import { ThemeSwitch } from './components/ThemeSwitch.jsx';
import './components/folio/theme.css';
import './styles.css';

function subscribe(notify) {
  window.addEventListener('hashchange', notify);
  window.addEventListener('popstate', notify);
  window.addEventListener('layerlab:navigate', notify);
  return () => {
    window.removeEventListener('hashchange', notify);
    window.removeEventListener('popstate', notify);
    window.removeEventListener('layerlab:navigate', notify);
  };
}
const getHash = () => location.hash;
const entryByHref = new Map(entries.map(entry => [entryHref(entry), entry]));
entryByHref.set('#reference/' + filamentScarfLesson.id, filamentScarfLesson);

function followHere(event) {
  if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return false;
  event.preventDefault();
  return true;
}

function pushDetail(href, reading) {
  if (href === getHash()) return;
  history.pushState({ reading }, '', href);
  window.dispatchEvent(new Event('layerlab:navigate'));
}

function decoded(text) {
  try { return decodeURIComponent(text); } catch { return text; }
}
function Navigation({home, activeDomain, index, openGuide}) {
  return <nav className="navigation" aria-label="主导航">
    <a aria-current={home ? 'page':undefined} href="#home"><Icon name="overview"/>设置总览</a>
    {domains.map(domain => <a key={domain.id} aria-label={domain.name} aria-current={activeDomain === domain.id ? 'location' : undefined} href={'#'+domain.id}>
      <Icon name={domain.icon}/>{domain.shortName}</a>)}
    <a aria-current={index && !activeDomain ? 'page':undefined} href="#index"><Icon name="index"/>参数索引</a>
    <button onClick={openGuide}><Icon name="book"/>使用指南</button>
  </nav>;
}
function Home({ restored, onOpenEntry }) {
  const [query,setQuery] = useState(restored?.query ?? '');
  const [demoOpen,setDemoOpen] = useState(restored?.demoOpen ?? false);
  const [expanded,setExpanded] = useState(restored?.expanded ?? []);
  const layer = lessons.find(lesson => lesson.id === 'layer');
  const layerGroup = groupFor(layer.group);
  function openEntry(event, entry, scope, suggestions = false) {
    onOpenEntry(event, entry, scope, { query, expanded, demoOpen, suggestions });
  }
  return <>
    <section className="home-hero" aria-labelledby="home-title">
      <div className="hero-copy">
        <p className="hero-product">Bambu Studio</p>
        <h1 id="home-title">切片设置手册</h1>
        <p className="hero-lede">按 Studio 里的位置查温度、层高和支撑。</p>
      </div>
      <div className="hero-search">
        <Search value={query} onChange={setQuery} suggestions initialActive={restored?.suggestions}
          onOpenSuggestion={(event, entry, items) => openEntry(event, entry, {
            items, scopeLabel: '搜索建议 · ' + query.trim(), returnLabel: '返回搜索建议',
          }, true)} placeholder="搜索参数，例如「层高」"/>
        <FolioLink className="home-index" href="#index">全部 {entries.length} 项参数</FolioLink>
      </div>
    </section>
    <Directory expanded={expanded} onOpenEntry={openEntry}
      onExpand={(id, open) => setExpanded(current => open ? [...current, id] : current.filter(item => item !== id))}>
      <details className="home-demo" open={demoOpen} onToggle={event => setDemoOpen(event.currentTarget.open)}>
        <summary><Icon name="cube"/>层高交互演示<Icon name="next"/></summary>
        {demoOpen && <Viewer lesson={layer}/>}
        <FolioLink href={entryHref(layer)} data-reading-focus="home-demo"
          onClick={event => openEntry(event, layer, {
            items: directoryEntriesFor(layerGroup.id),
            scopeLabel: layerGroup.name, returnLabel: '返回首页目录',
          })}>查看层高参数与真实切片对照</FolioLink>
      </details>
    </Directory>
  </>;
}
function Index({group, domain, query, restored, onOpenEntry}) {
  const [term,setTerm] = useState(restored?.query ?? query);
  const title = group?.name || domain?.name || '参数索引';
  const visibleGroups = group ? [group] : domain ? groupsFor(domain.id) : groups;
  const scope = group || domain;
  const sections = indexSections(term, group, domain);
  const results = sections.flatMap(([, items]) => items);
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
    <div className="results">{sections.map(([key, found]) => {
      const heading = group ? key : groupFor(key).parent;
      return <section key={key}><h2>{domain && !group
        ? <a className="group-title" href={'#group/'+key}>{heading}<Icon name="next"/></a>
        : heading}</h2>{found.map(entry => {
        const reason = matchReason(term,entry.id);
        return <a className="result" key={entry.id} href={entryHref(entry)} data-reading-focus={entry.id}
          onClick={event => onOpenEntry(event, entry, {
            items: results,
            scopeLabel: term.trim() ? title + ' · ' + term.trim() : title,
            returnLabel: '返回' + title,
          }, { query: term })}>
          <div><strong>{entry.name}</strong><code>{entry.keys[0]}</code>{reason && <p className="reason">{reason}</p>}</div>
          <small className="entry-kind">{entryKind(entry)}</small><Icon name="next"/>
        </a>;
      })}</section>;
    })}</div>
    {!results.length && <div className="empty">当前范围内没有匹配项。{scope && <a className="text-link" href={'#index/'+encodeURIComponent(term.trim())}>在全部参数中搜索</a>}</div>}
  </section>;
}
function Lesson({lesson, reading}) {
  const related = lesson.related && entries.find(entry => entry.id === lesson.related);
  return <article className="page detail lesson">
    <DetailHeader entry={lesson} reading={reading}/>
    <div className="lesson-grid"><div className="lesson-intro"><h2>这个设置管什么</h2><p>{lesson.meaning}</p></div>
      <Viewer lesson={lesson}/>
      <div className="lesson-text"><section><h2>什么时候值得调</h2><p>{lesson.when}</p></section>
        <section><h2>回到 Studio 试一试</h2><p>{lesson.experiment}</p></section>
        <div className="keys">配置键 {lesson.keys.map(k=><code key={k}>{k}</code>)}</div>
      </div>
    </div>
    <SliceComparison id={lesson.id}/>
    {related && <div className="chips"><a href={entryHref(related)}
      onClick={event => reading.onNavigate(event, related)}>关联演示 · {related.name}</a></div>}
    <ReadingNav {...reading}/>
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
  const detail=entryByHref.get('#'+view+'/'+raw);
  const lesson=detail?.choices ? detail : undefined;
  const group=view==='group' ? groupFor(raw) : undefined;
  const domain=domainFor(group?.domain || view);
  const reference=detail?.condition ? detail : undefined;
  const index=view==='index'||Boolean(domain);
  const activeDomain=domain?.id || groupFor((lesson || reference)?.group)?.domain;
  const components=view==='components';
  const home=!index&&!lesson&&!reference&&!components;
  const guide=useRef(null);
  const main=useRef(null);
  const pendingSearch=useRef(false);
  const previous=useRef(hash);
  const restored = history.state?.list;
  const reading = detail ? readingNavigation(detail) : undefined;

  function openEntry(event, entry, { items, scopeLabel, returnLabel }, list) {
    if (!followHere(event)) return;
    // Update the existing list entry so Back and Forward share the same snapshot.
    history.replaceState({ list: {
      ...list, focus: event.currentTarget.dataset.readingFocus, scroll: window.scrollY,
    } }, '');
    pushDetail(entryHref(entry), {
      order: items.map(entryHref), scopeLabel, returnLabel,
      returnHref: hash || '#home', depth: 1,
    });
  }

  function readingNavigation(entry) {
    const href = entryHref(entry);
    const saved = history.state?.reading;
    const group = groupFor(entry.group);
    const context = saved?.order.includes(href) ? saved : {
      order: indexSections('', group).flatMap(([, items]) => items.map(entryHref)),
      scopeLabel: group.name,
      returnLabel: '返回' + group.name,
      returnHref: '#group/' + group.id,
      depth: 0,
    };
    const { order, depth, scopeLabel, returnHref, returnLabel } = context;
    const index = order.indexOf(href);
    return {
      previous: entryByHref.get(order[index - 1]),
      next: entryByHref.get(order[index + 1]),
      position: index + 1,
      total: order.length,
      scopeLabel, returnHref, returnLabel,
      onNavigate(event, target) {
        const targetHref = entryHref(target);
        if (order.includes(targetHref) && followHere(event)) {
          pushDetail(targetHref, { ...context, depth: depth ? depth + 1 : 0 });
        }
      },
      onReturn(event) {
        // A direct link has no originating list in history. Let its group link navigate normally.
        if (depth && followHere(event)) history.go(-depth);
      },
    };
  }

  useEffect(() => {
    const restoration = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    return () => { history.scrollRestoration = restoration; };
  }, []);

  useLayoutEffect(()=>{
    document.title=(lesson?.name || reference?.name || group?.name || domain?.name || (index?'参数索引':components?'组件样册':'Bambu Studio 设置手册'))+' · LayerLab';
    const changed = previous.current !== hash;
    previous.current = hash;
    if ((home || index) && restored) {
      const link = main.current.querySelector('[data-reading-focus="' + CSS.escape(restored.focus) + '"]');
      (link ?? main.current).focus({ preventScroll: true });
      window.scrollTo({ top: restored.scroll, behavior: 'instant' });
    } else if (home && domains.some(domain => hash === '#home-' + domain.id)) {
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
    <main ref={main} id="content" tabIndex={-1}>{home ? <Home restored={restored} onOpenEntry={openEntry}/> : components ? <Components/> : lesson ? <Lesson key={lesson.id} lesson={lesson} reading={reading}/> : reference ? <Reference entry={reference} reading={reading}/> : <Index key={hash} group={group} domain={domain} query={index&&view==='index'?decoded(raw):''} restored={restored} onOpenEntry={openEntry}/>}</main>
    <footer><Brand/><span>Bambu Studio 设置手册 · 界面参考 2.9.2</span><FolioLink href="#components">组件样册</FolioLink></footer>
    <Guide element={guide}/>
  </>;
}
createRoot(document.getElementById('root')).render(<StrictMode><App/></StrictMode>);

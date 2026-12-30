import { StrictMode, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import { filamentScarfLesson, lessons } from './data/lessons.js';
import { domainFor, domains } from './data/groups.js';
import { entries, entryHref, groupFor, indexSections } from './data/search.js';
import { Reference } from './components/Reference.jsx';
import { DetailHeader } from './components/DetailHeader.jsx';
import { ReadingNav } from './components/ReadingNav.jsx';
import { RelatedEntry } from './components/RelatedEntry.jsx';
import { Icon, Brand } from './components/Icon.jsx';
import { Viewer } from './components/Viewer.jsx';
import { Directory, directoryEntriesFor } from './components/Directory.jsx';
import { Search } from './components/Search.jsx';
import { Index } from './components/Index.jsx';
import { SliceComparison } from './components/SliceComparison.jsx';
import { FolioLink } from '@/components/folio';
import { Components } from './components/Components.jsx';
import { ThemeSwitch } from './components/ThemeSwitch.jsx';
import './components/folio/theme.css';
import './motion/motion.css';
import './styles.css';
import { refresh as refreshMotion } from './motion/motion.js';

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
const filterDraftPrefix = 'layerlab:index:';
const demoCount = entries.filter(entry => entry.choices).length;
let initialHomeMotion = true;

function followHere(event) {
  if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return false;
  event.preventDefault();
  return true;
}

function pushRoute(href, state) {
  if (href === getHash()) return;
  history.pushState(state, '', href);
  window.dispatchEvent(new Event('layerlab:navigate'));
}

function decoded(text) {
  try { return decodeURIComponent(text); } catch { return text; }
}

function restoredList(state) {
  if (!state?.filterId) return state?.list;
  try {
    const query = sessionStorage.getItem(state.filterId);
    if (query !== null) return { ...state.list, query };
  } catch { /* Session storage can be disabled for local files. */ }
  return state.list;
}

function Navigation({home, activeDomain, index, openGuide}) {
  return <nav className="navigation" aria-label="主导航">
    <a aria-current={home ? 'page':undefined} href="#home"><Icon name="overview"/>设置总览</a>
    {domains.map(domain => <a key={domain.id} aria-label={domain.name} aria-current={activeDomain === domain.id ? 'location' : undefined} href={'#'+domain.id}>
      <Icon name={domain.icon}/>{domain.shortName}</a>)}
    <a aria-current={index && !activeDomain ? 'page':undefined} href="#index"><Icon name="index"/>参数索引</a>
    <button type="button" aria-haspopup="dialog" onClick={openGuide}><Icon name="book"/>使用指南</button>
  </nav>;
}
function Home({ restored, onOpenEntry, onSaveList, jumpDomain }) {
  const [query,setQuery] = useState(restored?.query ?? '');
  const [demoOpen,setDemoOpen] = useState(restored?.demoOpen ?? false);
  const [expanded,setExpanded] = useState(restored?.expanded ?? []);
  const animateEntrance = useRef(initialHomeMotion);
  useEffect(() => {
    if (!initialHomeMotion) return;
    initialHomeMotion = false;
    refreshMotion();
  }, []);
  const layer = lessons.find(lesson => lesson.id === 'layer');
  const layerGroup = groupFor(layer.group);
  function openEntry(event, entry, scope, suggestions = false) {
    onOpenEntry(event, entry, scope, { query, expanded, demoOpen, suggestions });
  }
  return <>
    <section className="home-hero" aria-labelledby="home-title">
      <div className="hero hero-copy" data-enter={animateEntrance.current ? '' : 'off'}>
        <h1 id="home-title" data-enter-whole>切片设置手册</h1>
        <p className="hero-lede">
          <span lang="en">Bambu Studio</span>
          <FolioLink className="home-index" href="#index" aria-label={`查看全部 ${entries.length} 项参数`}><b>{entries.length}</b> 项参数</FolioLink>
          <span><b>{demoCount}</b> 个交互演示</span>
        </p>
      </div>
      <div className="hero-search">
        <Search value={query} onChange={setQuery} suggestions initialActive={restored?.suggestions}
          onOpenSuggestion={(event, entry, items) => openEntry(event, entry, {
            items, scopeLabel: '搜索结果 · ' + query.trim(), returnLabel: '返回搜索建议',
          }, true)} onOpenResults={() => onSaveList({ query, expanded, demoOpen, suggestions: Boolean(query.trim()), focus: 'home-search' })}
          placeholder="参数名、配置键或打印现象"/>
      </div>
    </section>
    <Directory jumpDomain={jumpDomain} expanded={expanded} onOpenEntry={openEntry}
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
function Lesson({lesson, reading}) {
  return <article className="page detail lesson">
    <DetailHeader entry={lesson} reading={reading}/>
    <div className="lesson-grid"><div className="lesson-intro"><h2>这个设置管什么</h2><p>{lesson.meaning}</p></div>
      <Viewer lesson={lesson}/>
      <div className="lesson-text"><section><h2>什么时候值得调</h2><p>{lesson.when}</p></section>
        <section><h2>回到 Studio 试一试</h2><p>{lesson.experiment}</p></section>
      </div>
    </div>
    <SliceComparison id={lesson.id}/>
    <div className="keys">配置键 {lesson.keys.map(k=><code key={k}>{k}</code>)}</div>
    <RelatedEntry id={lesson.related} onNavigate={reading.onNavigate}/>
    <ReadingNav {...reading}/>
  </article>;
}
function Guide({element}) {
  return <dialog ref={element} aria-labelledby="guide-title" onClick={e=>{if(e.target===e.currentTarget) {
    const bounds=e.currentTarget.getBoundingClientRect();
    if(e.clientX<bounds.left||e.clientX>bounds.right||e.clientY<bounds.top||e.clientY>bounds.bottom)e.currentTarget.close();
  }}}>
    <div className="section-bar"><h2 id="guide-title">使用指南</h2><button type="button" className="plain-icon" aria-label="关闭指南" onClick={()=>element.current.close()}><Icon name="close"/></button></div>
    <h3>找到软件里的选项</h3><p>在目录中选择耗材或工艺分组，也可以直接搜索“层高”、Layer height 或 layer_height。在电脑上按 / 可聚焦搜索。可以在参数索引输入 Studio 中看到的名称或复制配置键。输入“拉丝”或“支撑难拆”，可以查看相关设置与判断线索。</p>
    <h3>连续查阅参数</h3><p>用「上一项」和「下一项」沿当前目录或搜索结果的顺序查阅。点「返回」回到原来的列表与入口。</p>
    <h3>在同一视角切换典型值</h3><p>拖动旋转模型，点加减按钮缩放，再点档位比较同一处细节。在电脑上点选演示画布后可用滚轮缩放，也可用方向键旋转、加减键缩放、Home 键复位。层纹经过放大以方便观察。</p>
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
  const restored = restoredList(history.state);
  const reading = detail ? readingNavigation(detail) : undefined;

  function saveList(list) {
    const snapshot = { ...list, scroll: window.scrollY };
    const filterId = history.state?.filterId;
    history.replaceState({ list: snapshot }, '');
    if (filterId) {
      try { sessionStorage.removeItem(filterId); } catch { /* The snapshot is already saved. */ }
    }
    return snapshot;
  }

  function storeIndexFilter(query) {
    const state = history.state;
    // One history write per draft keeps fast typing below browser mutation limits.
    const filterId = state?.filterId ?? filterDraftPrefix + Date.now() + '-' + Math.random().toString(36).slice(2);
    try {
      sessionStorage.setItem(filterId, query);
      if (!state?.filterId) {
        const ids = Object.keys(sessionStorage).filter(key => key.startsWith(filterDraftPrefix)).sort();
        for (const expired of ids.slice(0, Math.max(0, ids.length - 50))) sessionStorage.removeItem(expired);
      }
    } catch {
      return false;
    }
    if (!state?.filterId) history.replaceState({ filterId }, '');
    return true;
  }

  function saveIndexFilter(query) {
    if (hash === getHash()) saveList({ query });
  }

  function openEntry(event, entry, { items, scopeLabel, returnLabel }, list) {
    if (!followHere(event)) return;
    // Keep a copy in the reading state in case the browser discards the originating page.
    const source = saveList({ ...list, focus: event.currentTarget.dataset.readingFocus });
    pushRoute(entryHref(entry), { reading: {
      order: items.map(entryHref), scopeLabel, returnLabel, source,
      returnHref: hash || '#home', depth: 1,
    } });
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
          pushRoute(targetHref, { reading: { ...context, depth: depth ? depth + 1 : 0 } });
        }
      },
      onReturn(event) {
        // A direct link has no originating list in history. Let its group link navigate normally.
        if (!depth || !followHere(event)) return;
        const navigation = window.navigation;
        const current = navigation?.currentEntry;
        // Local files can lack navigation entries. Use the saved list for long walks there.
        const canGoBack = current
          ? navigation.entries().some(item => item.index === current.index - depth)
          : depth < Math.min(history.length, 30);
        if (canGoBack) history.go(-depth);
        else pushRoute(returnHref, { list: context.source });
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
    if ((home || index) && restored?.focus) {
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
      if(e.key!=='/'||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,textarea,[contenteditable]')||guide.current.open)return;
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
    <header className="site-header"><div className="wrap header-inner"><Brand/>
      <Navigation index={index} home={home} activeDomain={activeDomain} openGuide={()=>guide.current.showModal()}/><ThemeSwitch/></div></header>
    <main ref={main} id="content" className="wrap" tabIndex={-1}>{home ? <Home jumpDomain={hash.startsWith('#home-') ? hash.slice(6) : undefined} restored={restored} onOpenEntry={openEntry} onSaveList={saveList}/> : components ? <Components/> : lesson ? <Lesson key={lesson.id} lesson={lesson} reading={reading}/> : reference ? <Reference entry={reference} reading={reading}/> : <Index key={hash} group={group} domain={domain} query={index&&view==='index'?decoded(raw):''} restored={restored} onOpenEntry={openEntry} onFilterChange={storeIndexFilter} onSaveFilter={saveIndexFilter}/>}</main>
    <footer className="site-footer"><div className="wrap footer-inner"><Brand/>
      <p>Bambu Studio 设置手册 <span aria-hidden="true">·</span> 界面参考 2.9.2</p>
      <FolioLink href="#components">组件样册</FolioLink>
    </div></footer>
    <Guide element={guide}/>
  </>;
}
createRoot(document.getElementById('root')).render(<StrictMode><App/></StrictMode>);

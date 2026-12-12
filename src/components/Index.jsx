import { useRef, useState } from 'react';
import { displaySearchKey, entries, entryHref, groupFor, indexSections, matchReason, searchLessons } from '../data/search.js';
import { entrySummary } from '../data/catalogSummaries.js';
import { Icon } from './Icon.jsx';
import { Search } from './Search.jsx';
import './manual-pages.css';

function Result({ entry, term, showPath, onClick }) {
  const reason = matchReason(term, entry.id);
  const key = displaySearchKey(entry, term);
  const nameId = 'result-' + entry.id;
  const descriptionId = nameId + '-description';
  return <a className="result" href={entryHref(entry)} data-reading-focus={entry.id}
    aria-labelledby={nameId} aria-describedby={entry.choices ? descriptionId + ' ' + nameId + '-demo' : descriptionId} onClick={onClick}>
    <div className="result-copy">
      <div className="result-name">
        <strong id={nameId}>{entry.name}</strong>
        {entry.choices && <span className="result-demo" id={nameId + '-demo'}><Icon name="cube"/>演示</span>}
      </div>
      <p id={descriptionId} className={reason ? 'reason' : 'result-summary'}>{reason || entrySummary(entry)}</p>
      {key && <code>{key}</code>}
      {showPath && <span className="result-path">{entry.path.slice(0, -1).join(' › ')}</span>}
    </div>
    <Icon name="next"/>
  </a>;
}

export function Index({ group, domain, query, restored, onOpenEntry, onFilterChange, onSaveFilter }) {
  const [term, setTerm] = useState(restored?.query ?? query);
  const list = useRef(null);
  const mobileJump = useRef(null);
  const unsavedFilter = useRef(null);
  const title = group?.name || domain?.name || '参数索引';
  const scope = group || domain;
  const filtering = Boolean(term.trim());
  const ranked = filtering && !scope;
  const sections = ranked ? [] : indexSections(term, group, domain);
  const results = ranked ? searchLessons(term) : sections.flatMap(([, items]) => items);

  function jumpToSection(index) {
    if (mobileJump.current) mobileJump.current.open = false;
    const target = list.current.querySelector('#catalog-section-' + index);
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'start' });
  }

  function chapterLinks(className) {
    return <nav className={className} aria-label="跳到本页章节">
      {sections.map(([key], index) => <button key={key} type="button" onClick={() => jumpToSection(index)}>
        {group ? key : groupFor(key).name}<Icon name="next"/>
      </button>)}
    </nav>;
  }

  function renderResult(entry) {
    return <Result key={entry.id} entry={entry} term={term} showPath={ranked}
      onClick={event => onOpenEntry(event, entry, {
        items: results,
        scopeLabel: filtering ? title + ' · ' + term.trim() : title,
        returnLabel: '返回' + title,
      }, { query: term })}/>;
  }

  return <section className="page catalog-page" data-domain={domain?.id}>
    <div className="catalog-intro">
      <div className="catalog-heading">
        <div className="crumb"><a href="#home">设置总览</a>{group && <> / <a href={'#' + domain.id}>{domain.name}</a></>}</div>
        <h1>{title}</h1>
        <p className="lede">{scope?.brief || '按软件名称、常见别名或配置键查找设置。'}</p>
      </div>
      <Search value={term} onBlur={() => {
        if (unsavedFilter.current === null) return;
        onSaveFilter(unsavedFilter.current);
        unsavedFilter.current = null;
      }} onChange={value => {
        setTerm(value);
        unsavedFilter.current = onFilterChange(value) ? null : value;
      }} placeholder={scope ? '搜索' + title + '中的参数' : '搜索全部 ' + entries.length + ' 项参数'}/>
    </div>

    <div className="catalog-body">
      <div className="catalog-overview">
        <p className="result-count" role="status">{filtering ? '找到' : '收录'} {results.length} 项参数</p>
        {!filtering && sections.length > 1 && <>
          {chapterLinks('catalog-jump catalog-jump-desktop')}
          <details className="catalog-jump-disclosure" ref={mobileJump}>
            <summary>跳到章节<Icon name="next"/></summary>
            {chapterLinks('catalog-jump catalog-jump-mobile')}
          </details>
        </>}
      </div>

      <div className="results" ref={list}>
        {ranked && <div className="result-list">{results.map(renderResult)}</div>}
        {sections.map(([key, found], index) => {
          const sectionGroup = !group && groupFor(key);
          const id = 'catalog-section-' + index;
          return <section key={key} data-domain={sectionGroup?.domain || group?.domain}>
            <div className="result-heading">
              <h2 id={id} tabIndex={-1}>{sectionGroup
                ? <a className="group-title" href={'#group/' + key}>{sectionGroup.parent}<Icon name="next"/></a>
                : key}</h2>
              {sectionGroup && !filtering && <p>{sectionGroup.brief}</p>}
            </div>
            <div className="result-list">{found.map(renderResult)}</div>
          </section>;
        })}
        {!results.length && <div className="empty">当前范围内没有匹配项。{scope && <a className="text-link"
          href={'#index/' + encodeURIComponent(term.trim())}>在全部参数中搜索</a>}</div>}
      </div>
    </div>
  </section>;
}

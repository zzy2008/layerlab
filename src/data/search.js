import { filamentScarfLesson, lessons } from './lessons.js';
import { glossary } from './glossary.js';
import { groups } from './groups.js';

const normalize = text => text.toLowerCase().replace(/[\s_·-]+/gu, '');
export const groupFor = id => groups.find(group => group.id === id);
export const lessonsFor = id => lessons.filter(lesson => lesson.group === id);
export const entries = [
  ...lessons.filter(lesson => lesson !== filamentScarfLesson),
  // Keep the promoted lesson in its existing directory and reading order.
  ...glossary.flatMap(entry => entry.id === 'chamberTemp' ? [entry, filamentScarfLesson] : [entry]),
];
export const entryKind = entry => entry.tradeoff ? '参数详解' : entry.condition ? '简明释义' : '交互演示';
export const entryHref = entry => '#' + (entry.condition ? 'reference/' : 'lesson/') + entry.id;

// A symptom is a route to an observation, never a diagnosis.
const symptoms = [
  { terms: ['拉丝','有细丝','有毛丝'], links: {
    retractLength: '两柱之间有细丝时，先核对温度和耗材干燥状态，再观察回抽后起笔是否缺料。',
    nozzle: '空驶处有细丝时，核对喷嘴温度，并先排除耗材吸湿和回抽设置的影响。',
  }},
  { terms: ['支撑难拆','支撑拆不掉','支撑粘住'], links: {
    gap: '支撑粘在悬垂底面时，先看上下间隙；检查接触面材料是否相同。',
    sideClearance: '支撑粘在侧壁时，观察水平距离；与底面粘连分开判断。',
    interfaceSpacing: '接触面过密也会影响拆除，和顶部 Z 距离分两次对照。',
  }},
  { terms: ['翘边','底角翘','底边翘起'], links: {
    bed: '先核对板型和板面清洁情况，再看首层与其它层床温。',
    brim: '底角接触面积小时，查看外侧薄边是否贴到模型。',
  }},
  { terms: ['顶面塌陷','顶面有洞','顶面下陷'], links: {
    density: '从剖面看第一层顶壳下方的支点间隔，再检查顶壳厚度。',
    top: '看填充上方是否有足够实心层，同时排除挤出不连续。',
  }},
  { terms: ['高速缺料','高速断线'], links: {
    volume: '检查缺料位置的体积流量，再排除喷嘴堵塞、耗材送进不畅。',
  }},
];
function symptomLinks(query) {
  const value = normalize(query);
  return symptoms.find(group => group.terms.some(term => value.includes(term)))?.links || {};
}
export function matchReason(query,id) { return symptomLinks(query)[id]; }
export function searchLessons(query, groupId, domainId) {
  const words = query.trim().split(/\s+/u).map(normalize);
  const reasons = symptomLinks(query);
  return entries.filter(entry => {
    const group = groupFor(entry.group);
    if ((domainId && group.domain !== domainId) || (groupId && group.id !== groupId)) return false;
    if (reasons[entry.id]) return true;
    const terms = [entry.name, entry.english, ...entry.keys, ...entry.aliases,
      ...entry.path, group.name].map(normalize);
    return words.every(word => terms.some(term => term.includes(word)));
  });
}

export function indexSections(query, group, domain) {
  const results = searchLessons(query, group?.id, domain?.id);
  const sections = new Map(group ? [] : groups
    .filter(item => !domain || item.domain === domain.id)
    .map(item => [item.id, []]));
  for (const entry of results) {
    const key = group ? entry.path[2] || group.name : entry.group;
    if (!sections.has(key)) sections.set(key, []);
    sections.get(key).push(entry);
  }
  return [...sections].filter(([, items]) => items.length);
}

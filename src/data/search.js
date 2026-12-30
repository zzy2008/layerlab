import { filamentScarfLesson, lessons } from './lessons.js';
import { glossary } from './glossary.js';
import { groups } from './groups.js';

const wordsFor = text => text.normalize('NFKC').toLowerCase().match(/[a-z\d]+|[\p{L}\p{N}]+/gu) ?? [];
const normalize = text => wordsFor(text).join('');
const materialNames = new Set(['pla', 'petg', 'pet', 'abs', 'asa', 'tpu', 'pva', 'hips', 'pps', 'ppa']);
export const groupFor = id => groups.find(group => group.id === id);
const scarfIndex = glossary.findLastIndex(entry => entry.group === filamentScarfLesson.group) + 1;
export const entries = [
  ...lessons.filter(lesson => lesson !== filamentScarfLesson),
  ...glossary.slice(0, scarfIndex),
  filamentScarfLesson,
  ...glossary.slice(scarfIndex),
];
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
  { terms: ['首层不粘','底层不粘','首层不沾','底层不沾','不粘打印板'], links: {
    bed: '先核对板型和板面清洁情况，再看首层与其它层床温。',
    brim: '底部接触面积小时，查看外侧薄边是否贴到模型。',
  }},
  { terms: ['顶面塌陷','顶面有洞','顶面下陷'], links: {
    density: '从剖面看第一层顶壳下方的支点间隔，再检查顶壳厚度。',
    top: '看填充上方是否有足够实心层，同时排除挤出不连续。',
  }},
  { terms: ['高速缺料','高速断线'], links: {
    volume: '检查缺料位置的体积流量，再排除喷嘴堵塞、耗材送进不畅。',
  }},
];
export const symptomTerms = Object.freeze(symptoms.map(({ terms }) => terms[0]));

function symptomLinks(query) {
  const value = normalize(query);
  return symptoms.find(group => group.terms.some(term => value.includes(term)))?.links || {};
}
export function matchReason(query,id) { return symptomLinks(query)[id]; }

function matchesWord(text, word) {
  if (!/^[a-z\d]+$/u.test(word)) return text.join('').includes(word);
  const allowPrefix = word.length >= 3 && !materialNames.has(word);
  return text.some(value => value === word || (allowPrefix && value.startsWith(word)));
}

const searchEntries = entries.map(entry => {
  const group = groupFor(entry.group);
  return {
    entry, group,
    names: [entry.name, entry.english, ...entry.keys].map(normalize),
    aliases: entry.aliases.map(normalize),
    fields: [entry.name, entry.english, ...entry.keys, ...entry.aliases, ...entry.path, group.name].map(wordsFor),
  };
});

function relevance(item, phrase, words, reasons) {
  if (item.names.includes(phrase)) return 5;
  if (item.aliases.includes(phrase)) return 4;
  if (item.fields.some(field => field.join('') === phrase)) return 3;
  if (reasons[item.entry.id]) return 2;
  if (words.every(word => item.fields.some(field => matchesWord(field, word)))) return 1;
  return 0;
}

export function searchLessons(query, groupId, domainId) {
  const words = wordsFor(query);
  const phrase = words.join('');
  if (query.trim() && !phrase) return [];
  const reasons = symptomLinks(query);
  const scope = searchEntries.filter(({ group }) => (!domainId || group.domain === domainId) && (!groupId || group.id === groupId));
  if (!phrase) return scope.map(({ entry }) => entry);
  return scope.map(item => ({ ...item, rank: relevance(item, phrase, words, reasons) }))
    .filter(({ rank }) => rank).sort((a, b) => b.rank - a.rank).map(({ entry }) => entry);
}

export function displaySearchKey(entry, query) {
  const words = wordsFor(query);
  if (!words.length) return undefined;
  return entry.keys.find(key => normalize(key) === words.join(''))
    ?? entry.keys.find(key => words.every(word => matchesWord(wordsFor(key), word)));
}

export function indexSections(query, group, domain) {
  const results = searchLessons(query, group?.id, domain?.id);
  const sections = new Map(group || query.trim() ? [] : groups
    .filter(item => !domain || item.domain === domain.id)
    .map(item => [item.id, []]));
  for (const entry of results) {
    const key = group ? entry.path[2] || group.name : entry.group;
    if (!sections.has(key)) sections.set(key, []);
    sections.get(key).push(entry);
  }
  return [...sections].filter(([, items]) => items.length);
}

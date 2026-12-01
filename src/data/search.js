import { lessons } from './lessons.js';
import { groups } from './groups.js';

const normalize = text => text.toLowerCase().replace(/[\s_·-]+/gu, '');
export const groupFor = id => groups.find(group => group.id === id);
export const lessonsFor = id => lessons.filter(lesson => lesson.group === id);
export function searchLessons(query, groupId) {
  const words = query.trim().split(/\s+/u).map(normalize);
  return lessons.filter(lesson => {
    if (groupId && lesson.group !== groupId) return false;
    const terms = [lesson.name, lesson.english, ...lesson.keys, ...lesson.aliases,
      ...lesson.path, groupFor(lesson.group).name].map(normalize);
    return words.every(word => terms.some(term => term.includes(word)));
  });
}

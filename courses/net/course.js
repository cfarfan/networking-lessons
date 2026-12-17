/* Course: Networking. Files in this folder:
 *   course.js          this file: settings for the engine
 *   ui.js              tab title, sidebar subtitle and course-home copy, per language
 *   roadmap.js         the 16 steps, their intros and reading lists (topic order from Computer Networks: A Systems Approach, CC BY 4.0)
 *   lessons/stepNN.js  the lessons for step NN (English, the source; original)
 *   i18n/<lang>/       translations: roadmap.js and stepNN.js
 */
window.COURSE = {
  id: 'net',
  stepFiles: 16,                                  // lessons/step00.js .. step15.js
  translations: ['es', 'pt-BR', 'de', 'fr', 'it', 'nl', 'pl', 'tr', 'id', 'vi', 'el', 'uk', 'ru', 'ja'],                               // folders in i18n/; other languages fall back to English text
  color: '#ffab70',                               // the course's color: course home stripe, sidebar mark, its card on the hub
  stepIcons: ['globe', 'plug', 'split', 'tag', 'route', 'building', 'api', 'check', 'gauge', 'book', 'code', 'wave', 'network', 'lock', 'shield', 'search'],
};

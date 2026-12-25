import { samples } from '../engine';
import { findWord, studyList } from '../lists';

test('Örnek cümlede öğretilen kelime bulunur', () => {
  expect(findWord('The guests arrived at eight.', 'guest')).toEqual(['The ', 'guests', ' arrived at eight.']);
  expect(findWord('They threw a party for me.', 'throw a party')).toEqual(['They ', 'threw a party', ' for me.']);
  expect(findWord('I grew up there.', 'grow up')).toEqual(['I ', 'grew up', ' there.']);
  expect(findWord('We went out.', 'go out')).toEqual(['We went out.', '', '']);
  expect(findWord('It was crowded.', 'crowded')).toEqual(['It was ', 'crowded', '.']);
  expect(findWord('She went home.', 'go')).toEqual(['She went home.', '', '']);
  expect(findWord('Any idea?', 'a')).toEqual(['Any idea?', '', '']);
  for (const s of samples) for (const v of s.feedback.vocabulary) expect([v.word, findWord(v.example, v.word)[1]]).not.toEqual([v.word, '']);
});

test('Çalışma konusunun yanına ilgili hata gelir', () => {
  const e = (type: string, original: string) => ({ type, original, correction: '', explanation: '' });
  const errors = [e('tense', 'I go'), e('subject_verb_agreement', 'She live'), e('tense', 'I see')];
  const show = (topics: string[]) => studyList(topics, errors).map((s) => [s.title, s.example?.original]);
  expect(show(['geçmiş zaman (Past Simple)', 'Geniş zaman (Present Simple)', 'Edatlar', 'Düzensiz fiiller'])).toEqual([
    ['Geçmiş zaman (Past Simple)', 'I go'],
    ['Geniş zaman (Present Simple)', 'She live'],
    ['Edatlar', undefined],
    ['Düzensiz fiiller', 'I see'],
  ]);
  expect(show(['olumsuzluk', 'irregular verbs', 'there is / there are'])).toEqual([['Olumsuzluk', undefined], ['irregular verbs', 'I go'], ['There is / there are', 'She live']]);
});

import { samples } from '../engine';
import { markText } from '../marks';

const e = (original: string, correction: string) => ({ original, correction, explanation: '', type: 'tense' });

test('Hatalı yerler metinde işaretlenir', () => {
  const text = 'Yesterday I go to school. um I am agree, yes.';
  const pieces = markText(text, [e('I am agree', 'I agree'), e('yesterday I go to school.', 'yesterday I went to school.'), e('yok böyle', 'x')]);
  expect(pieces.filter((p) => p.wrong).map((p) => p.text)).toEqual(['go', 'am']);
  expect(pieces.map((p) => p.text).join('')).toBe(text);
  // Kısaltılmış cümle de bulunur; yalnız tek kelimesi tutan yanlış yer işaretlenmez.
  const wrong = (t: string, o: string, c: string) => markText(t, [e(o, c)]).filter((p) => p.wrong).map((p) => p.text);
  expect(wrong('Our teacher give us only five questions.', 'Our teacher {give} us five questions.', 'Our teacher {gave} us five questions.')).toEqual(['give']);
  expect(wrong('It is good. They go home.', 'We {go} there.', 'We {went} there.')).toEqual([]);
  // Aynı yer iki kez işaretlenmez, hata yoksa metin olduğu gibi kalır.
  expect(markText('I go.', [e('I go', 'I went'), e('go', 'went')]).filter((p) => p.wrong)).toHaveLength(1);
  expect(markText('Hi.', [])).toEqual([{ text: 'Hi.', wrong: false }]);
});

test('Örneklerdeki her hata metinde bulunur', () => {
  for (const s of samples) {
    const pieces = markText(s.text, s.feedback.errors);
    expect([s.topic, pieces.filter((p) => p.wrong).length]).toEqual([s.topic, s.feedback.errors.length]);
    expect(pieces.map((p) => p.text).join('')).toBe(s.text);
  }
});

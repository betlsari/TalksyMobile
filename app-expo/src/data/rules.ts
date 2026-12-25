/** Hata türlerinin kısa kuralları. Örneklerde {süslü ayraç} vurgulanacak kısımdır. Metinler taslaktır, öğretmen kontrol etmeli. */
export type Rule = { text: string; examples: { wrong: string; right: string }[] };

export const rules: Record<string, Rule | undefined> = {
  tense: {
    text: '“Yesterday” ya da “last week” gibi bitmiş bir zaman söylüyorsan fiilin geçmiş hâlini kullan. Geçmişte başlayıp hâlâ süren bir şey için “have” gerekir.',
    examples: [
      { wrong: 'Yesterday I {go} to the cinema.', right: 'Yesterday I {went} to the cinema.' },
      { wrong: 'I {live} here for ten years.', right: 'I {have lived} here for ten years.' },
    ],
  },
  subject_verb_agreement: {
    text: 'Geniş zamanda he, she ve it ile fiile “-s” gelir. “Be” fiili de özneye göre değişir: I am, she is, they are.',
    examples: [
      { wrong: 'She {like} music.', right: 'She {likes} music.' },
      { wrong: 'My friends {is} here.', right: 'My friends {are} here.' },
    ],
  },
  article: {
    text: 'Sayılabilen tekil bir isim genelde tek başına durmaz. İlk kez söz ediyorsan “a” ya da “an”, hangisi olduğu belliyse “the” kullan.',
    examples: [
      { wrong: 'I bought {new phone}.', right: 'I bought {a new phone}.' },
      { wrong: 'Can you close {door}?', right: 'Can you close {the door}?' },
    ],
  },
  preposition: {
    text: 'Edatlar Türkçeden birebir çevrilmez, en iyisi fiille birlikte öğrenmektir. Zaman söylerken saatlerde “at”, günlerde “on”, aylarda “in” kullan.',
    examples: [
      { wrong: 'I {listen music} at night.', right: 'I {listen to music} at night.' },
      { wrong: 'We met {in} Monday.', right: 'We met {on} Monday.' },
    ],
  },
  word_order: {
    text: 'Düz cümlede sıra şöyledir: önce kim, sonra ne yaptığı, sonra neyi. Zaman çoğunlukla sona gelir. Cümlenin içindeki soruda da bu sıra bozulmaz.',
    examples: [
      { wrong: 'I {a film watched} yesterday.', right: 'I {watched a film} yesterday.' },
      { wrong: 'I don’t know where {is he}.', right: 'I don’t know where {he is}.' },
    ],
  },
  word_choice: {
    text: 'Bazı kelimeler hep birlikte kullanılır. Türkçeden kelime kelime çevirmek yerine kalıbı bütün hâliyle öğren.',
    examples: [
      { wrong: 'I {made} my homework.', right: 'I {did} my homework.' },
      { wrong: 'She {said me} the answer.', right: 'She {told me} the answer.' },
    ],
  },
  plural: {
    text: 'Birden çok şeyden söz ediyorsan isme çoğunlukla “-s” gelir. Bazı isimler ise sayılmaz ve “-s” almaz: advice, information, homework.',
    examples: [
      { wrong: 'I have three {cat}.', right: 'I have three {cats}.' },
      { wrong: 'She gave me good {advices}.', right: 'She gave me good {advice}.' },
    ],
  },
};

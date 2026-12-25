import { plain } from './lists';
import { highlight, type Mistake } from './models';

export type Piece = { text: string; wrong: boolean };

const bare = (s: string) => s.replace(/^[.,!?;:\s]+|[.,!?;:\s]+$/g, '');
const letter = /[\p{L}\p{N}']/u;

/** Kelimeleri bütün hâlde arar: "go" araması "good" içinde bulunmaz. */
function find(text: string, words: string): number {
  for (let at = text.indexOf(words); at >= 0; at = text.indexOf(words, at + 1)) {
    if (!letter.test(text[at - 1] ?? '') && !letter.test(text[at + words.length] ?? '')) return at;
  }
  return -1;
}

/**
 * Hatalı kısmın metindeki yeri. Değerlendirme cümleyi kısaltmış olabilir; bu yüzden cümlenin
 * tamamı yoksa hatalı kısım, yanındaki kelimelerin bulunabilen en uzun hâliyle aranır.
 */
function locate(low: string, { original, correction }: Mistake): [number, number] | null {
  const [b, w, a] = highlight(original, correction).map((s) => s.toLowerCase());
  const wrong = bare(w || plain(original).toLowerCase());
  if (!wrong) return null;
  const before = w ? b.split(' ').filter(Boolean) : [];
  const after = w ? a.split(' ').filter(Boolean) : [];
  const most = before.length + after.length;
  // Tek kelime, yanında tanıdık kelime olmadan işaretlenmez: başka bir cümledeki aynı kelime olabilir.
  const least = most && !wrong.includes(' ') ? 1 : 0;
  for (let n = most; n >= least; n--) {
    for (let i = Math.min(n, before.length); i >= 0 && n - i <= after.length; i--) {
      const lead = before.slice(before.length - i).map((x) => `${x} `).join('');
      const tail = after.slice(0, n - i).map((x) => ` ${x}`).join('');
      const at = find(low, lead + wrong + tail.replace(/[.,!?;:\s]+$/, ''));
      if (at >= 0) return [at + lead.length, at + lead.length + wrong.length];
    }
  }
  return null;
}

/** Konuşma metnini hatalı yerlerinden böler. Metinde bulunamayan hata işaretlenmez. */
export function markText(text: string, errors: Mistake[]): Piece[] {
  const low = text.toLowerCase();
  const spots: [from: number, to: number][] = [];
  for (const e of errors) {
    const spot = locate(low, e);
    if (spot && !spots.some(([a, b]) => spot[0] < b && spot[1] > a)) spots.push(spot);
  }
  const pieces: Piece[] = [];
  let done = 0;
  for (const [from, to] of spots.sort((a, b) => a[0] - b[0])) {
    if (from > done) pieces.push({ text: text.slice(done, from), wrong: false });
    pieces.push({ text: text.slice(from, to), wrong: true });
    done = to;
  }
  if (done < text.length) pieces.push({ text: text.slice(done), wrong: false });
  return pieces;
}

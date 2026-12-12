import tokens from '../../public/assets/vendor/brand-tokens.json';

// Original vector plates for entries published without photography. Each
// drawing refers to the mechanism or subject described in its source essay.
const palette = tokens.color.hex.light;
const { primary: ink, secondary: ochre, accent: red } = palette.base;
const paper = palette.secondary['100'];
const blue = palette.primary['200'];
const cream = palette.background['50'];

const plates: Record<string, { alt: string; background: string; drawing: string }> = {
  'nanolink': {
    alt: 'A long path folded into two interlocking chain links.',
    background: cream,
    drawing: `<g transform="rotate(-27 500 315)" stroke-width="48"><rect x="205" y="238" width="365" height="156" rx="78" stroke="${ink}"/><rect x="426" y="238" width="365" height="156" rx="78" stroke="${ochre}"/><path d="M370 238h104" stroke="${ink}"/></g>`,
  },
  'ui-components': {
    alt: 'Three overlapping specimens of a square, a rounded rectangle, and a circular control.',
    background: blue,
    drawing: `<rect x="162" y="156" width="308" height="308" fill="${ink}"/><rect x="350" y="185" width="310" height="253" rx="50" fill="${cream}" stroke="${ink}" stroke-width="6"/><circle cx="700" cy="311" r="101" fill="${ochre}" stroke="${ink}" stroke-width="6"/><circle cx="700" cy="311" r="49" stroke="${cream}" stroke-width="6"/>`,
  },
  'building-gardenx-for-a-school-farm': {
    alt: 'Botanical study of a pair of leaves growing from a ruled ledger.',
    background: paper,
    drawing: `<g stroke="${ink}" stroke-width="5"><path d="M210 479h580m-555 35h531m-510 33h490"/><path d="M498 481V260" stroke-width="11"/><path d="M498 343Q326 350 315 171Q466 168 498 343Z" fill="${ochre}"/><path d="M499 270Q510 113 684 104Q672 266 499 270Z" fill="${ink}"/><path d="m335 195 160 147M520 250l137-121" stroke="${cream}"/></g>`,
  },
  'reporting-an-authorization-bug-in-the-cbse-pvr-portal': {
    alt: 'An identity document crossed by bands of redaction.',
    background: cream,
    drawing: `<g transform="rotate(-8 500 312)"><rect x="246" y="124" width="504" height="375" rx="8" fill="${paper}" stroke="${ink}" stroke-width="6"/><circle cx="360" cy="269" r="40" fill="${ink}"/><path d="M288 384q0-80 72-80t72 80" fill="${ink}"/><path d="M484 239h192m-192 51h149m-149 51h174M304 431h375" stroke="${ink}" stroke-width="10"/><path d="M268 258h190m13 47h235" stroke="${red}" stroke-width="30"/></g>`,
  },
  'building-clarityai': {
    alt: 'Lines of source text traced from an original document to a shorter annotated version.',
    background: blue,
    drawing: `<g stroke="${ink}" stroke-width="5"><path d="M187 124h274v363H187z" fill="${cream}"/><path d="M539 166h274v342H539z" fill="${cream}"/><path d="M226 181h180m-180 38h211m-211 36h143m-143 43h187m-187 38h156m-156 37h194m-194 37h88"/><path d="M575 244h183m-183 43h143m-143 43h163m-163 43h104"/></g><path d="M225 295h186l161-49h188" stroke="${ochre}" stroke-width="12" stroke-linejoin="round"/>`,
  },
  'transferring-files-to-an-iphone-with-vlc': {
    alt: 'A file moves across a local connection from a computer to a phone.',
    background: paper,
    drawing: `<g stroke="${ink}" stroke-width="8"><rect x="129" y="177" width="321" height="215" rx="12" fill="${cream}"/><path d="M245 394v39h88v-39m-137 44h188"/><rect x="672" y="143" width="154" height="309" rx="24" fill="${cream}"/><path d="M720 411h59"/></g><path d="M376 282h327" stroke="${ochre}" stroke-width="8" stroke-dasharray="12 15"/><path d="M486 221h65l27 27v88h-92z" fill="${ink}"/><path d="M549 222v28h28" stroke="${cream}" stroke-width="4"/>`,
  },
  'recovering-my-iphone-after-a-beta-update': {
    alt: 'An iPhone framed by the curved arrow of a restore operation.',
    background: blue,
    drawing: `<g transform="rotate(8 500 315)"><rect x="395" y="106" width="207" height="405" rx="35" fill="${cream}" stroke="${ink}" stroke-width="9"/><path d="M466 137h69m-73 336h80" stroke="${ink}" stroke-width="8" stroke-linecap="round"/></g><path d="M678 228C756 408 565 480 401 426C288 389 278 316 333 251" stroke="${red}" stroke-width="20"/><path d="m281 255 66-30-2 72" fill="${red}"/>`,
  },
  'a-daily-coding-routine-with-neetcode': {
    alt: 'An ordered sequence of problem cells, with one cell marked complete.',
    background: cream,
    drawing: `<g transform="translate(184 117) rotate(-6 316 195)">${Array.from({length: 15}, (_, i) => {
      const x = i % 5 * 129, y = Math.floor(i / 5) * 129;
      return `<rect x="${x}" y="${y}" width="103" height="103" fill="${i===7?ink:i%3===0?blue:paper}" stroke="${ink}" stroke-width="3"/>`;
    }).join('')}<path d="m281 181 22 23 40-51" stroke="${cream}" stroke-width="8"/></g>`,
  },
};

export function editorialCover(slug: string) {
  const key = slug.replace(/^\d{4}-\d{2}-\d{2}-/, '');
  const plate = plates[key] ?? {
    alt: 'An open journal with ruled pages.',
    background: cream,
    drawing: `<path d="M196 163q160-55 304 18q145-73 304-18v306q-160-40-304 16q-145-56-304-16z" fill="${paper}" stroke="${ink}" stroke-width="7"/><path d="M500 181v304m-250-242q98-22 192 12m104 0q105-38 202-12" stroke="${ink}" stroke-width="6"/>`,
  };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="900" viewBox="0 0 1000 625"><rect width="1000" height="625" fill="${plate.background}"/><g fill="none">${plate.drawing}</g></svg>`;
  return {buffer: Buffer.from(svg), alt: plate.alt};
}

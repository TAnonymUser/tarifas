// What people keep shop with in London, in the words of TRADES in src/world/signs.js. No name of a real firm. Round Moscow Road the Greeks have been since the 1870s, and their shops say so.
import { GREEKS } from './quarters.js';

const NAMES = ['PERKINS', 'BOTTOMLEY', 'HIGGINBOTHAM', 'WAINWRIGHT', 'PETTIGREW', 'CRUMPTON', 'THISTLETHWAITE', 'MARMADUKE', 'OGLETHORPE', 'SNODGRASS', 'BICKERSTAFF', 'WIGGLESWORTH'], AFTER = ['', '', ' & SONS', ' & DAUGHTERS', ' LTD', ' BROS'];
const OURS = ['PERDIKOULIS', 'KALAMIDAS', 'STAMBOLIDIS', 'TSIROYANNIS', 'KOUKOULAS', 'XYDAKIS']; // the same families as at home, on boards that their neighbours can read
/** Who keeps the shop. part: of town. */
export const firm = (r, part) => { const all = part === GREEKS && r(18) < 0.6 ? OURS : NAMES; return `${'ABCEGHJMPT'[Math.floor(r(3) * 10)]}. ${all[Math.floor(r(2) * all.length)]}${AFTER[Math.floor(r(5) * AFTER.length)]}`; };
export const girls = ['Doris', 'Maureen', 'Beryl', 'Sheila', 'Pauline', 'Tracey', 'Soula', 'Voula'];

export const TRADES = [
  ['CHEMIST|PHARMACY|DISPENSING CHEMIST', 'prescriptions · plasters · advice', 'green leaf white', 'wb', 5, 'cross', 'plain soft tight'],
  ['BAKERY|BAKERS|PIES & PASTIES', 'still warm, if you hurry', 'brown cream yellow', 'wt', 5, 'loaf', 'brush slab didot'],
  ['CAFE|COFFEE|TEA ROOM|SANDWICHES', 'milk in first, or not at all', 'black brown teal cream', 'wtb', 9, 'cup', 'round thin slab brush'],
  ['THE CROWN|THE WHITE HART|THE KING’S HEAD|THE RED LION|THE PLOUGH|THE SWAN', 'fine ales since 1794', 'black green wine blue', 't', 16, 'word', 'didot slab'],
  ['FISH & CHIPS|FISH BAR', 'salt? vinegar? love?', 'blue rosso yellow', 'wt', 6, 'word', 'tight soft fat'],
  ['NEWSAGENT|OFF LICENCE|FOOD & WINE|CORNER SHOP', 'papers · milk · umbrellas', 'red green blue yellow', 'w', 9, 'word', 'tight plain comic'],
  ['GREENGROCER|FRUIT & VEG', 'please do not squeeze', 'green leaf yellow', 'ws', 4, '', 'comic soft tight'],
  ['BUTCHER|FAMILY BUTCHER', 'sausages of every opinion', 'red rosso wine', 'w', 3, 'word', 'slab tight fat'],
  ['OPTICIAN|SPECTACLES', '', 'black sky white', 'wb', 4, 'specs', 'thin round tech'],
  ['HAIRDRESSER|HAIR SALON', '*', 'black rose gold white', 'wtb', 5, 'word', 'thin round lady'],
  ['BARBER|GENTLEMEN’S BARBER', 'no talking on request', 'white rosso blue', 'wt', 4, 'pole', 'slab tight'],
  ['DRY CLEANERS|LAUNDERETTE', 'shirts · suits · secrets', 'azure sky teal', 'w', 5, '', 'soft comic round'],
  ['BOOKSHOP|RARE BOOKS|SECOND-HAND BOOKS', 'browsing is a sport', 'wine cream green', 'wt', 5, '', 'didot lady slab'],
  ['SHOES|LADIES’ WEAR|KNITWEAR|RAINCOATS', '', 'white black gold rose grey', 'wb', 9, '', 'lady thin didot tight'],
  ['TAILOR|SHIRTMAKER|HATTERS|BESPOKE SUITS', 'by appointment, or by luck', 'black green gold wine', 'wt', 7, '', 'didot lady'],
  ['UMBRELLAS|UMBRELLAS & STICKS', 'you will be back', 'black wine green', 'wt', 5, 'word', 'didot slab'],
  ['JEWELLER|WATCHES|CLOCKMAKER', '', 'gold wine black', 'wt', 4, '', 'lady didot thin'],
  ['TEA MERCHANT|TEA & BISCUITS', 'one more cup', 'green cream gold black', 'wt', 5, 'word', 'didot lady'],
  ['FLORIST|FLOWERS', 'for Mum · for sorry', 'leaf green mint', 'wt', 3, 'word', 'brush comic lady'],
  ['PHONE REPAIRS|SOUVENIRS|LUGGAGE', '', 'sky orange black red', 'w', 5, 'word', 'tech round'],
  ['KEYS CUT|HEEL BAR|HARDWARE|IRONMONGER', '', 'yellow red blue green', 'wt', 4, 'key', 'tight comic slab'],
  ['ESTATE AGENTS|LETTINGS|TO LET', 'compact, with character', 'blue teal white wine', 'wb', 8, '', 'plain thin tech'],
  ['SOLICITORS|ACCOUNTANTS|PRIVATE OFFICE', '', 'gold white grey', 'b', 5, '', 'didot thin'],
  ['ART GALLERY|ANTIQUES|MAPS & PRINTS', '', 'white black grey cream', 'wb', 5, '', 'thin slab didot'],
];
export const LOCAL = {
  [GREEKS]: [
    ['ΤΑΒΕΡΝΑ|GREEK TAVERNA|ΨΗΣΤΑΡΙΑ', 'since 1966, same tablecloths', 'azure cream blue', 'wt', 12, 'word', 'brush didot slab'],
    ['ΠΑΝΤΟΠΩΛΕΙΟ|GREEK DELICATESSEN|FETA & OLIVES', 'φέτα · ελιές · κουτσομπολιό', 'azure leaf cream', 'wt', 10, 'word', 'slab soft tight'],
    ['ΖΑΧΑΡΟΠΛΑΣΤΕΙΟ|GREEK PATISSERIE', 'baklava, not "a slice of"', 'rose cream mint', 'wtb', 7, 'word', 'brush lady round'],
    ['ΚΑΦΕΝΕΙΟ|GREEK COFFEE', 'tea also, if you must', 'cream brown azure', 't', 7, 'cup', 'didot brush'],
    ['ΤΑΞΙΔΙΑ|TICKETS TO GREECE', 'one way costs more, inside', 'blue yellow sky', 'wb', 4, 'word', 'tight plain'],
    ['BARBER|ΚΟΥΡΕΙΟ', 'εδώ μιλάμε', 'white rosso blue', 'wt', 4, 'pole', 'slab tight'],
  ],
};

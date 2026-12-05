// Ten Tower lists. Each list is ten answers in rank order, top first: [shown, ...other accepted spellings].
// Only lists that don't change from year to year, or that are pinned to a dated source in the title.
// Checked 5 Dec 2026 against a second source: states by area (US Census Bureau totals, via Britannica and WorldAtlas),
// the ten largest cities and most populous states in the 2020 census (Census Bureau), the largest moons by mean
// diameter (NASA figures, via UNLV and nineplanets.org). The rest are fixed facts (order of the elements, the
// presidents, statehood, the Greek alphabet, prime and square numbers, the zodiac).
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const word = n => (n < 20 ? NUM[n] : n === 100 ? 'one hundred' : TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + NUM[n % 10] : ''));
const nums = list => list.map(n => [String(n), word(n), word(n).replace(' ', '-'), word(n).replace(' ', '')]);

export const LISTS = [
  { id: 'elements', title: 'The first ten elements of the periodic table', hint: 'By atomic number', items: [['Hydrogen', 'h'], ['Helium', 'he'], ['Lithium', 'li'], ['Beryllium', 'be', 'berylium'], ['Boron', 'b'], ['Carbon', 'c'], ['Nitrogen', 'n'], ['Oxygen', 'o'], ['Fluorine', 'f', 'flourine'], ['Neon', 'ne']] },
  { id: 'presidents', title: 'The first ten U.S. presidents', hint: 'In order', items: [['George Washington', 'washington'], ['John Adams', 'adams'], ['Thomas Jefferson', 'jefferson'], ['James Madison', 'madison'], ['James Monroe', 'monroe'], ['John Quincy Adams', 'quincy adams', 'jqa', 'adams'], ['Andrew Jackson', 'jackson'], ['Martin Van Buren', 'van buren', 'vanburen'], ['William Henry Harrison', 'harrison', 'william harrison'], ['John Tyler', 'tyler']] },
  { id: 'statehood', title: 'The first ten states to join the U.S.', hint: 'By date of statehood', items: [['Delaware'], ['Pennsylvania'], ['New Jersey'], ['Georgia'], ['Connecticut'], ['Massachusetts'], ['Maryland'], ['South Carolina'], ['New Hampshire'], ['Virginia']] },
  { id: 'greek', title: 'The first ten letters of the Greek alphabet', hint: 'In order', items: [['Alpha'], ['Beta'], ['Gamma'], ['Delta'], ['Epsilon'], ['Zeta'], ['Eta'], ['Theta'], ['Iota'], ['Kappa']] },
  { id: 'primes', title: 'The ten smallest prime numbers', hint: 'Smallest first', items: nums([2, 3, 5, 7, 11, 13, 17, 19, 23, 29]) },
  { id: 'squares', title: 'The square numbers from 1 to 100', hint: 'Smallest first', items: nums([1, 4, 9, 16, 25, 36, 49, 64, 81, 100]) },
  { id: 'zodiac', title: 'Star signs, starting from Aries', hint: 'In calendar order', items: [['Aries'], ['Taurus'], ['Gemini'], ['Cancer'], ['Leo'], ['Virgo'], ['Libra'], ['Scorpio'], ['Sagittarius'], ['Capricorn']] },
  { id: 'moons', title: 'The ten biggest moons in the solar system', hint: 'Biggest first', items: [['Ganymede'], ['Titan'], ['Callisto'], ['Io'], ['The Moon', 'moon', 'earths moon', 'luna'], ['Europa'], ['Triton'], ['Titania'], ['Rhea'], ['Oberon']] },
  { id: 'statearea', title: 'The ten biggest U.S. states by area', hint: 'Biggest first', items: [['Alaska'], ['Texas'], ['California'], ['Montana'], ['New Mexico'], ['Arizona'], ['Nevada'], ['Colorado'], ['Oregon'], ['Wyoming']] },
  { id: 'statepop', title: 'The ten most populous U.S. states (2020 census)', hint: 'Most people first', items: [['California'], ['Texas'], ['Florida'], ['New York'], ['Pennsylvania'], ['Illinois'], ['Ohio'], ['Georgia'], ['North Carolina'], ['Michigan']] },
  // 5 Dec, second batch (fixed facts only).
  { id: 'provinces', title: 'The ten provinces of Canada', hint: 'In alphabetical order', items: [['Alberta'], ['British Columbia', 'bc'], ['Manitoba'], ['New Brunswick'], ['Newfoundland and Labrador', 'newfoundland', 'labrador'], ['Nova Scotia'], ['Ontario'], ['Prince Edward Island', 'pei'], ['Quebec'], ['Saskatchewan']] },
  { id: 'abcstates', title: 'The first ten U.S. states in alphabetical order', hint: 'A to Z', items: [['Alabama'], ['Alaska'], ['Arizona'], ['Arkansas'], ['California'], ['Colorado'], ['Connecticut'], ['Delaware'], ['Florida'], ['Georgia']] },
  { id: 'phonetic', title: 'The first ten words of the radio spelling alphabet (Alfa, Bravo…)', hint: 'A to J', items: [['Alfa', 'alpha'], ['Bravo'], ['Charlie'], ['Delta'], ['Echo'], ['Foxtrot'], ['Golf'], ['Hotel'], ['India'], ['Juliett', 'juliet']] },
  { id: 'roman', title: 'Roman numerals from one to ten', hint: 'Smallest first', items: [['I', 'one'], ['II', 'two'], ['III', 'three'], ['IV', 'four'], ['V', 'five'], ['VI', 'six'], ['VII', 'seven'], ['VIII', 'eight'], ['IX', 'nine'], ['X', 'ten']] },
  { id: 'sevens', title: 'The first ten multiples of 7', hint: 'Smallest first', items: nums([7, 14, 21, 28, 35, 42, 49, 56, 63, 70]) },
  { id: 'cubes', title: 'The cube numbers from 1 to 1,000', hint: 'Smallest first', items: [...nums([1, 8, 27, 64, 125, 216, 343, 512, 729]), ['1000', 'one thousand', '1,000']] },
  { id: 'cities', title: 'The ten biggest U.S. cities (2020 census)', hint: 'Most people first', items: [['New York', 'new york city', 'nyc'], ['Los Angeles', 'la'], ['Chicago'], ['Houston'], ['Phoenix'], ['Philadelphia', 'philly'], ['San Antonio'], ['San Diego'], ['Dallas'], ['San Jose']] },
];

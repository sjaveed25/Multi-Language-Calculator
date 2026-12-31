/**
 * Tamil Number System Converter & Formatter
 * Supports:
 *  - Tamil script words (ஒன்று, இரண்டு, மூன்று... up to crores+)
 *  - Tanglish / Romanized transliteration (onru, irandu, moonru...)
 *  - Tamil Unicode numerals (௦, ௧, ௨, ௩, ௪, ௫, ௬, ௭, ௮, ௯)
 *  - Indian numbering system (ஆயிரம், லட்சம், கோடி)
 *  - Decimals (புள்ளி) and negative numbers (மறை)
 */

(function (global) {
  'use strict';

  const TAMIL_DIGITS = ['௦', '௧', '௨', '௩', '௪', '௫', '௬', '௭', '௮', '௯'];

  const DIGIT_INFO = [
    { digit: '0', tamilDigit: '௦', tamilWord: 'பூஜ்யம்', tanglish: 'Poojyam', shortTanglish: 'poojyam' },
    { digit: '1', tamilDigit: '௧', tamilWord: 'ஒன்று', tanglish: 'Onru', shortTanglish: 'onru' },
    { digit: '2', tamilDigit: '௨', tamilWord: 'இரண்டு', tanglish: 'Irandu', shortTanglish: 'irandu' },
    { digit: '3', tamilDigit: '௩', tamilWord: 'மூன்று', tanglish: 'Moonru', shortTanglish: 'moonru' },
    { digit: '4', tamilDigit: '௪', tamilWord: 'நான்கு', tanglish: 'Naanku', shortTanglish: 'naanku' },
    { digit: '5', tamilDigit: '௫', tamilWord: 'ஐந்து', tanglish: 'Ainthu', shortTanglish: 'ainthu' },
    { digit: '6', tamilDigit: '௬', tamilWord: 'ஆறு', tanglish: 'Aaru', shortTanglish: 'aaru' },
    { digit: '7', tamilDigit: '௭', tamilWord: 'ஏழு', tanglish: 'Ezhu', shortTanglish: 'ezhu' },
    { digit: '8', tamilDigit: '௮', tamilWord: 'எட்டு', tanglish: 'Ettu', shortTanglish: 'ettu' },
    { digit: '9', tamilDigit: '௯', tamilWord: 'ஒன்பது', tanglish: 'Onpathu', shortTanglish: 'onpathu' }
  ];

  // Standalone 0-19
  const ONES_TA = [
    'பூஜ்யம்', 'ஒன்று', 'இரண்டு', 'மூன்று', 'நான்கு',
    'ஐந்து', 'ஆறு', 'ஏழு', 'எட்டு', 'ஒன்பது',
    'பத்து', 'பதினொன்று', 'பன்னிரண்டு', 'பதின்மூன்று', 'பதினான்கு',
    'பதினைந்து', 'பதினாறு', 'பதினேழு', 'பதினெட்டு', 'பத்தொன்பது'
  ];

  const ONES_EN = [
    'poojyam', 'onru', 'irandu', 'moonru', 'naanku',
    'ainthu', 'aaru', 'ezhu', 'ettu', 'onpathu',
    'paththu', 'pathinonru', 'pannirandu', 'pathinmoonru', 'pathinaanku',
    'pathinainthu', 'pathinaaru', 'pathinezhu', 'pathinettu', 'paththonpathu'
  ];

  // Tens standalone
  const TENS_TA = [
    '', '', 'இருபது', 'முப்பது', 'நாற்பது', 'ஐம்பது',
    'அறுபது', 'எழுபது', 'எண்பது', 'தொண்ணூறு'
  ];

  const TENS_EN = [
    '', '', 'irupathu', 'muppathu', 'naarpathu', 'aimpathu',
    'arupathu', 'ezhupathu', 'enpathu', 'thonnooru'
  ];

  // Tens combining with vowel-initial ones (1,2,5,6,7,8,9)
  const TENS_VOWEL_TA = [
    '', '', 'இருபத்த', 'முப்பத்த', 'நாற்பத்த', 'ஐம்பத்த',
    'அறுபத்த', 'எழுபத்த', 'எண்பத்த', 'தொண்ணூற்ற'
  ];

  const TENS_VOWEL_EN = [
    '', '', 'irupathth', 'muppathth', 'naarpathth', 'aimpathth',
    'arupathth', 'ezhupathth', 'enpathth', 'thonnootr'
  ];

  // Tens combining with consonant-initial ones (3,4)
  const TENS_CONS_TA = [
    '', '', 'இருபத்து', 'முப்பத்து', 'நாற்பத்து', 'ஐம்பத்து',
    'அறுபத்து', 'எழுபத்து', 'எண்பத்து', 'தொண்ணூற்று'
  ];

  const TENS_CONS_EN = [
    '', '', 'irupaththu', 'muppaththu', 'naarpaththu', 'aimpaththu',
    'arupaththu', 'ezhupaththu', 'enpaththu', 'thonnootru'
  ];

  // Exact sandhi forms for tens + 1..9 in Tamil script
  const ONES_SUFFIX_TA = {
    1: 'ொன்று',
    2: 'ிரண்டு',
    5: 'ைந்து',
    6: 'ாறு',
    7: 'ேழு',
    8: 'ெட்டு',
    9: 'ொன்பது'
  };

  // Hundreds standalone and combining
  const HUNDREDS_TA = [
    '', 'நூறு', 'இருநூறு', 'முந்நூறு', 'நானூறு',
    'ஐந்நூறு', 'அறுநூறு', 'எழுநூறு', 'எண்ணூறு', 'தொள்ளாயிரம்'
  ];

  const HUNDREDS_COMB_TA = [
    '', 'நூற்று', 'இருநூற்று', 'முந்நூற்று', 'நானூற்று',
    'ஐந்நூற்று', 'அறுநூற்று', 'எழுநூற்று', 'எண்ணூற்று', 'தொள்ளாயிரத்து'
  ];

  const HUNDREDS_EN = [
    '', 'nooru', 'irunooru', 'munnooru', 'naanooru',
    'ainnooru', 'arunooru', 'ezhunooru', 'ennooru', 'thollayiram'
  ];

  const HUNDREDS_COMB_EN = [
    '', 'nootru', 'irunootru', 'munnootru', 'naanootru',
    'ainnootru', 'arunootru', 'ezhunootru', 'ennootru', 'thollayiraththu'
  ];

  // Natural single-word thousands (1..9)
  const THOUSANDS_EXACT_TA = {
    1: 'ஆயிரம்',
    2: 'இரண்டாயிரம்',
    3: 'மூவாயிரம்',
    4: 'நான்காயிரம்',
    5: 'ஐயாயிரம்',
    6: 'ஆறாயிரம்',
    7: 'ஏழாயிரம்',
    8: 'எட்டாயிரம்',
    9: 'ஒன்பதாயிரம்'
  };

  const THOUSANDS_COMB_TA = {
    1: 'ஆயிரத்து',
    2: 'இரண்டாயிரத்து',
    3: 'மூவாயிரத்து',
    4: 'நான்காயிரத்து',
    5: 'ஐயாயிரத்து',
    6: 'ஆறாயிரத்து',
    7: 'ஏழாயிரத்து',
    8: 'எட்டாயிரத்து',
    9: 'ஒன்பதாயிரத்து'
  };

  const THOUSANDS_EXACT_EN = {
    1: 'aayiram',
    2: 'irandaayiram',
    3: 'moovaayiram',
    4: 'naankaayiram',
    5: 'aiyaayiram',
    6: 'aaraayiram',
    7: 'ezhaayiram',
    8: 'ettaayiram',
    9: 'onpathaayiram'
  };

  const THOUSANDS_COMB_EN = {
    1: 'aayiraththu',
    2: 'irandaayiraththu',
    3: 'moovaayiraththu',
    4: 'naankaayiraththu',
    5: 'aiyaayiraththu',
    6: 'aaraayiraththu',
    7: 'ezhaayiraththu',
    8: 'ettaayiraththu',
    9: 'onpathaayiraththu'
  };

  function underHundredTa(n) {
    if (n < 20) return ONES_TA[n];
    const t = Math.floor(n / 10);
    const o = n % 10;
    if (o === 0) return TENS_TA[t];
    if (o === 3 || o === 4) {
      return `${TENS_CONS_TA[t]} ${ONES_TA[o]}`;
    }
    return `${TENS_VOWEL_TA[t]}${ONES_SUFFIX_TA[o]}`;
  }

  function underHundredEn(n) {
    if (n < 20) return ONES_EN[n];
    const t = Math.floor(n / 10);
    const o = n % 10;
    if (o === 0) return TENS_EN[t];
    if (o === 3 || o === 4) {
      return `${TENS_CONS_EN[t]} ${ONES_EN[o]}`;
    }
    return `${TENS_VOWEL_EN[t]}${ONES_EN[o]}`;
  }

  function underThousandTa(n) {
    if (n < 100) return underHundredTa(n);
    const h = Math.floor(n / 100);
    const rem = n % 100;
    if (rem === 0) return HUNDREDS_TA[h];
    return `${HUNDREDS_COMB_TA[h]} ${underHundredTa(rem)}`;
  }

  function underThousandEn(n) {
    if (n < 100) return underHundredEn(n);
    const h = Math.floor(n / 100);
    const rem = n % 100;
    if (rem === 0) return HUNDREDS_EN[h];
    return `${HUNDREDS_COMB_EN[h]} ${underHundredEn(rem)}`;
  }

  /**
   * Convert non-negative integer BigInt to Tamil script words (Indian system)
   */
  function integerToTamilWords(numBig) {
    if (numBig === 0n) return 'பூஜ்யம்';

    const parts = [];

    // Crores (10^7)
    const crores = numBig / 10000000n;
    let rem = numBig % 10000000n;
    if (crores > 0n) {
      const croreLabel = crores === 1n ? 'ஒரு' : integerToTamilWords(crores);
      parts.push(rem > 0n ? `${croreLabel} கோடியே` : `${croreLabel} கோடி`);
    }

    // Lakhs (10^5)
    const lakhs = rem / 100000n;
    rem = rem % 100000n;
    if (lakhs > 0n) {
      const lakhNum = Number(lakhs);
      const lakhLabel = lakhNum === 1 ? 'ஒரு' : underHundredTa(lakhNum);
      parts.push(rem > 0n ? `${lakhLabel} லட்சத்து` : `${lakhLabel} லட்சம்`);
    }

    // Thousands (10^3)
    const thousands = rem / 1000n;
    rem = rem % 1000n;
    if (thousands > 0n) {
      const thNum = Number(thousands);
      if (thNum <= 9) {
        parts.push(rem > 0n ? THOUSANDS_COMB_TA[thNum] : THOUSANDS_EXACT_TA[thNum]);
      } else {
        const thWords = underHundredTa(thNum);
        parts.push(rem > 0n ? `${thWords} ஆயிரத்து` : `${thWords} ஆயிரம்`);
      }
    }

    // Hundreds & below
    if (rem > 0n) {
      parts.push(underThousandTa(Number(rem)));
    }

    return parts.join(' ');
  }

  /**
   * Convert non-negative integer BigInt to Tanglish transliteration (Indian system)
   */
  function integerToTanglish(numBig) {
    if (numBig === 0n) return 'poojyam';

    const parts = [];

    const crores = numBig / 10000000n;
    let rem = numBig % 10000000n;
    if (crores > 0n) {
      const croreLabel = crores === 1n ? 'oru' : integerToTanglish(crores);
      parts.push(rem > 0n ? `${croreLabel} kodiye` : `${croreLabel} kodi`);
    }

    const lakhs = rem / 100000n;
    rem = rem % 100000n;
    if (lakhs > 0n) {
      const lakhNum = Number(lakhs);
      const lakhLabel = lakhNum === 1 ? 'oru' : underHundredEn(lakhNum);
      parts.push(rem > 0n ? `${lakhLabel} latchaththu` : `${lakhLabel} latcham`);
    }

    const thousands = rem / 1000n;
    rem = rem % 1000n;
    if (thousands > 0n) {
      const thNum = Number(thousands);
      if (thNum <= 9) {
        parts.push(rem > 0n ? THOUSANDS_COMB_EN[thNum] : THOUSANDS_EXACT_EN[thNum]);
      } else {
        const thWords = underHundredEn(thNum);
        parts.push(rem > 0n ? `${thWords} aayiraththu` : `${thWords} aayiram`);
      }
    }

    if (rem > 0n) {
      parts.push(underThousandEn(Number(rem)));
    }

    return parts.join(' ');
  }

  /**
   * Parse a clean numeric string (supporting negative, decimal, scientific notation)
   */
  function normalizeNumericString(value) {
    if (value === null || value === undefined || value === '') return '0';
    let str = String(value).replace(/,/g, '').trim();
    if (!str || str === '-' || str === '.') return '0';

    // Handle scientific notation
    if (/e/i.test(str)) {
      const n = Number(str);
      if (!Number.isFinite(n)) return String(n);
      str = n.toLocaleString('en-US', { useGrouping: false, maximumFractionDigits: 12 });
      // Fallback if locale doesn't handle
      if (/e/i.test(str)) return n.toFixed(10).replace(/\.?0+$/, '');
    }
    return str;
  }

  /**
   * Format integer digits in Indian grouping (e.g., 12,34,567)
   */
  function formatIndianGrouping(numStr) {
    if (!numStr) return '0';
    const isNeg = numStr.startsWith('-');
    const unsigned = isNeg ? numStr.slice(1) : numStr;
    const [intPartRaw, fracPart] = unsigned.split('.');
    const intPart = intPartRaw || '0';

    let grouped = intPart;
    if (intPart.length > 3) {
      const lastThree = intPart.slice(-3);
      const rest = intPart.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
      grouped = `${rest},${lastThree}`;
    }

    const result = fracPart !== undefined ? `${grouped}.${fracPart}` : grouped;
    return isNeg ? `-${result}` : result;
  }

  /**
   * Convert Arabic digits in a string to Tamil Unicode digits
   */
  function toTamilDigits(str) {
    return String(str).replace(/[0-9]/g, (d) => TAMIL_DIGITS[Number(d)]);
  }

  /**
   * Convert numeric string to full Tamil words & Tanglish
   */
  function numberToTamilInfo(value) {
    const raw = normalizeNumericString(value);

    if (raw === 'NaN') {
      return {
        tamilWords: 'பிழை',
        tanglish: 'pizhai',
        tamilDigits: 'பிழை',
        arabicFormatted: 'Error'
      };
    }
    if (raw === 'Infinity' || raw === '-Infinity') {
      const neg = raw.startsWith('-');
      return {
        tamilWords: neg ? 'மறை முடிவிலி' : 'முடிவிலி',
        tanglish: neg ? 'marai mudivili' : 'mudivili',
        tamilDigits: neg ? '-∞' : '∞',
        arabicFormatted: neg ? '-∞' : '∞'
      };
    }

    const isNeg = raw.startsWith('-');
    const unsigned = isNeg ? raw.slice(1) : raw;
    const hasTrailingDot = unsigned.endsWith('.');
    const [intPartRaw, fracPart] = unsigned.split('.');
    const intPartClean = (intPartRaw || '0').replace(/^0+(?=\d)/, '') || '0';

    // Guard absurdly large numbers (> 15 digits) with digit-by-digit reading
    let intWordsTa;
    let intWordsEn;
    if (intPartClean.length > 14) {
      intWordsTa = intPartClean.split('').map((d) => ONES_TA[Number(d)]).join(' ');
      intWordsEn = intPartClean.split('').map((d) => ONES_EN[Number(d)]).join(' ');
    } else {
      const bigIntVal = BigInt(intPartClean);
      intWordsTa = integerToTamilWords(bigIntVal);
      intWordsEn = integerToTanglish(bigIntVal);
    }

    let wordsTa = intWordsTa;
    let wordsEn = intWordsEn;

    if (hasTrailingDot) {
      wordsTa += ' புள்ளி';
      wordsEn += ' pulli';
    } else if (fracPart !== undefined && fracPart.length > 0) {
      const fracTa = fracPart.split('').map((d) => ONES_TA[Number(d)]).join(' ');
      const fracEn = fracPart.split('').map((d) => ONES_EN[Number(d)]).join(' ');
      wordsTa += ` புள்ளி ${fracTa}`;
      wordsEn += ` pulli ${fracEn}`;
    }

    const isNonZero = intPartClean !== '0' || Boolean(fracPart && /[1-9]/.test(fracPart));
    if (isNeg && isNonZero) {
      wordsTa = `மறை ${wordsTa}`;
      wordsEn = `marai ${wordsEn}`;
    }

    const displayRaw = isNeg && !isNonZero ? unsigned : raw;
    const arabicFormatted = formatIndianGrouping(displayRaw);
    const tamilDigits = toTamilDigits(arabicFormatted);

    return {
      tamilWords: wordsTa,
      tanglish: wordsEn,
      tamilDigits,
      arabicFormatted
    };
  }

  /**
   * Format an expression token array into readable Tamil / Tanglish / Tamil Digits / Arabic
   */
  const OP_WORDS_TA = {
    '+': 'கூட்டல்',
    '-': 'கழித்தல்',
    '*': 'பெருக்கல்',
    '/': 'வகுத்தல்'
  };

  const OP_WORDS_EN = {
    '+': 'koottal',
    '-': 'kazhithal',
    '*': 'perukkal',
    '/': 'vaguththal'
  };

  const OP_SYMBOLS = {
    '+': '+',
    '-': '−',
    '*': '×',
    '/': '÷'
  };

  function formatExpression(tokens, mode) {
    if (!tokens || tokens.length === 0) return '';
    return tokens.map((tok) => {
      if (tok === '^') return '^';
      if (tok in OP_SYMBOLS) {
        if (mode === 'tamil') return OP_WORDS_TA[tok];
        if (mode === 'tanglish') return OP_WORDS_EN[tok];
        return OP_SYMBOLS[tok];
      }
      const info = numberToTamilInfo(tok);
      if (mode === 'tamil') return info.tamilWords;
      if (mode === 'tanglish') return info.tanglish;
      if (mode === 'numerals') return info.tamilDigits;
      return info.arabicFormatted;
    }).join(' ');
  }

  const TamilNumbers = {
    DIGIT_INFO,
    TAMIL_DIGITS,
    OP_WORDS_TA,
    OP_WORDS_EN,
    OP_SYMBOLS,
    toTamilDigits,
    formatIndianGrouping,
    numberToTamilInfo,
    formatExpression
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = TamilNumbers;
  } else {
    global.TamilNumbers = TamilNumbers;
  }
})(typeof window !== 'undefined' ? window : this);

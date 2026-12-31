'use strict';

const supportedVoices = new Set([
  'am', 'ar', 'az', 'bn', 'cs', 'da', 'de', 'el', 'es', 'es-419', 'eu',
  'fa', 'fi', 'gu', 'he', 'hi', 'hr', 'hu', 'id', 'it', 'ja', 'ka', 'kk',
  'kn', 'ko', 'lt', 'lv', 'mr', 'ms', 'nb', 'nl', 'pa', 'pl', 'pt',
  'pt-br', 'ro', 'ru', 'sr', 'sv', 'sw', 'ta', 'te', 'th', 'tr', 'uk',
  'ur', 'vi', 'cmn', 'fr-fr', 'en-us', 'en-gb'
]);

function resolveVoice(locale) {
  if (typeof locale !== 'string') return null;
  const [language] = locale.toLowerCase().split('-');
  const normalizedLocale = locale.toLowerCase();
  const regionalVoices = {
    en: normalizedLocale.includes('-gb') ? 'en-gb' : 'en-us',
    es: normalizedLocale === 'es-mx' ? 'es-419' : 'es',
    fr: 'fr-fr',
    pt: normalizedLocale === 'pt-br' ? 'pt-br' : 'pt',
    zh: 'cmn'
  };
  const resolvedVoice = regionalVoices[language] || language;
  const voice = supportedVoices.has(resolvedVoice) ? resolvedVoice : 'en-us';
  return `${voice}+f2`;
}

let cachedEngineFactoryPromise = null;
let cachedWasmBinaryPromise = null;

function loadESpeakAssets() {
  if (!cachedEngineFactoryPromise) {
    cachedEngineFactoryPromise = import('./vendor/espeak-ng/espeak-ng.js')
      .then((module) => module.default);
  }
  if (!cachedWasmBinaryPromise) {
    cachedWasmBinaryPromise = fetch('./vendor/espeak-ng/espeak-ng.wasm')
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Could not load the offline speech engine (${response.status})`);
        }
        return response.arrayBuffer();
      })
      .catch((error) => {
        cachedWasmBinaryPromise = null;
        throw error;
      });
  }
  return Promise.all([cachedEngineFactoryPromise, cachedWasmBinaryPromise]);
}

self.addEventListener('message', async ({ data }) => {
  const voice = resolveVoice(data.locale);
  if (data.type === 'check') {
    self.postMessage({ type: 'checked', id: data.id, voice });
    return;
  }
  if (data.type !== 'synthesize' || !voice || typeof data.text !== 'string') {
    self.postMessage({ type: 'error', id: data.id, code: 'unsupported' });
    return;
  }

  try {
    const [ESpeakNg, wasmBinary] = await loadESpeakAssets();
    const engine = await ESpeakNg({
      wasmBinary: wasmBinary.slice(0),
      arguments: ['-w', 'speech.wav', '-v', voice, data.text]
    });
    const wav = engine.FS.readFile('speech.wav');
    const audio = wav.buffer.slice(wav.byteOffset, wav.byteOffset + wav.byteLength);
    self.postMessage({ type: 'audio', id: data.id, audio }, [audio]);
  } catch (error) {
    self.postMessage({
      type: 'error',
      id: data.id,
      code: 'synthesis-failed',
      message: error instanceof Error ? error.message : String(error)
    });
  }
});

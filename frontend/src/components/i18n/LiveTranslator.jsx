import { useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { translateText } from '../../lib/liveTranslate.js';

const ATTRIBUTES = ['placeholder', 'title', 'aria-label'];
const SKIP_SELECTOR = '[data-no-translate], .notranslate, [contenteditable="true"]';
const SKIP_TAGS = 'script, style, code, pre, textarea, input, svg, canvas';
const textRecords = new WeakMap();
const attributeRecords = new WeakMap();

function shouldSkip(element) {
  if (!element) return true;
  if (element.closest(SKIP_SELECTOR)) return true;
  return Boolean(element.closest(SKIP_TAGS));
}

function translateTextNode(node, locale) {
  if (!node.nodeValue || !node.nodeValue.trim()) return;
  if (shouldSkip(node.parentElement)) return;

  const current = node.nodeValue;
  const record = textRecords.get(node);
  let source = current;
  if (record) {
    source = current === record.translated ? record.source : current;
  }

  const translated = translateText(locale, source);
  textRecords.set(node, { source, translated });
  if (current !== translated) node.nodeValue = translated;
}

function translateAttribute(element, name, locale) {
  if (!ATTRIBUTES.includes(name) || shouldSkip(element)) return;
  const current = element.getAttribute(name);
  if (!current || !current.trim()) return;

  let records = attributeRecords.get(element);
  if (!records) {
    records = new Map();
    attributeRecords.set(element, records);
  }

  const record = records.get(name);
  let source = current;
  if (record) {
    source = current === record.translated ? record.source : current;
  }

  const translated = translateText(locale, source);
  records.set(name, { source, translated });
  if (current !== translated) element.setAttribute(name, translated);
}

function translateSubtree(root, locale) {
  if (root.nodeType === Node.TEXT_NODE) {
    translateTextNode(root, locale);
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_FRAGMENT_NODE) {
    return;
  }

  if (root.nodeType === Node.ELEMENT_NODE) {
    for (const name of ATTRIBUTES) translateAttribute(root, name, locale);
  }

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  while (node) {
    translateTextNode(node, locale);
    node = walker.nextNode();
  }

  if (root.querySelectorAll) {
    const elements = root.querySelectorAll('*');
    for (const element of elements) {
      for (const name of ATTRIBUTES) translateAttribute(element, name, locale);
    }
  }
}

export default function LiveTranslator() {
  const { locale } = useLanguage();

  useEffect(() => {
    if (!document.body) return undefined;

    translateSubtree(document.body, locale);

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === 'characterData') {
          translateTextNode(mutation.target, locale);
        } else if (mutation.type === 'attributes') {
          translateAttribute(mutation.target, mutation.attributeName, locale);
        } else {
          for (const added of mutation.addedNodes) translateSubtree(added, locale);
        }
      }
    });

    observer.observe(document.body, {
      childList: true,
      characterData: true,
      subtree: true,
      attributes: true,
      attributeFilter: ATTRIBUTES,
    });

    return () => observer.disconnect();
  }, [locale]);

  return null;
}

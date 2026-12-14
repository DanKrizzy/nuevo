export const ASSISTANT_EVENT = 'urugo:assistant';

export const openAssistant = (prompt = '') => {
  window.dispatchEvent(
    new CustomEvent(ASSISTANT_EVENT, {
      detail: { prompt: String(prompt || '') },
    })
  );
};

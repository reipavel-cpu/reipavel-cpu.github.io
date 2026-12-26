/* Direct contacts. Only an explicit copy action writes to the clipboard. */
(() => {
  'use strict';
  const en = document.documentElement.lang === 'en';
  const timers = new WeakMap();

  function showMessage(button, message) {
    const status = button.querySelector('[role=status]');
    status.textContent = message;
    clearTimeout(timers.get(button));
    timers.set(button, setTimeout(() => { status.textContent = ''; }, 3000));
  }
  document.addEventListener('click', async event => {
    const button = event.target.closest('button[data-copy-email]');
    if (!button) return;
    const label = button.querySelector('[data-address]');
    try {
      await navigator.clipboard.writeText(label.textContent.trim());
      showMessage(button, en ? 'Address copied' : 'Адрес скопирован');
      document.dispatchEvent(new Event('par:email-copied'));
    } catch {
      const selection = window.getSelection();
      if (selection) {
        const range = document.createRange();
        range.selectNodeContents(label);
        selection.removeAllRanges();
        selection.addRange(range);
      }
      showMessage(button, en ? 'Copy the address manually' : 'Скопируйте адрес вручную');
    }
  });

  // Preserve inbound links from earlier releases and bookmarks.
  function openContacts() {
    const contacts = document.getElementById('contact');
    if (!contacts) return;
    history.replaceState(null, '', '#contact');
    contacts.scrollIntoView({block:'center', behavior:'instant'});
  }
  function followOldLink() {
    if (location.hash === '#request') openContacts();
  }
  window.addEventListener('hashchange', followOldLink);
  followOldLink();
})();

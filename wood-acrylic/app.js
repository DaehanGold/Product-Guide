const tabList = document.querySelector('[role="tablist"]');
const tabs = [...tabList.querySelectorAll('[role="tab"]')];
const topics = tabs.map(tab => tab.dataset.topic);
const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));

function activateTopic(topic, { focusTab = false, focusPanel = false, updateUrl = false } = {}) {
  const index = Math.max(0, topics.indexOf(topic));
  tabs.forEach((tab, i) => {
    const active = i === index;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    panels[i].hidden = !active;
  });
  if (updateUrl && location.hash !== '#' + topics[index]) history.pushState(null, '', '#' + topics[index]);
  if (focusTab) tabs[index].focus({ preventScroll: true });
  if (focusPanel) panels[index].focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: 'instant' });
}

tabs.forEach(tab => tab.addEventListener('click', () => activateTopic(tab.dataset.topic, { updateUrl: true })));
tabList.addEventListener('keydown', event => {
  const index = tabs.indexOf(event.target);
  if (index < 0) return;
  const targets = { ArrowLeft: (index + tabs.length - 1) % tabs.length, ArrowRight: (index + 1) % tabs.length, Home: 0, End: tabs.length - 1 };
  if (event.key in targets) {
    event.preventDefault();
    activateTopic(topics[targets[event.key]], { focusTab: true, updateUrl: true });
  }
});
document.querySelectorAll('[data-jump]').forEach(button => button.addEventListener('click', () => activateTopic(button.dataset.jump, { focusPanel: true, updateUrl: true })));
window.addEventListener('hashchange', () => activateTopic(location.hash.slice(1)));
activateTopic(location.hash.slice(1));

document.querySelectorAll('[data-copy]').forEach(button => button.addEventListener('click', async () => {
  const card = button.closest('.copy-card');
  const text = document.getElementById(button.dataset.copy).textContent.trim();
  const status = card.querySelector('.copy-status');
  const fallback = card.querySelector('.copy-fallback');
  try {
    await navigator.clipboard.writeText(text);
    fallback.hidden = true;
    status.textContent = '복사했어요. 보내실 카톡 대화방에 붙여넣어주세요.';
  } catch {
    const field = fallback.querySelector('textarea');
    field.value = text;
    fallback.hidden = false;
    status.textContent = '아래 문구를 직접 선택해 복사해주세요.';
    field.focus();
    field.select();
  }
}));

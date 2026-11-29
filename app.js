const tabList = document.querySelector('.topic-tabs');
const tabs = [...tabList.querySelectorAll('a')];

tabList.setAttribute('role', 'tablist');
for (const tab of tabs) {
  const panel = document.getElementById(tab.hash.slice(1));
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', panel.id);
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', tab.id);
  panel.tabIndex = 0;
}

function syncTabs() {
  const selectedTab = tabs.find(tab => tab.hash === window.location.hash) ?? tabs[0];
  for (const tab of tabs) {
    const selected = tab === selectedTab;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
  }
}

syncTabs();
window.addEventListener('hashchange', syncTabs);
tabList.addEventListener('keydown', event => {
  const current = tabs.indexOf(event.target);
  if (current < 0) return;
  const targets = {
    ArrowLeft: (current + tabs.length - 1) % tabs.length,
    ArrowRight: (current + 1) % tabs.length,
    Home: 0,
    End: tabs.length - 1,
    ' ': current,
  };
  if (Object.hasOwn(targets, event.key)) {
    event.preventDefault();
    const tab = tabs[targets[event.key]];
    if (tab.hash === window.location.hash) {
      tab.focus();
    } else {
      window.addEventListener('hashchange', () => tab.focus(), { once: true });
      window.location.hash = tab.hash;
    }
  }
});

document.querySelector('.action-slot').hidden = false;
document.querySelector('#copy-request').addEventListener('click', async () => {
  const message = document.querySelector('#request-message').textContent.trim();
  const fallback = document.querySelector('#copy-fallback');
  const copyStatus = document.querySelector('#copy-status');
  try {
    await navigator.clipboard.writeText(message);
    copyStatus.textContent = '요청 문구를 복사했어요.';
    fallback.hidden = true;
  } catch {
    const text = document.querySelector('#request-text');
    text.value = message;
    fallback.hidden = false;
    copyStatus.textContent = '아래 문구를 직접 복사해주세요.';
    text.focus();
    text.select();
  }
});

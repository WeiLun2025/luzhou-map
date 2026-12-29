// 「爭議始末」說明視窗：首次進站自動開啟，可勾選下次不再顯示

const HIDE_KEY = 'luzhou_hide_landing_modal';

export function initLandingModal() {
  const modal = document.getElementById('landingModal');
  const dontShowAgain = document.getElementById('dontShowAgainCheckbox');

  const open = () => modal.classList.remove('hidden');
  const close = () => {
    if (dontShowAgain.checked) localStorage.setItem(HIDE_KEY, 'true');
    modal.classList.add('hidden');
  };

  document.getElementById('btnOpenLanding').addEventListener('click', open);
  modal.querySelectorAll('[data-close-modal]').forEach(btn => btn.addEventListener('click', close));

  if (localStorage.getItem(HIDE_KEY) !== 'true') open();
}

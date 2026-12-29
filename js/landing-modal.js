// 「爭議始末」說明視窗：首次進站自動開啟，可勾選下次不再顯示。
// 使用 <dialog>，Esc 關閉、焦點留在視窗內等行為由瀏覽器處理。

const HIDE_KEY = 'luzhou_hide_landing_modal';

export function initLandingModal() {
  const dialog = document.getElementById('landingModal');
  const dontShowAgain = document.getElementById('dontShowAgainCheckbox');

  dialog.addEventListener('close', () => {
    if (dontShowAgain.checked) localStorage.setItem(HIDE_KEY, 'true');
  });
  dialog.querySelectorAll('[data-close-modal]').forEach(btn => btn.addEventListener('click', () => dialog.close()));
  document.getElementById('btnOpenLanding').addEventListener('click', () => dialog.showModal());

  if (localStorage.getItem(HIDE_KEY) !== 'true') dialog.showModal();
}

import { activateCutover, verifyCutover } from './browserCutover.js';

const input = document.querySelector('input[type=file]');
const confirm = document.querySelector('input[type=checkbox]');
const button = document.querySelector('button');
const message = document.querySelector('[role=status]');
let verified;

input.addEventListener('change', async () => {
  const file = input.files[0];
  verified = null;
  confirm.checked = false;
  confirm.disabled = button.disabled = true;
  message.textContent = '';
  if (!file) return;
  input.disabled = true;
  message.textContent = '正在核對本機備份…';
  try {
    if (!navigator.locks || window.top !== window.self) throw new Error('unsupported');
    const evidence = JSON.parse(await file.text());
    const { count } = await verifyCutover(evidence);
    verified = evidence;
    message.textContent = '本機備份核對通過，共 ' + count + ' 張。';
    confirm.disabled = false;
  } catch {
    message.textContent = '無法切換。請確認瀏覽器、備份版本和本機收藏一致。已存在新版資料或無法完整核對時，請保留原件。';
    input.value = '';
  } finally {
    input.disabled = false;
  }
});

confirm.addEventListener('change', () => {
  button.disabled = !verified || !confirm.checked;
});

button.addEventListener('click', async () => {
  if (!verified || button.disabled || !confirm.checked) return;
  input.disabled = confirm.disabled = button.disabled = true;
  message.textContent = '正在切換，請保持此頁開啟…';
  try {
    const count = await activateCutover(verified);
    message.textContent = '切換完成，本機已核對 ' + count + ' 張。請使用原帳號重新開啟工作台，核對雲端收藏。';
  } catch {
    message.textContent = '無法切換或確認完成。請保留備份及網站資料，停止寫入，核對資料庫和切換標記。';
  } finally {
    verified = null;
    input.value = '';
  }
});

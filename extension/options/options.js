import { defaults, settings, t } from '../shared/settings.js';

document.documentElement.lang = chrome.i18n.getUILanguage();
document.querySelector('#about').onclick = () => {
  document.querySelector('#version').textContent = 'v' + chrome.runtime.getManifest().version;
  document.querySelector('#about-dialog').showModal();
};
document.title = t('name') + ' · ' + t('settings');
for (const item of document.querySelectorAll('[data-t]')) item.textContent = t(item.dataset.t);

const form = document.querySelector('main > form');
const controls = form.elements;
const status = form.querySelector('[role=status]');
for (const [key, choices] of Object.entries({
  toolbar: ['auto','always','never'], doubleClick: ['fit','fill','both','cycle'], longImage: ['read','width','fit']
})) {
  for (const value of choices) {
    const prefix = key === 'doubleClick' && ['fit','fill'].includes(value) ? '100% ↔ ' : '';
    controls[key].add(new Option(prefix + t(value), value));
  }
}
function preview() {
  controls.color.value = controls.background.value.toUpperCase();
  controls.step.value = controls.speed.value + '%';
}
function show(prefs) {
  for (const [key, value] of Object.entries(prefs)) {
    if (typeof value === 'boolean') controls[key].checked = value;
    else controls[key].value = value;
  }
  preview();
}
async function save(changes) {
  try {
    await chrome.storage.local.set(changes);
    status.textContent = t('saved');
  } catch {
    status.textContent = t('saveError');
  }
}
show(await settings());
form.oninput = preview;
form.onchange = ({ target }) => {
  const value = target.type === 'checkbox' ? target.checked :
    target.type === 'range' ? target.valueAsNumber : target.value;
  save({ [target.name]: value });
};
form.querySelector('button').onclick = () => { show(defaults); save(defaults); };

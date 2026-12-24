import { getData, sendData } from './api.js';
import { initFilters } from './filters.js';
import { renderPictures } from './miniatures.js';
import { debounce } from './util.js';
import { setOnFormSubmit } from './user-form.js';

const ALERT_SHOW_TIME = 5000;
const RERENDER_DELAY = 500;

const showLoadErrorAlert = (message) => {
  const alertContainer = document.createElement('div');
  alertContainer.style.position = 'fixed';
  alertContainer.style.zIndex = '100';
  alertContainer.style.left = '0';
  alertContainer.style.top = '0';
  alertContainer.style.right = '0';
  alertContainer.style.padding = '12px 20px';
  alertContainer.style.fontSize = '20px';
  alertContainer.style.lineHeight = '1.4';
  alertContainer.style.textAlign = 'center';
  alertContainer.style.color = '#ffffff';
  alertContainer.style.backgroundColor = '#ff4d4d';
  alertContainer.textContent = message;

  document.body.append(alertContainer);

  setTimeout(() => {
    alertContainer.remove();
  }, ALERT_SHOW_TIME);
};

setOnFormSubmit(async (formData) => {
  await sendData(formData);
});

const initApp = async () => {
  try {
    const photos = await getData();
    renderPictures(photos);
    initFilters(photos, debounce(renderPictures, RERENDER_DELAY));
  } catch (error) {
    showLoadErrorAlert(error.message || 'Не удалось загрузить данные с сервера');
  }
};

initApp();

import { getData, sendData } from './api.js';
import { initFilters } from './filters.js';
import { renderPictures } from './miniatures.js';
import { debounce } from './util.js';
import { setOnFormSubmit } from './user-form.js';

const ALERT_SHOW_TIME = 5000;
const RERENDER_DELAY = 500;

const showDataError = (message) => {
  const errorElement = document.createElement('div');
  errorElement.className = 'data-error';
  errorElement.textContent = message;

  Object.assign(errorElement.style, {
    position: 'fixed',
    zIndex: '100',
    left: '0',
    top: '0',
    right: '0',
    padding: '12px 20px',
    fontSize: '20px',
    lineHeight: '1.4',
    textAlign: 'center',
    color: '#ffffff',
    backgroundColor: '#ff4d4d',
  });

  document.body.append(errorElement);

  window.setTimeout(() => {
    errorElement.remove();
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
    showDataError(error.message || 'Не удалось загрузить данные с сервера');
  }
};

initApp();

const formElement = document.querySelector('.img-upload__form');
const scaleSmallerButton = formElement.querySelector('.scale__control--smaller');
const scaleBiggerButton = formElement.querySelector('.scale__control--bigger');
const scaleValueInput = formElement.querySelector('.scale__control--value');
const imagePreview = formElement.querySelector('.img-upload__preview img');
const effectsList = formElement.querySelector('.effects__list');
const effectLevelContainer = formElement.querySelector('.img-upload__effect-level');
const effectLevelInput = formElement.querySelector('.effect-level__value');
const effectLevelSlider = formElement.querySelector('.effect-level__slider');


const SCALE_STEP = 25;
const SCALE_MIN = 25;
const SCALE_MAX = 100;
const EFFECT_SETTINGS = {
  chrome: { min: 0, max: 1, step: 0.1, filter: 'grayscale', unit: '' },
  sepia: { min: 0, max: 1, step: 0.1, filter: 'sepia', unit: '' },
  marvin: { min: 0, max: 100, step: 1, filter: 'invert', unit: '%' },
  phobos: { min: 0, max: 3, step: 0.1, filter: 'blur', unit: 'px' },
  heat: { min: 1, max: 3, step: 0.1, filter: 'brightness', unit: '' },
  none: { min: 0, max: 100, step: 1, filter: '', unit: '' }
};

let currentEffect = 'none';

const setScale = (value) => {
  scaleValueInput.value = `${value}%`;
  imagePreview.style.transform = `scale(${value / 100})`;
};

scaleSmallerButton.addEventListener('click', () => {
  const currentValue = parseInt(scaleValueInput.value, 10);
  const newValue = Math.max(currentValue - SCALE_STEP, SCALE_MIN);
  setScale(newValue);
});

scaleBiggerButton.addEventListener('click', () => {
  const currentValue = parseInt(scaleValueInput.value, 10);
  const newValue = Math.min(currentValue + SCALE_STEP, SCALE_MAX);
  setScale(newValue);
});

noUiSlider.create(effectLevelSlider, {
  range: { min: 0, max: 100 },
  start: 100,
  step: 1,
  connect: 'lower',
  format: {
    to: (value) => Number.isInteger(value) ? value : parseFloat(value.toFixed(1)),
    from: (value) => parseFloat(value)
  }
});

const hideSlider = () => {
  effectLevelContainer.classList.add('hidden');
  imagePreview.style.filter = '';
  effectLevelInput.value = '';
};

const showSlider = () => {
  effectLevelContainer.classList.remove('hidden');
};

const updateSliderSettings = (effect) => {
  if (effect === 'none') {
    hideSlider();
    return;
  }

  showSlider();
  const settings = EFFECT_SETTINGS[effect];

  effectLevelSlider.noUiSlider.updateOptions({
    range: { min: settings.min, max: settings.max },
    start: settings.max,
    step: settings.step
  });
};

effectLevelSlider.noUiSlider.on('update', () => {
  const sliderValue = effectLevelSlider.noUiSlider.get();
  effectLevelInput.value = sliderValue;

  if (currentEffect === 'none') {
    imagePreview.style.filter = '';
  } else {
    const settings = EFFECT_SETTINGS[currentEffect];
    imagePreview.style.filter = `${settings.filter}(${sliderValue}${settings.unit})`;
  }
});

effectsList.addEventListener('change', (evt) => {
  if (evt.target.classList.contains('effects__radio')) {
    currentEffect = evt.target.value;
    updateSliderSettings(currentEffect);
  }
});

const resetImageEdit = () => {
  setScale(SCALE_MAX);
  currentEffect = 'none';
  formElement.querySelector('#effect-none').checked = true;
  imagePreview.style.filter = '';
  hideSlider();
};

export { resetImageEdit };

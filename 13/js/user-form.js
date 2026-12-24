import { resetImageEdit } from './image-edit.js';

const formElement = document.querySelector('.img-upload__form');
const uploadOverlayElement = formElement.querySelector('.img-upload__overlay');
const uploadFileElement = formElement.querySelector('#upload-file');
const cancelUploadButton = formElement.querySelector('#upload-cancel');
const submitButton = formElement.querySelector('#upload-submit');
const hashtagInput = formElement.querySelector('.text__hashtags');
const descriptionInput = formElement.querySelector('.text__description');

const previewImageElement = formElement.querySelector('.img-upload__preview img');
const effectPreviews = formElement.querySelectorAll('.effects__preview');

const successTemplate = document.querySelector('#success').content.querySelector('.success');
const errorTemplate = document.querySelector('#error').content.querySelector('.error');

const FILE_TYPES = ['jpg', 'jpeg', 'png'];
const MAX_HASHTAG_COUNT = 5;
const MAX_DESCRIPTION_LENGTH = 140;
const VALID_SYMBOLS = /^#[a-zа-яё0-9]{1,19}$/i;

const SubmitButtonText = {
  IDLE: 'Опубликовать',
  SENDING: 'Отправка публикации',
};

let currentObjectUrl = null;

const pristine = new Pristine(formElement, {
  classTo: 'img-upload__field-wrapper',
  errorClass: 'img-upload__field-wrapper--invalid',
  successClass: 'img-upload__field-wrapper--valid',
  errorTextParent: 'img-upload__field-wrapper',
  errorTextTag: 'div',
  errorTextClass: 'img-upload__error',
}, true);

const onFieldKeydown = (evt) => {
  if (evt.key === 'Escape') {
    evt.stopPropagation();
  }
};

hashtagInput.addEventListener('keydown', onFieldKeydown);
descriptionInput.addEventListener('keydown', onFieldKeydown);

let errorMessage = '';

const getErrorMessage = () => errorMessage;

const validateHashtags = (value) => {
  errorMessage = '';
  const trimmedValue = value.trim();

  if (!trimmedValue) {
    return true;
  }

  const hashtags = trimmedValue.toLowerCase().split(/\s+/);

  if (hashtags.length > MAX_HASHTAG_COUNT) {
    errorMessage = `Нельзя указать больше ${MAX_HASHTAG_COUNT} хэш-тегов`;
    return false;
  }

  const uniqueHashtags = new Set(hashtags);
  if (uniqueHashtags.size !== hashtags.length) {
    errorMessage = 'Хэш-теги не должны повторяться';
    return false;
  }

  return hashtags.every((tag) => {
    if (tag === '#') {
      errorMessage = 'Хэш-тег не может состоять только из одной решётки';
      return false;
    }
    if (!tag.startsWith('#')) {
      errorMessage = 'Хэш-тег должен начинаться с символа #';
      return false;
    }
    if (tag.length > 20) {
      errorMessage = 'Максимальная длина одного хэш-тега 20 символов, включая решётку';
      return false;
    }
    if (!VALID_SYMBOLS.test(tag)) {
      errorMessage = 'Хэш-тег должен содержать только буквы и числа';
      return false;
    }
    return true;
  });
};

const validateDescription = (value) => value.length <= MAX_DESCRIPTION_LENGTH;

pristine.addValidator(hashtagInput, validateHashtags, getErrorMessage);
pristine.addValidator(
  descriptionInput,
  validateDescription,
  `Длина комментария не может составлять больше ${MAX_DESCRIPTION_LENGTH} символов`
);

const toggleSubmitButton = (isDisabled) => {
  submitButton.disabled = isDisabled;
  submitButton.textContent = isDisabled ? SubmitButtonText.SENDING : SubmitButtonText.IDLE;
};

const revokePreviewUrl = () => {
  if (currentObjectUrl) {
    URL.revokeObjectURL(currentObjectUrl);
    currentObjectUrl = null;
  }
};

const applyUploadedPhoto = (file) => {
  const fileName = file.name.toLowerCase();
  const isValidType = FILE_TYPES.some((type) => fileName.endsWith(type));

  if (!isValidType) {
    return false;
  }

  revokePreviewUrl();
  currentObjectUrl = URL.createObjectURL(file);

  previewImageElement.src = currentObjectUrl;
  effectPreviews.forEach((preview) => {
    preview.style.backgroundImage = `url("${currentObjectUrl}")`;
  });

  return true;
};

const onDocumentKeydown = (evt) => {
  if (evt.key === 'Escape') {
    evt.preventDefault();
    closeUploadForm();
  }
};

const openUploadForm = () => {
  uploadOverlayElement.classList.remove('hidden');
  document.body.classList.add('modal-open');
  document.addEventListener('keydown', onDocumentKeydown);
  resetImageEdit();
};

function closeUploadForm() {
  formElement.reset();
  pristine.reset();
  revokePreviewUrl();
  uploadOverlayElement.classList.add('hidden');
  document.body.classList.remove('modal-open');
  document.removeEventListener('keydown', onDocumentKeydown);
  resetImageEdit();
}

const showMessage = (template, innerSelector, buttonSelector, { isError = false } = {}) => {
  const messageElement = template.cloneNode(true);
  const innerElement = messageElement.querySelector(innerSelector);
  const buttonElement = messageElement.querySelector(buttonSelector);

  if (isError) {
    document.removeEventListener('keydown', onDocumentKeydown);
  }

  const closeMessage = () => {
    messageElement.remove();
    document.removeEventListener('keydown', onMessageKeydown);
    document.removeEventListener('click', onDocumentClick);

    if (isError) {
      document.addEventListener('keydown', onDocumentKeydown);
    }
  };

  function onMessageKeydown(evt) {
    if (evt.key === 'Escape') {
      evt.preventDefault();
      evt.stopPropagation();
      closeMessage();
    }
  }

  function onDocumentClick(evt) {
    if (innerElement && !innerElement.contains(evt.target)) {
      closeMessage();
    }
  }

  buttonElement.addEventListener('click', closeMessage);
  document.addEventListener('keydown', onMessageKeydown);
  document.addEventListener('click', onDocumentClick);

  document.body.insertAdjacentElement('beforeend', messageElement);
};

const showSuccessMessage = () => {
  showMessage(successTemplate, '.success__inner', '.success__button');
};

const showErrorMessage = () => {
  showMessage(errorTemplate, '.error__inner', '.error__button', { isError: true });
};

uploadFileElement.addEventListener('change', () => {
  const file = uploadFileElement.files[0];
  if (!file) {
    return;
  }

  if (!applyUploadedPhoto(file)) {
    uploadFileElement.value = '';
    return;
  }

  openUploadForm();
});

cancelUploadButton.addEventListener('click', () => {
  closeUploadForm();
});

formElement.addEventListener('reset', () => {
  pristine.reset();
  revokePreviewUrl();
  resetImageEdit();
});

const setOnFormSubmit = (callback) => {
  formElement.addEventListener('submit', async (evt) => {
    evt.preventDefault();

    const isValid = pristine.validate();
    if (!isValid) {
      return;
    }

    toggleSubmitButton(true);
    try {
      await callback(new FormData(formElement));
      closeUploadForm();
      showSuccessMessage();
    } catch (error) {
      showErrorMessage();
    } finally {
      toggleSubmitButton(false);
    }
  });
};

export { closeUploadForm, setOnFormSubmit, showErrorMessage, showSuccessMessage };

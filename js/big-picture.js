const bigPictureElement = document.querySelector('.big-picture');
const bigImgElement = bigPictureElement.querySelector('.big-picture__img img');
const likesCountElement = bigPictureElement.querySelector('.likes-count');
const commentsCountElement = bigPictureElement.querySelector('.comments-count');
const commentsListElement = bigPictureElement.querySelector('.social__comments');
const captionElement = bigPictureElement.querySelector('.social__caption');
const commentCountBlock = bigPictureElement.querySelector('.social__comment-count');
const commentsLoader = bigPictureElement.querySelector('.comments-loader');
const closeButton = bigPictureElement.querySelector('.big-picture__cancel');

const COMMENTS_PORTION = 5;
let currentCommentsShown = 0;
let currentComments = [];

const createCommentElement = ({ avatar, name, message }) => {
  const commentElement = document.createElement('li');
  commentElement.classList.add('social__comment');

  const avatarElement = document.createElement('img');
  avatarElement.classList.add('social__picture');
  avatarElement.src = avatar;
  avatarElement.alt = name;
  avatarElement.width = 35;
  avatarElement.height = 35;

  const textElement = document.createElement('p');
  textElement.classList.add('social__text');
  textElement.textContent = message;

  commentElement.appendChild(avatarElement);
  commentElement.appendChild(textElement);

  return commentElement;
};

const renderComments = () => {
  const portion = currentComments.slice(
    currentCommentsShown,
    currentCommentsShown + COMMENTS_PORTION
  );

  const fragment = document.createDocumentFragment();
  portion.forEach((comment) => {
    fragment.appendChild(createCommentElement(comment));
  });

  commentsListElement.appendChild(fragment);

  currentCommentsShown += portion.length;

  commentCountBlock.innerHTML = `<span class="social__comment-shown-count">${currentCommentsShown}</span> из <span class="social__comment-total-count comments-count">${currentComments.length}</span> комментариев`;

  if (currentCommentsShown >= currentComments.length) {
    commentsLoader.classList.add('hidden');
  } else {
    commentsLoader.classList.remove('hidden');
  }
};

const onCommentsLoaderClick = () => {
  renderComments();
};

const fillBigPicture = (pictureData) => {
  bigImgElement.src = pictureData.url;
  bigImgElement.alt = pictureData.description;
  likesCountElement.textContent = pictureData.likes;
  commentsCountElement.textContent = pictureData.comments.length;
  captionElement.textContent = pictureData.description;

  currentComments = pictureData.comments;
  currentCommentsShown = 0;
  commentsListElement.innerHTML = '';

  renderComments();
};

function closeBigPicture() {
  bigPictureElement.classList.add('hidden');
  document.body.classList.remove('modal-open');
  document.removeEventListener('keydown', onDocumentKeydown);
  commentsLoader.removeEventListener('click', onCommentsLoaderClick);
}

function onDocumentKeydown(evt) {
  if (evt.key === 'Escape') {
    evt.preventDefault();
    closeBigPicture();
  }
}

closeButton.addEventListener('click', closeBigPicture);

const openBigPicture = (pictureData) => {
  fillBigPicture(pictureData);

  commentCountBlock.classList.remove('hidden');
  if (currentComments.length > currentCommentsShown) {
    commentsLoader.classList.remove('hidden');
  }

  bigPictureElement.classList.remove('hidden');
  document.body.classList.add('modal-open');
  document.addEventListener('keydown', onDocumentKeydown);
  commentsLoader.addEventListener('click', onCommentsLoaderClick);
};

export {openBigPicture};

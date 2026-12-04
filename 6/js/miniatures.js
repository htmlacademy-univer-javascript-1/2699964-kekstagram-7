const pictureTemplate = document.querySelector('#picture').content;
const picturesContainer = document.querySelector('.pictures');

const createPictureElement = (pictureData) => {
  const pictureElement = pictureTemplate.cloneNode(true);

  const imgElement = pictureElement.querySelector('.picture__img');
  imgElement.src = pictureData.url;
  imgElement.alt = pictureData.description;

  const likesElement = pictureElement.querySelector('.picture__likes');
  likesElement.textContent = pictureData.likes;

  const commentsElement = pictureElement.querySelector('.picture__comments');
  commentsElement.textContent = pictureData.comments.length;

  return pictureElement;
};

const renderPictures = (pictures) => {
  const fragment = document.createDocumentFragment();

  pictures.forEach((picture) => {
    const pictureElement = createPictureElement(picture);
    fragment.appendChild(pictureElement);
  });

  picturesContainer.appendChild(fragment);
};

export {renderPictures};

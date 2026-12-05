import { generatePhotos } from './data.js';
import { renderPictures } from './miniatures.js';
import './user-form.js';

const photos = generatePhotos();

const renderUserPhotos = () => {
  renderPictures(photos);
};

renderUserPhotos();

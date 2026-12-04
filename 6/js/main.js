import { generatePhotos } from './data.js';
import { renderPictures } from './miniatures.js';

const photos = generatePhotos();

const renderUserPhotos = () => {
  renderPictures(photos);
};

renderUserPhotos();

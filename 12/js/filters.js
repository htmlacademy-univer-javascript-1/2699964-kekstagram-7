const RANDOM_PHOTOS_COUNT = 10;

const Filter = {
  DEFAULT: 'filter-default',
  RANDOM: 'filter-random',
  DISCUSSED: 'filter-discussed',
};

const filtersElement = document.querySelector('.img-filters');
const filtersForm = filtersElement.querySelector('.img-filters__form');

let currentFilter = Filter.DEFAULT;
let photos = [];

const sortRandomly = () => Math.random() - 0.5;

const sortByComments = (photoA, photoB) => photoB.comments.length - photoA.comments.length;

const getFilteredPhotos = () => {
  switch (currentFilter) {
    case Filter.RANDOM:
      return photos.slice().sort(sortRandomly).slice(0, RANDOM_PHOTOS_COUNT);
    case Filter.DISCUSSED:
      return photos.slice().sort(sortByComments);
    case Filter.DEFAULT:
    default:
      return photos.slice();
  }
};

const initFilters = (loadedPhotos, onFilterChange) => {
  photos = loadedPhotos.slice();
  filtersElement.classList.remove('img-filters--inactive');

  filtersForm.addEventListener('click', (evt) => {
    const clickedButton = evt.target.closest('.img-filters__button');
    if (!clickedButton) {
      return;
    }

    const nextFilter = clickedButton.id;
    if (nextFilter === currentFilter) {
      return;
    }

    currentFilter = nextFilter;

    filtersForm.querySelectorAll('.img-filters__button').forEach((button) => {
      button.classList.toggle('img-filters__button--active', button === clickedButton);
    });

    onFilterChange(getFilteredPhotos());
  });
};

export { initFilters };

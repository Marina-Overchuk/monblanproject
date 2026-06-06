import flatpickr from 'flatpickr';
import 'flatpickr/dist/flatpickr.min.css';
import './assets/css/style.scss';


//HEADER HEIGHT, SCROLL =======================================================================================================
const header = document.querySelector('.catalog--header');

const syncCatalogOffset = () => {
  if (!header) {
    return;
  }

  const offset = header.offsetHeight + 18;
  document.documentElement.style.setProperty('--catalog-header-offset', `${offset}px`);
};

const syncHeaderScrollState = () => {
  if (!header) {
    return;
  }

  header.classList.toggle('header-scroll', window.scrollY > 0);
};

if (header) {
  syncCatalogOffset();
  syncHeaderScrollState();
  window.addEventListener('resize', syncCatalogOffset);
  window.addEventListener('scroll', syncHeaderScrollState, { passive: true });
}

//FLATPICKR =======================================================================================================================
flatpickr.localize({
  weekdays: {
    shorthand: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
    longhand: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  },
});
const fromInput = document.querySelector('[data-datepicker="from"]');
const toInput = document.querySelector('[data-datepicker="to"]');
const initDatepickers = () => {
  if (!fromInput || !toInput) {
    return;
  }

  const commonOptions = {
    wrap: true,
    dateFormat: 'd_m_Y',
    allowInput: true,
    disableMobile: true,
    prevArrow: '«',
    nextArrow: '»',
    onReady(_, __, instance) {
      instance.jumpToDate(new Date());
    },
  };

  let fromPicker;
  let toPicker;

  toPicker = flatpickr(toInput, {
    ...commonOptions,
    onChange(selectedDates) {
      fromPicker.set('maxDate', selectedDates[0] ?? null);
    },
  });

  fromPicker = flatpickr(fromInput, {
    ...commonOptions,
    onChange(selectedDates) {
      toPicker.set('minDate', selectedDates[0] ?? null);
    },
  });

  fromPicker.clear();
  toPicker.clear();
};

initDatepickers();

// TOGGLE LIST

const viewButtons = document.querySelectorAll('[data-view-toggle]');
const cardList = document.querySelector('[data-card-list]');
const loadMoreButton = document.querySelector('[data-load-more]');

const INITIAL_VISIBLE_CARDS = {
  rows: 9,
  tiles: 8,
};

const LOAD_MORE_STEP = 8;

const cards = cardList ? Array.from(cardList.children) : [];
const visibleCardsByView = {
  rows: Math.min(INITIAL_VISIBLE_CARDS.rows, cards.length),
  tiles: Math.min(INITIAL_VISIBLE_CARDS.tiles, cards.length),
};

let activeView = document.querySelector('[data-view-toggle].is-active')?.dataset.viewToggle ?? 'rows';

const getVisibleCountForView = (viewName) => visibleCardsByView[viewName] ?? 0;

const syncCardVisibility = () => {
  const visibleCount = getVisibleCountForView(activeView);

  cards.forEach((card, index) => {
    card.hidden = index >= visibleCount;
  });
};

const syncLoadMoreButton = () => {
  if (!loadMoreButton) {
    return;
  }

  const visibleCount = getVisibleCountForView(activeView);
  const hasMoreCards = visibleCount < cards.length;

  loadMoreButton.hidden = !hasMoreCards;
  loadMoreButton.disabled = !hasMoreCards;
};

const revealMoreCards = () => {
  const nextVisibleCount = Math.min(
    getVisibleCountForView(activeView) + LOAD_MORE_STEP,
    cards.length,
  );

  visibleCardsByView[activeView] = nextVisibleCount;
  syncCardVisibility();
  syncLoadMoreButton();
};

const initLoadMore = () => {
  if (!cards.length || !loadMoreButton) {
    syncCardVisibility();
    syncLoadMoreButton();
    return;
  }

  syncCardVisibility();
  syncLoadMoreButton();

  loadMoreButton.addEventListener('click', revealMoreCards);
};

const setActiveView = (viewName) => {
  activeView = viewName;

  viewButtons.forEach((button) => {
    const isActive = button.dataset.viewToggle === viewName;
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });

  if (!cardList) {
    return;
  }

  cardList.classList.toggle('catalog__list--rows', viewName === 'rows');
  cardList.classList.toggle('catalog__list--tiles', viewName === 'tiles');

  syncCardVisibility();
  syncLoadMoreButton();
};

const initViewSwitcher = () => {
  if (!viewButtons.length || !cardList) {
    return;
  }

  viewButtons.forEach((button) => {
    button.addEventListener('click', () => {
      setActiveView(button.dataset.viewToggle);
    });
  });

  setActiveView(activeView);
};

initViewSwitcher();
initLoadMore();


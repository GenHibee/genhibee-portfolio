const menuButton = document.querySelector('.menu-button');
const menu = document.querySelector('#main-nav');
const mobileLayout = window.matchMedia('(max-width: 42.99rem)');

function setMenuOpen(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menu.hidden = mobileLayout.matches && !open;
}

function syncMenu() {
  const focused = document.activeElement;
  menuButton.hidden = !mobileLayout.matches;
  setMenuOpen(false);

  if (mobileLayout.matches && menu.contains(focused)) {
    menuButton.focus();
  } else if (!mobileLayout.matches && focused === menuButton) {
    menu.querySelector('a').focus();
  }
}

menuButton.closest('.header-inner').classList.add('menu-ready');
syncMenu();
mobileLayout.addEventListener('change', syncMenu);

menuButton.addEventListener('click', () => {
  setMenuOpen(menu.hidden);
});

menu.addEventListener('click', (event) => {
  if (mobileLayout.matches && event.target.closest('a')) {
    setMenuOpen(false);
  }
});

menuButton.closest('nav').addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    setMenuOpen(false);
    menuButton.focus();
  }
});

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    }
  }, { threshold: 0.08 });

  document.querySelectorAll('[data-reveal]').forEach((element) => {
    revealObserver.observe(element);
  });
}

const featuredPosts = document.querySelector('.featured-posts');

async function renderFeaturedPost(card, widgets) {
  const preview = card.querySelector('.featured-preview');
  const postId = card.querySelector('.featured-link').pathname.split('/').pop();

  try {
    const embed = await widgets.createTweet(postId, preview, { dnt: true });
    if (!embed) return;

    preview.classList.add('is-loaded');
    preview.removeAttribute('aria-hidden');
    card.querySelector('.featured-author').hidden = true;
    card.querySelector('.featured-description').hidden = true;
  } catch {
    preview.replaceChildren();
  }
}

function loadFeaturedPreviews() {
  const script = document.createElement('script');
  script.src = 'https://platform.twitter.com/widgets.js';
  script.async = true;
  script.addEventListener('load', () => {
    const widgets = window.twttr?.widgets;
    if (!widgets?.createTweet) return;

    featuredPosts.querySelectorAll('.featured-post').forEach((card) => {
      renderFeaturedPost(card, widgets);
    });
  }, { once: true });
  document.head.append(script);
}

if ('IntersectionObserver' in window) {
  const previewObserver = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;

    previewObserver.disconnect();
    loadFeaturedPreviews();
  }, { rootMargin: '400px 0px' });

  previewObserver.observe(featuredPosts);
} else {
  loadFeaturedPreviews();
}

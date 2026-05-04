const revealTargets = document.querySelectorAll(".reveal");

const markInitiallyVisible = () => {
  const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
  revealTargets.forEach((target) => {
    const rect = target.getBoundingClientRect();
    if (rect.top < viewportHeight * 0.92) {
      target.classList.add("visible");
    }
  });
};

revealTargets.forEach((target, index) => {
  const delay = Math.min(index * 70, 420);
  target.style.setProperty("--reveal-delay", `${delay}ms`);
});

window.addEventListener("load", () => {
  document.body.classList.add("fx-ready");
  markInitiallyVisible();

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -8% 0px" });

    revealTargets.forEach((target) => {
      if (!target.classList.contains("visible")) {
        revealObserver.observe(target);
      }
    });
  } else {
    revealTargets.forEach((target) => target.classList.add("visible"));
  }

  window.setTimeout(() => {
    revealTargets.forEach((target) => target.classList.add("visible"));
  }, 1600);
});

const dot = document.querySelector('.cursor-dot');
const blade = document.querySelector('.cursor-blade');
if (dot && blade && window.matchMedia('(min-width: 1081px)').matches) {
  let mouseX = 0;
  let mouseY = 0;
  let bladeX = 0;
  let bladeY = 0;

  document.body.classList.add('cursor-ready');

  window.addEventListener('mousemove', (event) => {
    mouseX = event.clientX;
    mouseY = event.clientY;
    dot.style.transform = `translate(${mouseX - 3}px, ${mouseY - 3}px)`;
  });

  const tick = () => {
    bladeX += (mouseX - bladeX) * 0.68;
    bladeY += (mouseY - bladeY) * 0.68;
    const scale = document.body.classList.contains('cursor-active') ? 1.12 : 1;
    blade.style.transform = `translate(${bladeX}px, ${bladeY}px) scale(${scale})`;
    requestAnimationFrame(tick);
  };

  tick();

  document.addEventListener('mouseover', (event) => {
    if (event.target.closest('a, button, .magnetic')) {
      document.body.classList.add('cursor-active');
    }
  });

  document.addEventListener('mouseout', (event) => {
    if (event.target.closest('a, button, .magnetic')) {
      document.body.classList.remove('cursor-active');
    }
  });

  window.addEventListener('mousedown', () => document.body.classList.add('cursor-active'));
  window.addEventListener('mouseup', () => document.body.classList.remove('cursor-active'));
}

const archiveGrid = document.querySelector('#archive-grid');
const archiveSearch = document.querySelector('#archive-search');
const categoryFilters = document.querySelector('#category-filters');
const archiveStatus = document.querySelector('#archive-status');
const archiveEmpty = document.querySelector('#archive-empty');

if (archiveGrid && archiveSearch && categoryFilters && archiveStatus && archiveEmpty) {
  const cards = Array.from(archiveGrid.querySelectorAll('.article-card'));
  const categories = [...new Set(cards
    .map((card) => card.querySelector('.article-meta span')?.textContent?.trim())
    .filter(Boolean))];

  let activeCategory = 'all';

  const makeChip = (label, value) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'filter-chip magnetic';
    button.textContent = label;
    button.dataset.filter = value;
    if (value === 'all') {
      button.classList.add('active');
    }
    return button;
  };

  categoryFilters.appendChild(makeChip('Tutte', 'all'));
  categories.forEach((category) => categoryFilters.appendChild(makeChip(category, category)));

  const updateArchive = () => {
    const query = archiveSearch.value.trim().toLowerCase();
    let visibleCount = 0;

    cards.forEach((card) => {
      const title = card.querySelector('h3')?.textContent?.toLowerCase() || '';
      const meta = Array.from(card.querySelectorAll('.article-meta span'))
        .map((span) => span.textContent.toLowerCase())
        .join(' ');
      const body = card.querySelector('p')?.textContent?.toLowerCase() || '';
      const haystack = `${title} ${meta} ${body}`;
      const matchesQuery = !query || haystack.includes(query);
      const matchesCategory = activeCategory === 'all' || meta.includes(activeCategory.toLowerCase());
      const isVisible = matchesQuery && matchesCategory;

      card.hidden = !isVisible;
      if (isVisible) {
        visibleCount += 1;
      }
    });

    archiveStatus.textContent = `${visibleCount} articoli visibili`;
    archiveEmpty.hidden = visibleCount !== 0;
  };

  categoryFilters.addEventListener('click', (event) => {
    const chip = event.target.closest('.filter-chip');
    if (!chip) {
      return;
    }

    activeCategory = chip.dataset.filter || 'all';
    categoryFilters.querySelectorAll('.filter-chip').forEach((button) => {
      button.classList.toggle('active', button === chip);
    });
    updateArchive();
  });

  archiveSearch.addEventListener('input', updateArchive);
  updateArchive();
}

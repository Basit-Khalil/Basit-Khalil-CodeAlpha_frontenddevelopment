/**
 * ==========================================================================
 * My Image Gallery - Vanilla JavaScript Application Logic
 * ==========================================================================
 * 
 * Features implemented:
 * 1. Dynamic Gallery Rendering with High-Resolution Unsplash Photography
 * 2. Category Filtering (All, Nature, Cities, Architecture, Travel)
 * 3. Live Search Filter matching title, location, and photographer
 * 4. Full-Screen Lightbox Modal with looping navigation
 * 5. Keyboard Navigation (Escape, ArrowLeft, ArrowRight)
 * 6. Touch Swipe Support for Mobile Devices
 * 7. Dark/Light Theme Switching with LocalStorage Persistence
 * 8. Favorite / Like System with LocalStorage Persistence
 */

document.addEventListener('DOMContentLoaded', () => {
  // ------------------------------------------------------------------------
  // 1. Gallery Dataset (16 Curated Photography Items across 4 Categories)
  // ------------------------------------------------------------------------
  const galleryData = [
    {
      id: 'img-1',
      title: 'Alpine Lake Serenity',
      category: 'nature',
      location: 'Swiss Alps',
      photographer: 'Marc Schmid',
      thumbUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80',
      fullUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1800&q=90',
      alt: 'Reflective alpine mountain lake framed by pine forests under sunset sky'
    },
    {
      id: 'img-2',
      title: 'Misty Evergreen Pines',
      category: 'nature',
      location: 'Pacific Northwest',
      photographer: 'Elena Rostova',
      thumbUrl: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=800&q=80',
      fullUrl: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1800&q=90',
      alt: 'Atmospheric mist enveloping towering pine trees in dense forest'
    },
    {
      id: 'img-3',
      title: 'Cascading Autumn Waterfalls',
      category: 'nature',
      location: 'Yosemite, California',
      photographer: 'David Miller',
      thumbUrl: 'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=800&q=80',
      fullUrl: 'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=1800&q=90',
      alt: 'Majestic waterfall cascading down mossy granite rocks in autumn'
    },
    {
      id: 'img-4',
      title: 'Golden Sahara Dunes',
      category: 'nature',
      location: 'Erfoud Desert, Morocco',
      photographer: 'Tariq Al-Mansoor',
      thumbUrl: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=800&q=80',
      fullUrl: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1800&q=90',
      alt: 'Endless golden desert sand dunes sculpted by wind shadows'
    },
    {
      id: 'img-5',
      title: 'Shinjuku Neon Horizon',
      category: 'cities',
      location: 'Tokyo, Japan',
      photographer: 'Kenji Sato',
      thumbUrl: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=800&q=80',
      fullUrl: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1800&q=90',
      alt: 'Vibrant neon street lights illuminating bustling Tokyo city intersection at night'
    },
    {
      id: 'img-6',
      title: 'Manhattan Sunset Skyline',
      category: 'cities',
      location: 'New York City, USA',
      photographer: 'Sarah Jenkins',
      thumbUrl: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=800&q=80',
      fullUrl: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=1800&q=90',
      alt: 'Iconic New York City skyscraper skyline bathed in golden hour sunset glow'
    },
    {
      id: 'img-7',
      title: 'Parisian Twilight Boulevard',
      category: 'cities',
      location: 'Paris, France',
      photographer: 'Lucas Dubois',
      thumbUrl: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80',
      fullUrl: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1800&q=90',
      alt: 'Eiffel Tower standing majestically above Paris street lights during twilight'
    },
    {
      id: 'img-8',
      title: 'Thames River Reflections',
      category: 'cities',
      location: 'London, UK',
      photographer: 'Oliver Vance',
      thumbUrl: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=800&q=80',
      fullUrl: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1800&q=90',
      alt: 'Tower Bridge lit up at dusk with smooth water reflections on the River Thames'
    },
    {
      id: 'img-9',
      title: 'Geometric Spiral Atrium',
      category: 'architecture',
      location: 'Copenhagen, Denmark',
      photographer: 'Astrid Lindgren',
      thumbUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80',
      fullUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1800&q=90',
      alt: 'Symmetrical modern architectural spiral staircase viewed from bottom up'
    },
    {
      id: 'img-10',
      title: 'Facade of Glass & Sky',
      category: 'architecture',
      location: 'Singapore',
      photographer: 'Wei Chen',
      thumbUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80',
      fullUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1800&q=90',
      alt: 'Sleek glass skyscraper reflecting dramatic clouds and blue sky'
    },
    {
      id: 'img-11',
      title: 'Colonnade Light & Shadows',
      category: 'architecture',
      location: 'Rome, Italy',
      photographer: 'Matteo Rossi',
      thumbUrl: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&q=80',
      fullUrl: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1800&q=90',
      alt: 'Classical Roman stone archway corridor with dramatic morning sunlight'
    },
    {
      id: 'img-12',
      title: 'Brutalist Concrete Contours',
      category: 'architecture',
      location: 'Berlin, Germany',
      photographer: 'Maximilian Weber',
      thumbUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
      fullUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1800&q=90',
      alt: 'Minimalist modern concrete architecture with clean sharp lines and shadows'
    },
    {
      id: 'img-13',
      title: 'Aegean Cliffside Terraces',
      category: 'travel',
      location: 'Santorini, Greece',
      photographer: 'Eleni Papadopoulos',
      thumbUrl: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=800&q=80',
      fullUrl: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1800&q=90',
      alt: 'White-washed Santorini buildings with blue dome roofs overlooking the Aegean Sea'
    },
    {
      id: 'img-14',
      title: 'Hot Air Balloon Sunrise',
      category: 'travel',
      location: 'Cappadocia, Turkey',
      photographer: 'Emre Yilmaz',
      thumbUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
      fullUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1800&q=90',
      alt: 'Colorful hot air balloons floating over volcanic fairy chimney landscape at sunrise'
    },
    {
      id: 'img-15',
      title: 'Emerald Cove Haven',
      category: 'travel',
      location: 'Maldives',
      photographer: 'Aria Thorne',
      thumbUrl: 'https://images.unsplash.com/photo-1512100356356-de1b84283e18?auto=format&fit=crop&w=800&q=80',
      fullUrl: 'https://images.unsplash.com/photo-1512100356356-de1b84283e18?auto=format&fit=crop&w=1800&q=90',
      alt: 'Pristine turquoise tropical beach lagoon with wooden overwater bungalows'
    },
    {
      id: 'img-16',
      title: 'Arashiyama Bamboo Grove',
      category: 'travel',
      location: 'Kyoto, Japan',
      photographer: 'Hiroshi Tanaka',
      thumbUrl: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80',
      fullUrl: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1800&q=90',
      alt: 'Sunbeams filtering through towering green bamboo stalks along a secluded path'
    }
  ];

  // ------------------------------------------------------------------------
  // 2. Application State Variables
  // ------------------------------------------------------------------------
  let currentCategory = 'all';
  let searchQuery = '';
  let activeVisibleItems = [...galleryData]; // Filtered array of currently displayed images
  let lightboxIndex = 0; // Current image index in activeVisibleItems
  let likedImages = new Set(JSON.parse(localStorage.getItem('gallery_liked_ids') || '[]'));
  let currentTheme = localStorage.getItem('gallery_theme') || 'dark';

  // ------------------------------------------------------------------------
  // 3. DOM Elements Selection
  // ------------------------------------------------------------------------
  const galleryGrid = document.getElementById('gallery-grid');
  const emptyState = document.getElementById('empty-state');
  const filterButtons = document.querySelectorAll('.filter-btn');
  const searchInput = document.getElementById('search-input');
  const searchClearBtn = document.getElementById('search-clear');
  const resetSearchBtn = document.getElementById('reset-search-btn');
  const themeToggleBtn = document.getElementById('theme-toggle-btn');
  const visibleCountEl = document.getElementById('visible-count');
  const totalCountEl = document.getElementById('total-count');

  // Lightbox DOM Elements
  const lightboxModal = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCategoryTag = document.getElementById('lightbox-category-tag');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxAuthor = document.getElementById('lightbox-author-name');
  const lightboxLocation = document.getElementById('lightbox-location');
  const lightboxCloseBtn = document.getElementById('lightbox-close-btn');
  const lightboxPrevBtn = document.getElementById('lightbox-prev-btn');
  const lightboxNextBtn = document.getElementById('lightbox-next-btn');
  const lightboxLikeBtn = document.getElementById('lightbox-like-btn');
  const lightboxDownloadBtn = document.getElementById('lightbox-download-btn');
  const lightboxLoader = document.getElementById('lightbox-loader');

  // ------------------------------------------------------------------------
  // 4. Application Initialization
  // ------------------------------------------------------------------------
  function init() {
    // Apply saved theme preference
    applyTheme(currentTheme);

    // Render category filter counters
    updateFilterBadges();

    // Render initial gallery cards
    renderGalleryCards();

    // Attach Event Listeners
    setupEventListeners();
  }

  // ------------------------------------------------------------------------
  // 5. Theme Handler (Light / Dark)
  // ------------------------------------------------------------------------
  function applyTheme(theme) {
    currentTheme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('gallery_theme', theme);
    
    // Update theme toggle icon aria-label
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`);
    }
  }

  function toggleTheme() {
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(newTheme);
  }

  // ------------------------------------------------------------------------
  // 6. Gallery Card Rendering
  // ------------------------------------------------------------------------
  function renderGalleryCards() {
    galleryGrid.innerHTML = '';

    galleryData.forEach((item, index) => {
      const card = document.createElement('article');
      card.className = 'gallery-card';
      card.setAttribute('data-category', item.category);
      card.setAttribute('data-id', item.id);
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-label', `View ${item.title}`);

      const isLiked = likedImages.has(item.id);

      card.innerHTML = `
        <div class="gallery-img-wrapper">
          <img 
            class="gallery-img" 
            src="${item.thumbUrl}" 
            alt="${item.alt}" 
            loading="lazy" 
          />
          <span class="card-category-pill">${item.category}</span>
          <button 
            class="card-like-btn ${isLiked ? 'liked' : ''}" 
            data-like-id="${item.id}"
            aria-label="${isLiked ? 'Unlike' : 'Like'} image"
          >
            <svg viewBox="0 0 24 24" fill="${isLiked ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
          </button>
          <div class="gallery-overlay">
            <div class="overlay-content">
              <h3 class="overlay-title">${item.title}</h3>
              <div class="overlay-meta">
                <span class="overlay-location">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                  ${item.location}
                </span>
                <span class="overlay-view-badge">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                  View
                </span>
              </div>
            </div>
          </div>
        </div>
      `;

      // Click card to open lightbox
      card.addEventListener('click', (e) => {
        // Prevent opening lightbox if user clicked the favorite heart button
        if (e.target.closest('.card-like-btn')) {
          e.stopPropagation();
          toggleLike(item.id, e.target.closest('.card-like-btn'));
          return;
        }
        
        // Find position of clicked item in currently activeVisibleItems
        const targetVisibleIndex = activeVisibleItems.findIndex(v => v.id === item.id);
        if (targetVisibleIndex !== -1) {
          openLightbox(targetVisibleIndex);
        }
      });

      // Keyboard 'Enter' or 'Space' to trigger card view
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const targetVisibleIndex = activeVisibleItems.findIndex(v => v.id === item.id);
          if (targetVisibleIndex !== -1) {
            openLightbox(targetVisibleIndex);
          }
        }
      });

      galleryGrid.appendChild(card);
    });

    filterAndSearchGallery();
  }

  // ------------------------------------------------------------------------
  // 7. Filtering & Live Search Engine
  // ------------------------------------------------------------------------
  function filterAndSearchGallery() {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    // Filter master data
    activeVisibleItems = galleryData.filter(item => {
      const matchesCategory = currentCategory === 'all' || item.category.toLowerCase() === currentCategory.toLowerCase();
      
      const matchesSearch = !normalizedQuery || (
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.category.toLowerCase().includes(normalizedQuery) ||
        item.location.toLowerCase().includes(normalizedQuery) ||
        item.photographer.toLowerCase().includes(normalizedQuery)
      );

      return matchesCategory && matchesSearch;
    });

    // Update Grid cards visibility with smooth CSS animations
    const allCards = galleryGrid.querySelectorAll('.gallery-card');

    let visibleCount = 0;

    allCards.forEach(card => {
      const itemId = card.getAttribute('data-id');
      const isVisible = activeVisibleItems.some(v => v.id === itemId);

      if (isVisible) {
        visibleCount++;
        card.style.display = 'flex';
        card.classList.remove('filtering-out');
        card.classList.add('filtering-in');
      } else {
        card.classList.remove('filtering-in');
        card.classList.add('filtering-out');
        setTimeout(() => {
          if (card.classList.contains('filtering-out')) {
            card.style.display = 'none';
          }
        }, 300);
      }
    });

    // Update Stats Display
    if (visibleCountEl) visibleCountEl.textContent = visibleCount;
    if (totalCountEl) totalCountEl.textContent = galleryData.length;

    // Toggle Empty State message
    if (visibleCount === 0) {
      emptyState.classList.add('active');
    } else {
      emptyState.classList.remove('active');
    }
  }

  // Update Category Badge Counts on Filter Buttons
  function updateFilterBadges() {
    filterButtons.forEach(button => {
      const category = button.getAttribute('data-filter');
      const countBadge = button.querySelector('.filter-count-badge');
      if (countBadge) {
        if (category === 'all') {
          countBadge.textContent = galleryData.length;
        } else {
          const categoryCount = galleryData.filter(item => item.category === category).length;
          countBadge.textContent = categoryCount;
        }
      }
    });
  }

  // ------------------------------------------------------------------------
  // 8. Favorite / Like Toggle Logic
  // ------------------------------------------------------------------------
  function toggleLike(imageId, buttonEl) {
    if (likedImages.has(imageId)) {
      likedImages.delete(imageId);
    } else {
      likedImages.add(imageId);
    }

    // Save to LocalStorage
    localStorage.setItem('gallery_liked_ids', JSON.stringify(Array.from(likedImages)));

    const isLiked = likedImages.has(imageId);

    // Update card button if passed
    if (buttonEl) {
      buttonEl.classList.toggle('liked', isLiked);
      buttonEl.setAttribute('aria-label', `${isLiked ? 'Unlike' : 'Like'} image`);
      const svg = buttonEl.querySelector('svg');
      if (svg) svg.setAttribute('fill', isLiked ? 'currentColor' : 'none');
    }

    // Also sync all matching buttons in gallery
    const cardBtns = document.querySelectorAll(`[data-like-id="${imageId}"]`);
    cardBtns.forEach(btn => {
      btn.classList.toggle('liked', isLiked);
      btn.setAttribute('aria-label', `${isLiked ? 'Unlike' : 'Like'} image`);
      const svg = btn.querySelector('svg');
      if (svg) svg.setAttribute('fill', isLiked ? 'currentColor' : 'none');
    });

    // If lightbox is currently showing this image, sync lightbox like button
    if (activeVisibleItems[lightboxIndex] && activeVisibleItems[lightboxIndex].id === imageId) {
      updateLightboxLikeBtn(isLiked);
    }
  }

  function updateLightboxLikeBtn(isLiked) {
    if (!lightboxLikeBtn) return;
    lightboxLikeBtn.classList.toggle('liked', isLiked);
    lightboxLikeBtn.setAttribute('aria-label', `${isLiked ? 'Unlike' : 'Like'} image`);
    const svg = lightboxLikeBtn.querySelector('svg');
    if (svg) svg.setAttribute('fill', isLiked ? 'currentColor' : 'none');
  }

  // ------------------------------------------------------------------------
  // 9. Full-Screen Lightbox Engine
  // ------------------------------------------------------------------------
  function openLightbox(index) {
    if (activeVisibleItems.length === 0) return;

    // Constrain index
    lightboxIndex = index;
    if (lightboxIndex < 0) lightboxIndex = activeVisibleItems.length - 1;
    if (lightboxIndex >= activeVisibleItems.length) lightboxIndex = 0;

    const item = activeVisibleItems[lightboxIndex];

    // Show loader
    if (lightboxLoader) lightboxLoader.classList.add('active');
    if (lightboxImg) lightboxImg.classList.add('changing');

    // Preload image
    const tempImg = new Image();
    tempImg.src = item.fullUrl;
    tempImg.onload = () => {
      lightboxImg.src = item.fullUrl;
      lightboxImg.alt = item.alt;
      if (lightboxLoader) lightboxLoader.classList.remove('active');
      lightboxImg.classList.remove('changing');
    };

    // Populate Metadata
    if (lightboxCategoryTag) lightboxCategoryTag.textContent = item.category;
    if (lightboxCounter) lightboxCounter.textContent = `${lightboxIndex + 1} / ${activeVisibleItems.length}`;
    if (lightboxTitle) lightboxTitle.textContent = item.title;
    if (lightboxAuthor) lightboxAuthor.textContent = item.photographer;
    if (lightboxLocation) lightboxLocation.textContent = item.location;
    if (lightboxDownloadBtn) lightboxDownloadBtn.href = item.fullUrl;

    // Sync Like status
    updateLightboxLikeBtn(likedImages.has(item.id));

    // Show Modal
    lightboxModal.classList.add('active');
    lightboxModal.setAttribute('aria-hidden', 'false');

    // Prevent background scrolling
    document.body.style.overflow = 'hidden';

    // Set focus to close button for keyboard accessibility
    if (lightboxCloseBtn) lightboxCloseBtn.focus();
  }

  function closeLightbox() {
    lightboxModal.classList.remove('active');
    lightboxModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  /**
   * Navigate lightbox images sequentially with wrap-around looping
   * @param {number} direction - (+1 for Next, -1 for Previous)
   */
  function navigateLightbox(direction) {
    if (activeVisibleItems.length === 0) return;

    // Calculate new looped index
    let newIndex = (lightboxIndex + direction + activeVisibleItems.length) % activeVisibleItems.length;
    openLightbox(newIndex);
  }

  // ------------------------------------------------------------------------
  // 10. Event Listeners & Interaction Wiring
  // ------------------------------------------------------------------------
  function setupEventListeners() {
    // Theme Toggle
    if (themeToggleBtn) {
      themeToggleBtn.addEventListener('click', toggleTheme);
    }

    // Category Filter Buttons
    filterButtons.forEach(button => {
      button.addEventListener('click', () => {
        // Update Active Button State
        filterButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');

        // Update Filter Category State
        currentCategory = button.getAttribute('data-filter');

        // Trigger Filtering
        filterAndSearchGallery();
      });
    });

    // Search Input Handler (Debounce free instant feedback)
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        
        // Show/hide clear search button
        if (searchClearBtn) {
          searchClearBtn.classList.toggle('active', searchQuery.length > 0);
        }

        filterAndSearchGallery();
      });
    }

    // Clear Search Input Button
    if (searchClearBtn) {
      searchClearBtn.addEventListener('click', () => {
        if (searchInput) searchInput.value = '';
        searchQuery = '';
        searchClearBtn.classList.remove('active');
        filterAndSearchGallery();
        if (searchInput) searchInput.focus();
      });
    }

    // Reset Search in Empty State
    if (resetSearchBtn) {
      resetSearchBtn.addEventListener('click', () => {
        if (searchInput) searchInput.value = '';
        searchQuery = '';
        currentCategory = 'all';

        // Reset filter button UI
        filterButtons.forEach(btn => {
          btn.classList.toggle('active', btn.getAttribute('data-filter') === 'all');
        });

        if (searchClearBtn) searchClearBtn.classList.remove('active');
        filterAndSearchGallery();
      });
    }

    // Lightbox Controls
    if (lightboxCloseBtn) {
      lightboxCloseBtn.addEventListener('click', closeLightbox);
    }

    if (lightboxPrevBtn) {
      lightboxPrevBtn.addEventListener('click', () => navigateLightbox(-1));
    }

    if (lightboxNextBtn) {
      lightboxNextBtn.addEventListener('click', () => navigateLightbox(1));
    }

    // Lightbox Favorite Toggle
    if (lightboxLikeBtn) {
      lightboxLikeBtn.addEventListener('click', () => {
        const currentItem = activeVisibleItems[lightboxIndex];
        if (currentItem) {
          toggleLike(currentItem.id);
        }
      });
    }

    // Close lightbox on clicking dark backdrop overlay outside modal content
    if (lightboxModal) {
      lightboxModal.addEventListener('click', (e) => {
        if (e.target === lightboxModal || e.target.classList.contains('lightbox-body')) {
          closeLightbox();
        }
      });
    }

    // Keyboard Shortcuts (Escape, ArrowLeft, ArrowRight)
    document.addEventListener('keydown', (e) => {
      if (!lightboxModal.classList.contains('active')) return;

      switch (e.key) {
        case 'Escape':
          closeLightbox();
          break;
        case 'ArrowLeft':
          navigateLightbox(-1);
          break;
        case 'ArrowRight':
          navigateLightbox(1);
          break;
      }
    });

    // Touch Swipe Gestures for Mobile Lightbox Navigation
    setupSwipeGestures();
  }

  // ------------------------------------------------------------------------
  // 11. Touch Swipe Gesture Handler for Mobile Lightbox
  // ------------------------------------------------------------------------
  function setupSwipeGestures() {
    let touchStartX = 0;
    let touchEndX = 0;

    if (!lightboxModal) return;

    lightboxModal.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    lightboxModal.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
    }, { passive: true });

    function handleSwipe() {
      const swipeDistance = touchEndX - touchStartX;
      const minSwipeDistance = 50; // Minimum threshold in px

      if (swipeDistance > minSwipeDistance) {
        // Swiped Right -> Previous Image
        navigateLightbox(-1);
      } else if (swipeDistance < -minSwipeDistance) {
        // Swiped Left -> Next Image
        navigateLightbox(1);
      }
    }
  }

  // Initialize Application
  init();
});

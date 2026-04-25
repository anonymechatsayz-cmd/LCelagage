// --- 1. Enregistrement GSAP & ScrollTrigger ---
gsap.registerPlugin(ScrollTrigger);

// --- 2. Gestion de la Navbar ---
const navbar = document.getElementById('navbar');

// Définition des classes pour l'état actif (scrollé) et inactif (haut de page)
const activeClasses = ['bg-primary/95', 'shadow-xl', 'py-4', 'backdrop-blur-md'];
const inactiveClasses = ['bg-transparent', 'py-6'];

// On s'assure que l'état initial est correct
navbar.classList.add('bg-transparent');

gsap.to(navbar, {
  scrollTrigger: {
    trigger: "body",
    start: "80px top",
    end: "99999px",
    onEnter: () => {
      navbar.classList.remove(...inactiveClasses);
      navbar.classList.add(...activeClasses);
    },
    onLeaveBack: () => {
      navbar.classList.remove(...activeClasses);
      navbar.classList.add(...inactiveClasses);
    }
  }
});

// --- 3. Animations GSAP ---

// HERO ENTRANCE
gsap.fromTo(".reveal-hero", 
  { y: 30, autoAlpha: 0 },
  {
    y: 0,
    autoAlpha: 1,
    duration: 1.0, // Slightly longer for improved initial feel
    stagger: 0.15,
    ease: "power3.out", // Smoother ease
    delay: 0.2
  }
);

// SECTIONS FADE UP
// Changed start to top 85% for the 'Goldilocks' zone (not too early, not too late)
document.querySelectorAll('.reveal-scroll').forEach(section => {
  gsap.fromTo(section, 
    { y: 40, autoAlpha: 0 },
    {
      scrollTrigger: {
        trigger: section,
        start: "top 85%", 
        toggleActions: "play none none none"
      },
      y: 0,
      autoAlpha: 1,
      duration: 0.8, 
      ease: "power3.out" // More premium feel
    }
  );
});

// STAGGERED GRID ITEMS
document.querySelectorAll('.reveal-container').forEach(container => {
  const items = container.querySelectorAll('.reveal-scroll-item');
  if (items.length > 0) {
    gsap.fromTo(items, 
      { y: 40, autoAlpha: 0 },
      {
        scrollTrigger: {
          trigger: container,
          start: "top 120%",
          toggleActions: "play none none none"
        },
        y: 0,
        autoAlpha: 1,
        duration: 0.6,
        stagger: 0.1, 
        ease: "power3.out"
      }
    );
  }
});

// --- 4. Logique Slider Avant/Après (Optimized) ---
const slider = document.getElementById('before-after-slider');
const handle = document.getElementById('slider-handle');
const clipDiv = document.getElementById('before-image-clip');
const beforeImageWrapper = document.getElementById('before-image-wrapper');
let isDragging = false;

// Important: Sync inner image width to container width
// This prevents the 'squashed' image comparison bug
function syncSliderImageWidth() {
  if (slider && beforeImageWrapper) {
    const containerWidth = slider.offsetWidth;
    const innerImg = beforeImageWrapper.querySelector('img');
    if (innerImg) {
      innerImg.style.width = `${containerWidth}px`;
    }
  }
}

// Sync initially and on resize
window.addEventListener('resize', syncSliderImageWidth);
// Use setTimeout to ensure initial layout is complete
setTimeout(syncSliderImageWidth, 100);

// Use quickSetter for better performance on mousemove
const setHandleLeft = gsap.quickSetter(handle, "left", "%");
const setClipWidth = gsap.quickSetter(clipDiv, "width", "%");

function updateSlider(clientX) {
  const rect = slider.getBoundingClientRect();
  let x = clientX - rect.left;
  x = Math.max(0, Math.min(x, rect.width));
  const percentage = (x / rect.width) * 100;
  
  setHandleLeft(percentage);
  setClipWidth(percentage);
}

const handleMove = (e) => {
  if (!isDragging) return;
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  updateSlider(clientX);
};

if (slider) {
  slider.addEventListener('mousedown', () => isDragging = true);
  window.addEventListener('mouseup', () => isDragging = false);
  window.addEventListener('mousemove', handleMove);
  
  // Touch events
  slider.addEventListener('touchstart', (e) => {
    isDragging = true;
    handleMove(e); // Update immediately on touch start
  }, { passive: true });
  
  window.addEventListener('touchend', () => isDragging = false);
  window.addEventListener('touchmove', handleMove, { passive: true });
}

// --- 5. Navigation Smooth Scroll ---
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const targetId = this.getAttribute('href');
    const target = document.querySelector(targetId);
    if (target) {
      const headerOffset = 80;
      const elementPosition = target.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  });
});

const toTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
const logo = document.getElementById('logo');
const logoFooter = document.getElementById('logo-footer');
if (logo) logo.addEventListener('click', toTop);
if (logoFooter) logoFooter.addEventListener('click', toTop);

// --- 6. Parallax Animation for Section 4 (Gallery) ---
// We target the images inside the cards in the #realisations section
const galleryImages = gsap.utils.toArray("#realisations .reveal-scroll-item img");

galleryImages.forEach(img => {
  // Setup initial state: scale up to avoid edges showing during movement
  gsap.set(img, { scale: 1.2, transformOrigin: "center center" });
  
  gsap.to(img, {
    yPercent: 15, // Move image vertically as we scroll
    ease: "none",
    scrollTrigger: {
      trigger: img.parentElement, // Trigger based on the container visibility
      start: "top bottom",        // Start when container enters bottom of viewport
      end: "bottom top",          // End when container leaves top of viewport
      scrub: true                 // Smooth scrubbing effect linked to scrollbar
    }
  });
});

// Initialisation Icônes Lucide en toute sécurité (à la fin pour ne pas bloquer GSAP si une icône n'est pas reconnue)
try {
  lucide.createIcons();
} catch (error) {
  console.error("Erreur lors de l'initialisation des icônes Lucide :", error);
}
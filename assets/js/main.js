/**
 * MBM CLINIC — Interactive Digital Experience
 * Architecture adhering to Emil Kowalski & Taste Skill principles:
 * - Fluid spring micro-interactions
 * - Interruptible state transitions
 * - Accessible focus management
 * - Responsive mobile drawer & modal systems
 */

document.addEventListener('DOMContentLoaded', () => {
  initHeaderScroll();
  initMobileNav();
  initSpecialtiesShowcase();
  initTestimonialsCarousel();
  initBookingModal();
  initScrollSpy();
  initMagneticButtons();
});

/* ==========================================================================
   Magnetic Buttons (Apple-style Subtle Physical Feedback)
   ========================================================================== */
function initMagneticButtons() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const magneticTargets = document.querySelectorAll('.btn-primary, .btn-nav-cta, .btn-whatsapp-cta, .btn-whatsapp-pill');

  magneticTargets.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      
      // Keep pull subtle (max ~4-6px)
      btn.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });
}

/* ==========================================================================
   1. Header Scroll Physics
   ========================================================================== */
function initHeaderScroll() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const handleScroll = () => {
    if (window.scrollY > 30) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll(); // Initial check
}

/* ==========================================================================
   2. Mobile Drawer Navigation
   ========================================================================== */
function initMobileNav() {
  const toggleBtn = document.querySelector('.mobile-menu-btn');
  const drawer = document.querySelector('.mobile-drawer');
  const closeBtn = document.querySelector('.mobile-drawer-close');
  const backdrop = document.querySelector('.mobile-drawer-backdrop');
  const navLinks = document.querySelectorAll('.mobile-nav-link');

  if (!toggleBtn || !drawer) return;

  const openDrawer = () => {
    drawer.classList.add('open');
    toggleBtn.classList.add('open');
    toggleBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  };

  const closeDrawer = () => {
    drawer.classList.remove('open');
    toggleBtn.classList.remove('open');
    toggleBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  toggleBtn.addEventListener('click', () => {
    if (drawer.classList.contains('open')) {
      closeDrawer();
    } else {
      openDrawer();
    }
  });

  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  if (backdrop) backdrop.addEventListener('click', closeDrawer);

  navLinks.forEach(link => {
    link.addEventListener('click', closeDrawer);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('open')) {
      closeDrawer();
    }
  });
}

/* ==========================================================================
   3. Specialties Inline Expandable Showcase (Smooth Accordion / Tab)
   ========================================================================== */
function initSpecialtiesShowcase() {
  const specialtyButtons = document.querySelectorAll('.specialty-item');
  const specialtyPanels = document.querySelectorAll('.specialty-panel');

  if (!specialtyButtons.length || !specialtyPanels.length) return;

  function switchSpecialty(targetKey) {
    // 1. Update button states
    specialtyButtons.forEach(btn => {
      const isTarget = btn.getAttribute('data-specialty') === targetKey;
      btn.classList.toggle('active', isTarget);
      btn.setAttribute('aria-expanded', isTarget ? 'true' : 'false');
    });

    // 2. Crossfade panels smoothly with Emil Kowalski ease-out
    specialtyPanels.forEach(panel => {
      if (panel.getAttribute('data-panel') === targetKey) {
        panel.style.display = 'block';
        requestAnimationFrame(() => {
          panel.classList.add('active');
        });
      } else {
        panel.classList.remove('active');
        setTimeout(() => {
          if (!panel.classList.contains('active')) {
            panel.style.display = 'none';
          }
        }, 300);
      }
    });
  }

  specialtyButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const specKey = btn.getAttribute('data-specialty');
      if (specKey) switchSpecialty(specKey);
    });
  });
}

/* ==========================================================================
   4. Testimonials Interactive Carousel
   ========================================================================== */
function initTestimonialsCarousel() {
  const slides = document.querySelectorAll('.testimonial-slide');
  const dots = document.querySelectorAll('.carousel-dot');
  const prevBtn = document.getElementById('prev-testimonial');
  const nextBtn = document.getElementById('next-testimonial');

  if (!slides.length || !dots.length) return;

  let currentIndex = 0;
  let autoplayTimer = null;

  function showSlide(index) {
    slides.forEach((slide, i) => {
      const isActive = i === index;
      slide.classList.toggle('active', isActive);
      slide.setAttribute('aria-hidden', isActive ? 'false' : 'true');
    });
    dots.forEach((dot, i) => {
      const isActive = i === index;
      dot.classList.toggle('active', isActive);
      dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
    currentIndex = index;
  }

  function nextSlide() {
    const next = (currentIndex + 1) % slides.length;
    showSlide(next);
  }

  function prevSlide() {
    const prev = (currentIndex - 1 + slides.length) % slides.length;
    showSlide(prev);
  }

  nextBtn?.addEventListener('click', () => {
    nextSlide();
    resetAutoplay();
  });

  prevBtn?.addEventListener('click', () => {
    prevSlide();
    resetAutoplay();
  });

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      showSlide(i);
      resetAutoplay();
    });
  });

  function startAutoplay() {
    autoplayTimer = setInterval(nextSlide, 7000);
  }

  function resetAutoplay() {
    if (autoplayTimer) clearInterval(autoplayTimer);
    startAutoplay();
  }

  startAutoplay();
}

/* ==========================================================================
   5. Booking Appointment Modal & WhatsApp Integration
   ========================================================================== */
function openBookingModal(preselectedSpecialty = '') {
  const modalOverlay = document.getElementById('booking-modal');
  if (!modalOverlay) return;

  const select = document.getElementById('booking-specialty');
  if (select && preselectedSpecialty) {
    for (let i = 0; i < select.options.length; i++) {
      if (select.options[i].text.toLowerCase().includes(preselectedSpecialty.toLowerCase())) {
        select.selectedIndex = i;
        break;
      }
    }
  }

  modalOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function initBookingModal() {
  const modalOverlay = document.getElementById('booking-modal');
  const closeBtn = document.getElementById('close-booking-modal');
  const triggers = document.querySelectorAll('[data-open-booking]');
  const form = document.getElementById('appointment-form');

  if (!modalOverlay || !closeBtn) return;

  function closeModal() {
    modalOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  triggers.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const spec = btn.getAttribute('data-specialty') || '';
      openBookingModal(spec);
    });
  });

  closeBtn.addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay.classList.contains('open')) {
      closeModal();
    }
  });

  // Handle Form Submission -> WhatsApp Link
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('booking-name')?.value.trim();
      const phone = document.getElementById('booking-phone')?.value.trim();
      const specialty = document.getElementById('booking-specialty')?.value;
      const date = document.getElementById('booking-date')?.value;
      const notes = document.getElementById('booking-notes')?.value.trim();

      const message = `Hola MBM Clinic, deseo agendar una consulta:\n\n*Nombre:* ${name}\n*Teléfono:* ${phone}\n*Especialidad:* ${specialty}\n*Fecha deseada:* ${date}\n*Comentarios:* ${notes || 'Ninguno'}`;
      const encodedMsg = encodeURIComponent(message);
      const whatsappURL = `https://wa.me/5215664854431?text=${encodedMsg}`;

      closeModal();
      showToast('Redirigiendo a WhatsApp para confirmar tu cita...');
      
      setTimeout(() => {
        window.open(whatsappURL, '_blank', 'noopener,noreferrer');
      }, 700);
    });
  }
}

/* ==========================================================================
   6. Facilities Preview Lightbox
   ========================================================================== */
function initFacilityPreview() {
  const facilityCards = document.querySelectorAll('.facility-card');
  const lightboxOverlay = document.getElementById('facility-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const closeBtn = document.getElementById('close-facility-lightbox');

  if (!facilityCards.length || !lightboxOverlay || !lightboxImg) return;

  facilityCards.forEach(card => {
    card.addEventListener('click', () => {
      const img = card.querySelector('img');
      const caption = card.querySelector('.facility-caption')?.textContent || 'Instalaciones MBM Clinic';
      
      if (img) {
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
        if (lightboxTitle) lightboxTitle.textContent = caption;
        lightboxOverlay.classList.add('open');
        document.body.style.overflow = 'hidden';
      }
    });
  });

  const closeLightbox = () => {
    lightboxOverlay.classList.remove('open');
    document.body.style.overflow = '';
  };

  closeBtn?.addEventListener('click', closeLightbox);
  lightboxOverlay.addEventListener('click', (e) => {
    if (e.target === lightboxOverlay) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightboxOverlay.classList.contains('open')) {
      closeLightbox();
    }
  });
}

/* ==========================================================================
   7. Toast Notifications (Sonner Principles)
   ========================================================================== */
function showToast(message) {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#C5A059" stroke-width="2">
      <circle cx="12" cy="12" r="10"></circle>
      <polyline points="12 6 12 12 16 14"></polyline>
    </svg>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  // Trigger CSS transition
  requestAnimationFrame(() => {
    toast.classList.add('show');
  });

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

/* ==========================================================================
   8. ScrollSpy for Navigation Links
   ========================================================================== */
function initScrollSpy() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.desktop-nav .nav-link');

  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          const href = link.getAttribute('href');
          if (href === `#${id}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  }, {
    rootMargin: '-30% 0px -70% 0px'
  });

  sections.forEach(sec => observer.observe(sec));
}

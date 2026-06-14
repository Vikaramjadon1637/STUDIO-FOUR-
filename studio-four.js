/* ═══════════════════════════════════════════════
   VI'S HAIR STUDIO — Production JavaScript
   ═══════════════════════════════════════════════ */

'use strict';

/* ── GLOBALS ── */
let lenis;
let mouseX = 0, mouseY = 0;
let cursorX = 0, cursorY = 0;
let ringX = 0, ringY = 0;

/* ═══════════════════════════════════════════════
   LOADER
   ═══════════════════════════════════════════════ */
function initLoader() {
  const loader = document.getElementById('loader');
  const fill = document.getElementById('loaderFill');
  if (!loader || !fill) return;

  let progress = 0;
  const interval = setInterval(() => {
    progress += Math.random() * 15 + 5;
    if (progress >= 100) {
      progress = 100;
      clearInterval(interval);
      setTimeout(() => {
        loader.classList.add('hidden');
        initRevealAnimations();
        animateHeroEntrance();
      }, 400);
    }
    fill.style.width = Math.min(progress, 100) + '%';
  }, 80);
}

/* ═══════════════════════════════════════════════
   LENIS SMOOTH SCROLL
   ═══════════════════════════════════════════════ */
function initLenis() {
  if (typeof Lenis === 'undefined') return;

  lenis = new Lenis({
    duration: 1.4,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    direction: 'vertical',
    smooth: true,
    touchMultiplier: 2,
  });

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  // Sync with GSAP ScrollTrigger
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }
}

/* ═══════════════════════════════════════════════
   CUSTOM CURSOR
   ═══════════════════════════════════════════════ */
function initCursor() {
  const cursor = document.getElementById('cursor');
  const dot = cursor?.querySelector('.cursor-dot');
  const ring = cursor?.querySelector('.cursor-ring');

  if (!cursor || window.matchMedia('(hover: none)').matches) return;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.left = mouseX + 'px';
    dot.style.top = mouseY + 'px';
  });

  function animateCursor() {
    ringX += (mouseX - ringX) * 0.12;
    ringY += (mouseY - ringY) * 0.12;
    ring.style.left = ringX + 'px';
    ring.style.top = ringY + 'px';
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // Hover states
  document.querySelectorAll('a, button, .sg-item, .stylist-card, .dp-day, .time-slot, .rev-btn, .rev-dot').forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('hovering'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('hovering'));
  });
}

/* ═══════════════════════════════════════════════
   NAVIGATION
   ═══════════════════════════════════════════════ */
function initNav() {
  const nav = document.getElementById('nav');
  const hamburger = document.getElementById('navHamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  if (!nav) return;

  // Scroll class
  const onScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  // Hamburger
  hamburger?.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    mobileMenu?.classList.toggle('open');
    document.body.style.overflow = mobileMenu?.classList.contains('open') ? 'hidden' : '';
  });

  // Close mobile menu on link click
  document.querySelectorAll('.mm-link').forEach(link => {
    link.addEventListener('click', () => {
      hamburger?.classList.remove('open');
      mobileMenu?.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: -80, duration: 1.4 });
      } else {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

/* ═══════════════════════════════════════════════
   THREE.JS HERO CANVAS — FLOWING HAIR RIBBONS
   ═══════════════════════════════════════════════ */
function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(canvas.offsetWidth, canvas.offsetHeight);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, canvas.offsetWidth / canvas.offsetHeight, 0.1, 100);
  camera.position.z = 5;

  // Hair ribbon geometry
  const RIBBON_COUNT = window.innerWidth > 768 ? 80 : 35;
  const SEGMENT_COUNT = 40;
  const ribbons = [];

  const goldColor = new THREE.Color(0xC9A96E);
  const darkGold = new THREE.Color(0x8B7355);
  const cream = new THREE.Color(0xF5EDD6);

  for (let i = 0; i < RIBBON_COUNT; i++) {
    const points = [];
    const baseX = (Math.random() - 0.5) * 12;
    const baseY = (Math.random() - 0.5) * 8;
    const length = 2 + Math.random() * 3;
    const curve = Math.random() * 0.8 - 0.4;

    for (let j = 0; j <= SEGMENT_COUNT; j++) {
      const t = j / SEGMENT_COUNT;
      const x = baseX + Math.sin(t * Math.PI * 2 + curve) * 0.8;
      const y = baseY + t * length - length / 2;
      const z = (Math.random() - 0.5) * 2;
      points.push(new THREE.Vector3(x, y, z));
    }

    const curve3D = new THREE.CatmullRomCurve3(points);
    const tubeGeometry = new THREE.TubeGeometry(curve3D, SEGMENT_COUNT, 0.008 + Math.random() * 0.015, 4, false);

    const t = Math.random();
    const color = new THREE.Color().lerpColors(darkGold, goldColor, t);
    if (Math.random() > 0.7) color.copy(cream).multiplyScalar(0.6);

    const material = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.1 + Math.random() * 0.4,
    });

    const mesh = new THREE.Mesh(tubeGeometry, material);
    scene.add(mesh);

    ribbons.push({
      mesh,
      baseX,
      baseY,
      curve,
      length,
      speed: 0.0003 + Math.random() * 0.0008,
      phase: Math.random() * Math.PI * 2,
      amplitude: 0.1 + Math.random() * 0.3,
    });
  }

  // Mouse influence
  let targetMouseX = 0, targetMouseY = 0;
  let smoothMouseX = 0, smoothMouseY = 0;

  document.addEventListener('mousemove', (e) => {
    targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetMouseY = -(e.clientY / window.innerHeight - 0.5) * 2;
  });

  // Resize
  const onResize = () => {
    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  window.addEventListener('resize', onResize);

  // Animate
  let frame = 0;
  function animate() {
    requestAnimationFrame(animate);
    frame += 0.01;

    smoothMouseX += (targetMouseX - smoothMouseX) * 0.05;
    smoothMouseY += (targetMouseY - smoothMouseY) * 0.05;

    ribbons.forEach((r, i) => {
      const influence = smoothMouseX * 0.3;
      const yInfluence = smoothMouseY * 0.15;
      r.mesh.position.x = Math.sin(frame * r.speed * 100 + r.phase) * r.amplitude + influence;
      r.mesh.position.y = Math.cos(frame * r.speed * 80 + r.phase) * r.amplitude * 0.5 + yInfluence;
      r.mesh.rotation.z = Math.sin(frame * r.speed * 60 + r.phase) * 0.05 + smoothMouseX * 0.03;
    });

    // Gentle camera drift
    camera.position.x = smoothMouseX * 0.2;
    camera.position.y = smoothMouseY * 0.1;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
  }

  animate();
}

/* ═══════════════════════════════════════════════
   HERO ENTRANCE ANIMATION
   ═══════════════════════════════════════════════ */
function animateHeroEntrance() {
  if (typeof gsap === 'undefined') {
    // Fallback: just show everything
    document.querySelectorAll('.hero-eyebrow, .hero-title-line, .hero-sub, .hero-actions').forEach(el => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    return;
  }

  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  tl
    .to('.hero-eyebrow', { opacity: 1, y: 0, duration: 0.8, delay: 0.2 })
    .to('.hero-title-line', {
      y: '0%',
      opacity: 1,
      duration: 1.2,
      stagger: 0.15,
      ease: 'power4.out',
    }, '-=0.4')
    .to('.hero-sub', { opacity: 1, y: 0, duration: 0.9 }, '-=0.5')
    .to('.hero-actions', { opacity: 1, y: 0, duration: 0.8 }, '-=0.5');
}

/* ═══════════════════════════════════════════════
   SCROLL REVEAL ANIMATIONS
   ═══════════════════════════════════════════════ */
function initRevealAnimations() {
  // Simple IntersectionObserver fallback (used alongside GSAP ScrollTrigger)
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });

  document.querySelectorAll('.reveal-text, .reveal-img, .reveal-service').forEach(el => {
    revealObserver.observe(el);
  });

  // GSAP split text for .reveal-split
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);

    document.querySelectorAll('.reveal-split').forEach(el => {
      const text = el.innerHTML;
      const lines = text.split('<br>');
      el.innerHTML = lines.map(line =>
        `<span class="split-line" style="display:block;overflow:hidden"><span class="split-inner" style="display:block;transform:translateY(100%);opacity:0">${line}</span></span>`
      ).join('');

      ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        onEnter: () => {
          gsap.to(el.querySelectorAll('.split-inner'), {
            y: 0,
            opacity: 1,
            duration: 1.1,
            stagger: 0.12,
            ease: 'power4.out',
          });
        },
        once: true,
      });
    });

    // Parallax on service images
    document.querySelectorAll('.service-img img').forEach(img => {
      gsap.to(img, {
        yPercent: -10,
        ease: 'none',
        scrollTrigger: {
          trigger: img,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
    });

    // Counter animation
    document.querySelectorAll('.counter').forEach(el => {
      const target = parseInt(el.dataset.target);
      ScrollTrigger.create({
        trigger: el,
        start: 'top 80%',
        onEnter: () => {
          gsap.to({ val: 0 }, {
            val: target,
            duration: 2,
            ease: 'power2.out',
            onUpdate: function () {
              el.textContent = Math.round(this.targets()[0].val);
            },
          });
        },
        once: true,
      });
    });
  }
}

/* ═══════════════════════════════════════════════
   MAGNETIC BUTTONS
   ═══════════════════════════════════════════════ */
function initMagnetic() {
  if (window.matchMedia('(hover: none)').matches) return;

  document.querySelectorAll('.magnetic').forEach(el => {
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const dx = e.clientX - (rect.left + rect.width / 2);
      const dy = e.clientY - (rect.top + rect.height / 2);
      el.style.transform = `translate(${dx * 0.25}px, ${dy * 0.25}px)`;
    });

    el.addEventListener('mouseleave', () => {
      el.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
      el.style.transform = 'translate(0, 0)';
      setTimeout(() => { el.style.transition = ''; }, 500);
    });
  });
}

/* ═══════════════════════════════════════════════
   MARQUEE
   ═══════════════════════════════════════════════ */
function initMarquee() {
  // Already CSS-animated; JS handles pause-on-hover
  const marquee = document.querySelector('.marquee-inner');
  if (!marquee) return;
  marquee.addEventListener('mouseenter', () => marquee.style.animationPlayState = 'paused');
  marquee.addEventListener('mouseleave', () => marquee.style.animationPlayState = 'running');
}

/* ═══════════════════════════════════════════════
   REVIEW SLIDER
   ═══════════════════════════════════════════════ */
function initReviewSlider() {
  const track = document.getElementById('reviewsTrack');
  const prevBtn = document.getElementById('revPrev');
  const nextBtn = document.getElementById('revNext');
  const dotsContainer = document.getElementById('revDots');

  if (!track) return;

  const cards = track.querySelectorAll('.review-card');
  let current = 0;
  let autoInterval;

  // Build dots
  cards.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'rev-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Review ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsContainer?.appendChild(dot);
  });

  function goTo(index) {
    current = index;
    const cardWidth = cards[0].offsetWidth + 24; // gap = 1.5rem = 24px
    track.style.transform = `translateX(-${current * cardWidth}px)`;

    document.querySelectorAll('.rev-dot').forEach((d, i) => {
      d.classList.toggle('active', i === current);
    });
  }

  function next() { goTo((current + 1) % cards.length); }
  function prev() { goTo((current - 1 + cards.length) % cards.length); }

  nextBtn?.addEventListener('click', next);
  prevBtn?.addEventListener('click', prev);

  // Auto-advance
  autoInterval = setInterval(next, 5000);
  track.parentElement?.addEventListener('mouseenter', () => clearInterval(autoInterval));
  track.parentElement?.addEventListener('mouseleave', () => { autoInterval = setInterval(next, 5000); });

  // Touch/swipe
  let touchStartX = 0;
  track.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', (e) => {
    const delta = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(delta) > 50) delta > 0 ? next() : prev();
  });

  window.addEventListener('resize', () => goTo(current));
}

/* ═══════════════════════════════════════════════
   BOOKING WIZARD
   ═══════════════════════════════════════════════ */
const bookingState = {
  service: null,
  stylist: null,
  date: null,
  time: null,
  name: '',
  phone: '',
  email: '',
  notes: '',
};

let currentStep = 1;

function goStep(step) {
  document.getElementById(`step${currentStep}`)?.classList.remove('active');
  document.getElementById(`step${step}`)?.classList.add('active');
  currentStep = step;
  updateWizardProgress();

  // Render dynamic step content
  if (step === 3) renderDatePicker();
  if (step === 4) renderTimeSlots();
}

function updateWizardProgress() {
  const fill = document.getElementById('wizardFill');
  const labels = document.querySelectorAll('.wsl');

  const pct = (currentStep / 5) * 100;
  if (fill) fill.style.width = pct + '%';

  labels.forEach((l, i) => {
    l.classList.toggle('active', i + 1 <= currentStep);
  });
}

// Step 1: Service selection
document.querySelectorAll('.sg-item').forEach(item => {
  item.addEventListener('click', () => {
    document.querySelectorAll('.sg-item').forEach(el => el.classList.remove('selected'));
    item.classList.add('selected');
    bookingState.service = item.dataset.service;
    const btn = document.getElementById('next1');
    if (btn) btn.disabled = false;
  });
});

document.getElementById('next1')?.addEventListener('click', () => {
  if (bookingState.service) goStep(2);
});

// Step 2: Stylist selection
document.querySelectorAll('.stylist-card').forEach(card => {
  card.addEventListener('click', () => {
    document.querySelectorAll('.stylist-card').forEach(el => el.classList.remove('selected'));
    card.classList.add('selected');
    bookingState.stylist = card.dataset.stylist;
    const btn = document.getElementById('next2');
    if (btn) btn.disabled = false;
  });
});

document.getElementById('next2')?.addEventListener('click', () => {
  if (bookingState.stylist) goStep(3);
});

// Step 3: Date picker
function renderDatePicker() {
  const container = document.getElementById('datePicker');
  if (!container || container.querySelector('.dp-month-nav')) return;

  let viewDate = new Date();
  viewDate.setDate(1);

  function render() {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'];
    const dayNames = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    container.innerHTML = `
      <div class="dp-month-nav">
        <button class="dp-nav-btn" id="dpPrev">‹</button>
        <div class="dp-month-title">${monthNames[month]} ${year}</div>
        <button class="dp-nav-btn" id="dpNext">›</button>
      </div>
      <div class="dp-grid">
        ${dayNames.map(d => `<div class="dp-day-label">${d}</div>`).join('')}
        ${Array.from({ length: firstDay }, () => '<div class="dp-day empty"></div>').join('')}
        ${Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1;
          const date = new Date(year, month, day);
          const isPast = date < today;
          const isSunday = date.getDay() === 0;
          const isToday = date.toDateString() === today.toDateString();
          const isSelected = bookingState.date && date.toDateString() === bookingState.date.toDateString();
          const classes = ['dp-day',
            isPast ? 'disabled' : '',
            isToday ? 'today' : '',
            isSelected ? 'selected' : '',
          ].filter(Boolean).join(' ');
          return `<div class="${classes}" data-date="${date.toISOString()}">${day}</div>`;
        }).join('')}
      </div>
    `;

    document.getElementById('dpPrev')?.addEventListener('click', () => {
      viewDate.setMonth(viewDate.getMonth() - 1);
      if (viewDate < new Date(new Date().getFullYear(), new Date().getMonth(), 1)) {
        viewDate = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
      }
      render();
    });

    document.getElementById('dpNext')?.addEventListener('click', () => {
      viewDate.setMonth(viewDate.getMonth() + 1);
      render();
    });

    container.querySelectorAll('.dp-day:not(.disabled):not(.empty)').forEach(day => {
      day.addEventListener('click', () => {
        bookingState.date = new Date(day.dataset.date);
        const btn = document.getElementById('next3');
        if (btn) btn.disabled = false;
        render();
      });
    });
  }

  render();
}

document.getElementById('next3')?.addEventListener('click', () => {
  if (bookingState.date) goStep(4);
});

// Step 4: Time slots
function renderTimeSlots() {
  const grid = document.getElementById('timeGrid');
  if (!grid || grid.children.length > 0) return;

  const slots = ['9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
    '12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM', '2:00 PM', '2:30 PM',
    '3:00 PM', '3:30 PM', '4:00 PM', '4:30 PM', '5:00 PM', '5:30 PM',
    '6:00 PM', '6:30 PM', '7:00 PM'];

  // Randomly "book" a few slots for realism
  const bookedIndices = new Set([2, 5, 9, 14, 17]);

  grid.innerHTML = slots.map((slot, i) => {
    const isBooked = bookedIndices.has(i);
    return `<div class="time-slot${isBooked ? ' booked' : ''}" data-time="${slot}">${slot}</div>`;
  }).join('');

  grid.querySelectorAll('.time-slot:not(.booked)').forEach(slot => {
    slot.addEventListener('click', () => {
      grid.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
      slot.classList.add('selected');
      bookingState.time = slot.dataset.time;
      const btn = document.getElementById('next4');
      if (btn) btn.disabled = false;
    });
  });
}

document.getElementById('next4')?.addEventListener('click', () => {
  if (bookingState.time) goStep(5);
});

// Step 5: Confirmation
document.getElementById('next5')?.addEventListener('click', () => {
  const name = document.getElementById('bookName')?.value?.trim();
  const phone = document.getElementById('bookPhone')?.value?.trim();
  const email = document.getElementById('bookEmail')?.value?.trim();

  if (!name || !phone || !email) {
    alert('Please fill in your name, phone, and email to continue.');
    return;
  }

  bookingState.name = name;
  bookingState.phone = phone;
  bookingState.email = email;
  bookingState.notes = document.getElementById('bookNotes')?.value?.trim() || '';

  submitBooking();
});

function submitBooking() {
  const bookingId = 'SF4-' + Date.now().toString(36).toUpperCase();
  const dateStr = bookingState.date?.toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  // Store locally
  const bookings = JSON.parse(localStorage.getItem('studiofourBookings') || '[]');
  bookings.push({ ...bookingState, id: bookingId, createdAt: new Date().toISOString() });
  localStorage.setItem('studiofourBookings', JSON.stringify(bookings));

  // Show confirmation panel
  document.getElementById(`step5`)?.classList.remove('active');
  document.getElementById('stepConfirm')?.classList.add('active');
  currentStep = 6;

  const details = document.getElementById('confirmDetails');
  if (details) {
    details.innerHTML = `
      <strong>Service:</strong> ${bookingState.service}<br />
      <strong>Stylist:</strong> ${bookingState.stylist}<br />
      <strong>Date:</strong> ${dateStr}<br />
      <strong>Time:</strong> ${bookingState.time}<br />
      <strong>Name:</strong> ${bookingState.name}
    `;
  }

  const idEl = document.getElementById('confirmId');
  if (idEl) idEl.textContent = `Booking Reference: ${bookingId}`;

  const waBtn = document.getElementById('confirmWhatsapp');
  if (waBtn) waBtn.href = 'tel:+15306000088';

  // Scroll to confirmation
  setTimeout(() => {
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
  }, 100);
}

function resetBooking() {
  bookingState.service = null;
  bookingState.stylist = null;
  bookingState.date = null;
  bookingState.time = null;
  bookingState.name = '';
  bookingState.phone = '';
  bookingState.email = '';
  bookingState.notes = '';

  document.getElementById('stepConfirm')?.classList.remove('active');

  // Reset service selections
  document.querySelectorAll('.sg-item, .stylist-card').forEach(el => el.classList.remove('selected'));
  document.querySelectorAll('#bookName, #bookPhone, #bookEmail, #bookNotes').forEach(el => {
    if (el) el.value = '';
  });
  document.getElementById('timeGrid').innerHTML = '';
  document.getElementById('datePicker').innerHTML = '';

  const btns = ['next1', 'next2', 'next3', 'next4'];
  btns.forEach(id => {
    const btn = document.getElementById(id);
    if (btn) btn.disabled = true;
  });

  goStep(1);
}

/* ═══════════════════════════════════════════════
   WHATSAPP FAB ANIMATION
   ═══════════════════════════════════════════════ */
function initWaFab() {
  const fab = document.getElementById('waFab');
  if (!fab) return;

  // Entrance animation
  setTimeout(() => {
    fab.style.transform = 'translateY(0)';
    fab.style.opacity = '1';
  }, 3000);

  fab.style.transform = 'translateY(20px)';
  fab.style.opacity = '0';
  fab.style.transition = 'transform 0.6s cubic-bezier(0.16,1,0.3,1), opacity 0.6s, box-shadow 0.3s';
}

/* ═══════════════════════════════════════════════
   INIT
   ═══════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initLoader();
  initCursor();
  initNav();
  initLenis();
  initHeroCanvas();
  initMagnetic();
  initMarquee();
  initReviewSlider();
  initWaFab();
  updateWizardProgress();
});

/* ── Performance: defer non-critical tasks ── */
window.addEventListener('load', () => {
  // Preload hero images
  const heroImgs = [
    'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=900',
    'https://images.unsplash.com/photo-1562322140-8baeececf3df?w=900',
  ];
  heroImgs.forEach(src => { new Image().src = src; });
});

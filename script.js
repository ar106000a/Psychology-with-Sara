/* ─────────────────────────────────────────────
   PSYCHOLOGY WITH SARA — script.js
   GSAP + ScrollTrigger animations
   ─────────────────────────────────────────── */

// ── GSAP REGISTRATION ──
gsap.registerPlugin(ScrollTrigger, TextPlugin);

// ── UTILITY ──
const $ = (selector, ctx = document) => ctx.querySelector(selector);
const $$ = (selector, ctx = document) => [...ctx.querySelectorAll(selector)];

// ─────────────────────────────────────────────
// 1. CUSTOM CURSOR
// ─────────────────────────────────────────────
(function initCursor() {
  const cursor = $('#cursor');
  const follower = $('#cursor-follower');
  if (!cursor || !follower) return;

  let mouseX = 0, mouseY = 0;
  let followerX = 0, followerY = 0;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    gsap.to(cursor, { x: mouseX, y: mouseY, duration: 0.1, ease: 'power2.out' });
  });

  function animateFollower() {
    followerX += (mouseX - followerX) * 0.12;
    followerY += (mouseY - followerY) * 0.12;
    gsap.set(follower, { x: followerX, y: followerY });
    requestAnimationFrame(animateFollower);
  }
  animateFollower();

  // Hover effect on interactive elements
  const interactables = $$('a, button, .service-card, .faq-item__q, input, select, textarea, .dot');
  interactables.forEach(el => {
    el.addEventListener('mouseenter', () => {
      gsap.to(cursor, { scale: 2, duration: 0.3, ease: 'back.out(2)' });
      gsap.to(follower, { scale: 1.6, opacity: 0.3, duration: 0.4, ease: 'back.out(2)' });
    });
    el.addEventListener('mouseleave', () => {
      gsap.to(cursor, { scale: 1, duration: 0.3, ease: 'back.out(2)' });
      gsap.to(follower, { scale: 1, opacity: 0.6, duration: 0.4, ease: 'back.out(2)' });
    });
  });
})();

// ─────────────────────────────────────────────
// 2. NAV SCROLL BEHAVIOR
// ─────────────────────────────────────────────
(function initNav() {
  const nav = $('#nav');
  ScrollTrigger.create({
    start: 'top -80px',
    onEnter: () => nav.classList.add('scrolled'),
    onLeaveBack: () => nav.classList.remove('scrolled'),
  });

  // Smooth scroll for nav links
  $$('.nav__link, .mobile-menu ul a, .footer__links ul a').forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        const target = $(href);
        if (target) {
          gsap.to(window, {
            duration: 1.2,
            scrollTo: { y: target, offsetY: 80 },
            ease: 'power3.inOut',
          });
          // Close mobile menu if open
          $('#mobile-menu')?.classList.remove('open');
        }
      }
    });
  });

  // Hamburger
  $('#hamburger')?.addEventListener('click', () => $('#mobile-menu')?.classList.add('open'));
  $('#mobile-close')?.addEventListener('click', () => $('#mobile-menu')?.classList.remove('open'));
})();

// Register ScrollTo plugin lazily (fallback if not loaded)
if (!gsap.plugins?.scrollTo) {
  gsap.registerPlugin({
    name: 'scrollTo',
    init(target, value) {
      if (target === window) {
        window.scrollTo({ top: typeof value === 'object' ? value.y?.getBoundingClientRect().top + window.scrollY - (value.offsetY || 0) : value, behavior: 'smooth' });
      }
    }
  });
}

// ─────────────────────────────────────────────
// 3. HERO ENTRANCE ANIMATIONS
// ─────────────────────────────────────────────
(function initHeroAnimations() {
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  // Badge
  tl.to('#hero-badge', { opacity: 1, y: 0, duration: 0.8, delay: 0.2 }, 'start');

  // Title lines — split by lines
  const titleLines = $$('.hero__title-line');
  titleLines.forEach((line, i) => {
    // Wrap text in inner span for clip reveal
    const text = line.innerHTML;
    line.innerHTML = `<span class="line-inner" style="display:inline-block">${text}</span>`;
  });

  tl.from('.hero__title .line-inner', {
    y: 80,
    opacity: 0,
    stagger: 0.15,
    duration: 1,
    ease: 'power4.out',
  }, 'start+=0.3');

  tl.to('#hero-subtitle', { opacity: 1, y: 0, duration: 0.8 }, 'start+=0.8');
  tl.to('#hero-actions',  { opacity: 1, y: 0, duration: 0.8 }, 'start+=1');
  tl.to('#hero-stats',    { opacity: 1, y: 0, duration: 0.8 }, 'start+=1.1');
  tl.to('#hero-image',    { opacity: 1, x: 0, duration: 1, ease: 'power3.out' }, 'start+=0.5');
  tl.to('#float-card-1',  { opacity: 1, x: 0, duration: 0.7, ease: 'back.out(1.5)' }, 'start+=1.2');
  tl.to('#float-card-2',  { opacity: 1, x: 0, duration: 0.7, ease: 'back.out(1.5)' }, 'start+=1.4');
  tl.to('#scroll-cue',    { opacity: 1, duration: 1 }, 'start+=1.8');

  // Init hidden states
  gsap.set('#hero-badge', { opacity: 0, y: 20 });
  gsap.set('#hero-subtitle', { opacity: 0, y: 30 });
  gsap.set('#hero-actions', { opacity: 0, y: 30 });
  gsap.set('#hero-stats', { opacity: 0, y: 30 });
  gsap.set('#hero-image', { opacity: 0, x: 60 });
  gsap.set('#float-card-1', { opacity: 0, x: -40 });
  gsap.set('#float-card-2', { opacity: 0, x: 40 });
  gsap.set('#scroll-cue', { opacity: 0 });
})();

// ─────────────────────────────────────────────
// 4. COUNTER ANIMATION (stats)
// ─────────────────────────────────────────────
(function initCounters() {
  $$('[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count);
    ScrollTrigger.create({
      trigger: el,
      start: 'top 80%',
      once: true,
      onEnter: () => {
        gsap.to({ val: 0 }, {
          val: target,
          duration: 2,
          ease: 'power2.out',
          onUpdate() { el.textContent = Math.round(this.targets()[0].val); }
        });
      }
    });
  });
})();

// ─────────────────────────────────────────────
// 5. SCROLL-TRIGGERED REVEAL ANIMATIONS
// ─────────────────────────────────────────────
(function initScrollReveals() {
  // Generic reveal-up
  $$('.reveal-up').forEach(el => {
    gsap.fromTo(el,
      { opacity: 0, y: 60 },
      {
        opacity: 1, y: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 82%',
          once: true,
        }
      }
    );
  });

  // Reveal from left
  $$('.reveal-left').forEach(el => {
    gsap.fromTo(el,
      { opacity: 0, x: -70 },
      {
        opacity: 1, x: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 80%',
          once: true,
        }
      }
    );
  });

  // Reveal from right
  $$('.reveal-right').forEach(el => {
    gsap.fromTo(el,
      { opacity: 0, x: 70 },
      {
        opacity: 1, x: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 80%',
          once: true,
        }
      }
    );
  });
})();

// ─────────────────────────────────────────────
// 6. SERVICE CARDS — STAGGER
// ─────────────────────────────────────────────
(function initServiceCards() {
  gsap.fromTo('.service-card',
    { opacity: 0, y: 50, scale: 0.96 },
    {
      opacity: 1, y: 0, scale: 1,
      duration: 0.7,
      ease: 'power3.out',
      stagger: { amount: 0.6, from: 'start' },
      scrollTrigger: {
        trigger: '.services__grid',
        start: 'top 78%',
        once: true,
      }
    }
  );
})();

// ─────────────────────────────────────────────
// 7. PARALLAX ON HERO IMAGE (scroll-based)
// ─────────────────────────────────────────────
(function initParallax() {
  gsap.to('#hero-image', {
    y: -80,
    ease: 'none',
    scrollTrigger: {
      trigger: '#hero',
      start: 'top top',
      end: 'bottom top',
      scrub: 1.5,
    }
  });

  // Orbs parallax
  gsap.to('.orb--1', {
    y: -120, x: 40,
    ease: 'none',
    scrollTrigger: {
      trigger: 'body',
      start: 'top top',
      end: 'bottom bottom',
      scrub: 2,
    }
  });

  gsap.to('.orb--2', {
    y: 100, x: -60,
    ease: 'none',
    scrollTrigger: {
      trigger: 'body',
      start: 'top top',
      end: 'bottom bottom',
      scrub: 3,
    }
  });

  gsap.to('.orb--3', {
    y: -80,
    ease: 'none',
    scrollTrigger: {
      trigger: 'body',
      start: 'top top',
      end: 'bottom bottom',
      scrub: 2.5,
    }
  });
})();

// ─────────────────────────────────────────────
// 8. FLOATING CARDS — GSAP LOOP
// ─────────────────────────────────────────────
(function initFloatingCards() {
  gsap.to('#float-card-1', {
    y: -12,
    duration: 3,
    yoyo: true,
    repeat: -1,
    ease: 'sine.inOut',
  });
  gsap.to('#float-card-2', {
    y: 10,
    duration: 3.5,
    yoyo: true,
    repeat: -1,
    ease: 'sine.inOut',
    delay: 0.8,
  });
})();

// ─────────────────────────────────────────────
// 9. ABOUT SECTION — SECTION COLOR SHIFT ON SCROLL
// ─────────────────────────────────────────────
(function initSectionThemes() {
  // Pin section eyebrows with a subtle scale
  $$('.section-eyebrow').forEach(el => {
    gsap.fromTo(el,
      { opacity: 0, letterSpacing: '0.4em' },
      {
        opacity: 1,
        letterSpacing: '0.2em',
        duration: 0.8,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          once: true,
        }
      }
    );
  });
})();

// ─────────────────────────────────────────────
// 10. APPROACH MODALITIES — STAGGER ENTRANCE
// ─────────────────────────────────────────────
(function initModalities() {
  gsap.fromTo('.modality',
    { opacity: 0, scale: 0.7, rotateZ: -8 },
    {
      opacity: 1, scale: 1, rotateZ: 0,
      duration: 0.6,
      ease: 'back.out(2)',
      stagger: 0.1,
      scrollTrigger: {
        trigger: '.approach__modalities',
        start: 'top 75%',
        once: true,
      }
    }
  );
})();

// ─────────────────────────────────────────────
// 11. APPROACH STEPS — SCROLL REVEAL WITH LINE DRAW
// ─────────────────────────────────────────────
(function initApproachSteps() {
  gsap.fromTo('.approach__step',
    { opacity: 0, x: -40 },
    {
      opacity: 1, x: 0,
      duration: 0.7,
      ease: 'power3.out',
      stagger: 0.2,
      scrollTrigger: {
        trigger: '.approach__steps',
        start: 'top 78%',
        once: true,
      }
    }
  );
})();

// ─────────────────────────────────────────────
// 12. TESTIMONIALS CAROUSEL
// ─────────────────────────────────────────────
(function initTestimonials() {
  const cards = $$('.testimonial-card');
  const dots  = $$('.dot');
  let current = 0;
  let autoplay;

  function showCard(index) {
    cards.forEach((card, i) => {
      card.classList.toggle('active', i === index);
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle('dot--active', i === index);
    });

    // Animate in
    const activeCard = cards[index];
    gsap.fromTo(activeCard,
      { opacity: 0, x: 40, scale: 0.97 },
      { opacity: 1, x: 0, scale: 1, duration: 0.6, ease: 'power3.out' }
    );

    current = index;
  }

  function next() {
    showCard((current + 1) % cards.length);
  }

  // Init
  showCard(0);
  autoplay = setInterval(next, 5000);

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      clearInterval(autoplay);
      showCard(i);
      autoplay = setInterval(next, 5000);
    });
  });
})();

// ─────────────────────────────────────────────
// 13. FAQ ACCORDION
// ─────────────────────────────────────────────
(function initFAQ() {
  $$('.faq-item__q').forEach(btn => {
    btn.addEventListener('click', () => {
      const isOpen = btn.getAttribute('aria-expanded') === 'true';
      const answer = btn.nextElementSibling;

      // Close all
      $$('.faq-item__q').forEach(b => {
        b.setAttribute('aria-expanded', 'false');
        b.nextElementSibling?.classList.remove('open');
      });

      if (!isOpen) {
        btn.setAttribute('aria-expanded', 'true');
        answer.classList.add('open');
        // Animate
        gsap.from(answer.querySelector('p'), {
          y: -10,
          opacity: 0,
          duration: 0.4,
          ease: 'power2.out',
        });
      }
    });
  });
})();

// ─────────────────────────────────────────────
// 14. CONTACT FORM
// ─────────────────────────────────────────────
(function initForm() {
  const form   = $('#contact-form');
  const submit = $('#form-submit');
  if (!form || !submit) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Button animation
    const originalHTML = submit.innerHTML;
    gsap.to(submit, { scale: 0.96, duration: 0.1, yoyo: true, repeat: 1 });

    submit.innerHTML = '<span>Sending…</span>';
    submit.disabled = true;

    setTimeout(() => {
      submit.innerHTML = '<span>✓ Message Sent!</span>';
      gsap.to(submit, { background: 'linear-gradient(135deg, #4A7560, #2d5242)', duration: 0.5 });

      // Reset after 3s
      setTimeout(() => {
        submit.innerHTML = originalHTML;
        submit.disabled = false;
        gsap.to(submit, { background: 'linear-gradient(135deg, #7A9E87, #4A7560)', duration: 0.5 });
        form.reset();
      }, 3000);
    }, 1500);
  });

  // Input focus animations
  $$('.form-group input, .form-group select, .form-group textarea').forEach(input => {
    input.addEventListener('focus', () => {
      gsap.to(input.parentElement, { y: -2, duration: 0.3, ease: 'power2.out' });
    });
    input.addEventListener('blur', () => {
      gsap.to(input.parentElement, { y: 0, duration: 0.3, ease: 'power2.out' });
    });
  });
})();

// ─────────────────────────────────────────────
// 15. CREDENTIALS CARD HOVER (stagger reveal)
// ─────────────────────────────────────────────
(function initCredentials() {
  gsap.fromTo('.credential',
    { opacity: 0, x: -30 },
    {
      opacity: 1, x: 0,
      duration: 0.6,
      ease: 'power3.out',
      stagger: 0.15,
      scrollTrigger: {
        trigger: '.about__credentials',
        start: 'top 82%',
        once: true,
      }
    }
  );
})();

// ─────────────────────────────────────────────
// 16. FOOTER LINKS — STAGGER
// ─────────────────────────────────────────────
(function initFooter() {
  gsap.fromTo('.footer__grid > *',
    { opacity: 0, y: 30 },
    {
      opacity: 1, y: 0,
      duration: 0.7,
      ease: 'power3.out',
      stagger: 0.12,
      scrollTrigger: {
        trigger: '.footer__grid',
        start: 'top 88%',
        once: true,
      }
    }
  );
})();

// ─────────────────────────────────────────────
// 17. MARQUEE STRIP — speed up on scroll
// ─────────────────────────────────────────────
(function initMarquee() {
  const track = $('.marquee-track');
  if (!track) return;

  let speed = 25;

  ScrollTrigger.create({
    trigger: '.marquee-strip',
    onEnter:     () => { track.style.animationDuration = '14s'; },
    onLeave:     () => { track.style.animationDuration = '25s'; },
    onEnterBack: () => { track.style.animationDuration = '14s'; },
    onLeaveBack: () => { track.style.animationDuration = '25s'; },
  });
})();

// ─────────────────────────────────────────────
// 18. PINNED SECTION TITLE (about)
// ─────────────────────────────────────────────
(function initAboutParallax() {
  if (window.innerWidth > 1024) {
    gsap.to('.about__image', {
      y: -50,
      ease: 'none',
      scrollTrigger: {
        trigger: '.about',
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1.5,
      }
    });
  }
})();

// ─────────────────────────────────────────────
// 19. GSAP SCROLL PROGRESS INDICATOR
// ─────────────────────────────────────────────
(function initProgressBar() {
  const bar = document.createElement('div');
  bar.id = 'scroll-progress';
  bar.style.cssText = `
    position: fixed;
    top: 0; left: 0;
    height: 3px;
    background: linear-gradient(90deg, #7A9E87, #C9C0D9);
    z-index: 9999;
    width: 0%;
    transition: width 0.1s linear;
    pointer-events: none;
  `;
  document.body.appendChild(bar);

  gsap.to(bar, {
    width: '100%',
    ease: 'none',
    scrollTrigger: {
      trigger: document.documentElement,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.3,
      onUpdate: (self) => {
        bar.style.width = (self.progress * 100) + '%';
      }
    }
  });
})();

// ─────────────────────────────────────────────
// 20. REFRESH SCROLL TRIGGER ON RESIZE
// ─────────────────────────────────────────────
window.addEventListener('resize', () => {
  ScrollTrigger.refresh();
});

// Smooth scrollTo fallback
window.__smoothScrollTo = function(target, offset = 80) {
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top, behavior: 'smooth' });
};

// CTA buttons that aren't nav links
$$('.btn[href^="#"]').forEach(btn => {
  btn.addEventListener('click', (e) => {
    const href = btn.getAttribute('href');
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

console.log('✦ Psychology with Sara — animations loaded');

document.addEventListener('DOMContentLoaded', () => {
  // 1. Navbar dynamique au scroll
  const navbar = document.querySelector('.navbar');
  const handleNavbar = () => {
    if (navbar) {
      navbar.classList.toggle('scrolled', window.scrollY > 24);
    }
  };
  handleNavbar();
  window.addEventListener('scroll', handleNavbar, { passive: true });

  // 2. Menu mobile (Burger)
  const burger = document.getElementById('burger');
  const drawer = document.getElementById('drawer');
  if (burger && drawer) {
    burger.addEventListener('click', () => {
      const isOpen = drawer.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(isOpen));
      drawer.setAttribute('aria-hidden', String(!isOpen));
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        drawer.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        drawer.setAttribute('aria-hidden', 'true');
      });
    });
  }

  // 3. Révélation fluide des blocs au scroll (IntersectionObserver)
  const revealElements = document.querySelectorAll('.reveal-scroll');
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
  );
  revealElements.forEach((el) => observer.observe(el));

  // 4. Envoi réel du formulaire vers Google Sheets + Gmail
  const form = document.getElementById('contactForm');
  const statusEl = document.getElementById('formStatus');
  const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwL1DSSa_FFSlB-V5Va9P53T-vNlbRSYAXAfIVjJ_i2Nr4lwxyvu6mSHPDMZnzyIMEH6Q/exec';

  if (form && statusEl) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');
      const nom = form.nom.value.trim();
      const email = form.email.value.trim();
      const besoin = form.besoin.options[form.besoin.selectedIndex].text;
      const message = form.message.value.trim();

      if (!nom || !email || !email.includes('@')) {
        statusEl.style.color = '#C0392B';
        statusEl.textContent = 'Merci d’indiquer votre nom et une adresse e-mail valide.';
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Envoi en cours...';
      statusEl.style.color = '#5E5D5A';
      statusEl.textContent = '';

      try {
        await fetch(SCRIPT_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nom, email, besoin, message })
        });

        statusEl.style.color = '#466118';
        statusEl.textContent = `Merci ${nom} ! Votre demande est enregistrée (un e-mail de confirmation vient de vous être envoyé).`;
        form.reset();
      } catch (error) {
        statusEl.style.color = '#C0392B';
        statusEl.textContent = 'Une erreur est survenue. Écrivez-nous directement à contact@lorano.fr.';
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Envoyer ma demande';
      }
    });
  }

  // 5. Animation autonome continue des formes 3D
  const floatGroups = document.querySelectorAll(
    '.anim-float-1, .anim-float-2, .anim-float-3, .anim-float-4, .anim-float-5'
  );

  if (floatGroups.length > 0) {
    const items = Array.from(floatGroups).map((el, i) => ({
      el,
      baseTransform: el.getAttribute('transform') || '',
      phase: i * 1.3,
      speed: 1.1 + (i % 3) * 0.25
    }));

    const startTime = performance.now();

    function animateShapes(now) {
      const t = (now - startTime) / 1000;

      items.forEach(({ el, baseTransform, phase, speed }) => {
        const dy = Math.sin(t * speed + phase) * 14;
        const dx = Math.cos(t * (speed * 0.7) + phase) * 7;
        const rot = Math.sin(t * (speed * 0.8) + phase) * 8;
        const anim = `translate(${dx.toFixed(1)}, ${dy.toFixed(1)}) rotate(${rot.toFixed(1)})`;

        el.setAttribute('transform', baseTransform ? `${baseTransform} ${anim}` : anim);
      });

      requestAnimationFrame(animateShapes);
    }

    requestAnimationFrame(animateShapes);
  }
});

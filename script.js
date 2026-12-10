document.addEventListener('DOMContentLoaded', () => {
  // 1. Navbar dynamique au scroll
  const navbar = document.querySelector('.navbar');
  const handleNavbar = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 24);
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

  // 4. Parallaxe interactive sur les formes 3D du Hero (souris + scroll)
  const hero = document.getElementById('hero');
  const shapes = document.querySelectorAll('.shape-obj');
  let mouseX = 0;
  let mouseY = 0;
  let currentScroll = 0;

  if (hero && shapes.length > 0 && window.matchMedia('(pointer: fine)').matches) {
    // Mémorise les coordonnées d'origine de chaque forme
    shapes.forEach((shape) => {
      const match = shape.getAttribute('transform')?.match(/translate\(([-\d.]+),\s*([-\d.]+)\)/);
      if (match) {
        shape.dataset.origX = match[1];
        shape.dataset.origY = match[2];
      }
    });

    hero.addEventListener('mousemove', (e) => {
      const rect = hero.getBoundingClientRect();
      mouseX = e.clientX - rect.left - rect.width / 2;
      mouseY = e.clientY - rect.top - rect.height / 2;
      updateShapes();
    });

    window.addEventListener(
      'scroll',
      () => {
        currentScroll = window.scrollY;
        if (currentScroll < 900) updateShapes();
      },
      { passive: true }
    );

    function updateShapes() {
      shapes.forEach((shape) => {
        const speed = parseFloat(shape.dataset.speed || '0.03');
        const origX = parseFloat(shape.dataset.origX || '0');
        const origY = parseFloat(shape.dataset.origY || '0');

        const offsetX = mouseX * speed;
        const offsetY = mouseY * speed - currentScroll * Math.abs(speed) * 1.8;

        shape.setAttribute(
          'transform',
          `translate(${(origX + offsetX).toFixed(1)}, ${(origY + offsetY).toFixed(1)})`
        );
      });
    }
  }

// 5. Envoi réel du formulaire vers Google Sheets + Gmail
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

      // État de chargement
      submitBtn.disabled = true;
      submitBtn.textContent = 'Envoi en cours...';
      statusEl.style.color = '#5E5D5A';
      statusEl.textContent = '';

      try {
        // mode: 'no-cors' évite le blocage CORS de Google Apps Script tout en envoyant le JSON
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
});

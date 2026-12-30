// iBOY Technologies — Hub Interactivity
document.addEventListener('DOMContentLoaded', () => {
  // Mobile menu toggle
  const menuBtn = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => {
      const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!expanded));
      navLinks.classList.toggle('open');
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Services division filter
  const serviceTabs = document.querySelectorAll('[data-service-tab]');
  const serviceCards = document.querySelectorAll('[data-service-cat]');

  serviceTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const cat = tab.getAttribute('data-service-tab');
      serviceTabs.forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      serviceCards.forEach((card) => {
        const cardCat = card.getAttribute('data-service-cat');
        card.classList.toggle('hidden', cat !== 'all' && cardCat !== cat);
      });
    });
  });

  // Technical arsenal filter
  const skillTabs = document.querySelectorAll('[data-skill-tab]');
  const skillChips = document.querySelectorAll('[data-skill-cat]');

  skillTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const cat = tab.getAttribute('data-skill-tab');
      skillTabs.forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      skillChips.forEach((chip) => {
        const chipCat = chip.getAttribute('data-skill-cat');
        chip.classList.toggle('hidden', cat !== 'all' && chipCat !== cat);
      });
    });
  });

  // Contact form -> clean mailto handoff
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('name')?.value.trim() || '';
      const email = document.getElementById('email')?.value.trim() || '';
      const subject = document.getElementById('subject')?.value.trim() || 'Project Inquiry';
      const message = document.getElementById('message')?.value.trim() || '';

      if (!name || !email || !message) {
        if (formStatus) formStatus.textContent = 'Please fill in your name, email, and message.';
        return;
      }

      const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
      const mailto = `mailto:boyidanug@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailto;

      if (formStatus) {
        formStatus.textContent = 'Opening your email client to send to boyidanug@gmail.com…';
      }
      contactForm.reset();
    });
  }
});

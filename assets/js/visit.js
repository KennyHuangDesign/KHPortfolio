/* Kenny Huang portfolio: "Are you visiting from one of these companies?"
   1. The choice is saved in localStorage under "visitor": a company id from COMPANIES below, or "none".
   2. Homepage: on the first visit the popup (.visit-pop) opens over the blurred page. Once a choice is made it
      shrinks into the More link, which rings like a phone, and a "Tailored to [company]" section appears above
      the projects. On phones the popup shrinks into the menu button instead, because More lives in the menu.
   3. More page: the same choice as a section at the top ([data-visit-picker]), so it can be changed any time.

   To change which projects a company sees, edit its picks: the first is the top pick, then the second and third.
   To add a company, add it to COMPANIES and add a matching button (with data-visit) to index.html and about.html. */
(() => {
  const KEY = 'visitor';

  const PROJECTS = {
    relay: {
      href: 'project4.html', cover: 'assets/img/covers/relay', title: 'Relay + Switchboard', meta: 'Thesis project | 2025–26',
      alt: 'Two phones running Relay beside the Relay wordmark: AI as Infrastructure'
    },
    nexusbuilds: {
      href: 'project3.html', cover: 'assets/img/covers/nexusbuilds', title: 'NexusBuilds', meta: 'Personal project | 2026',
      alt: 'NexusBuilds website shown on a laptop and a phone'
    },
    cfplus: {
      href: 'project5.html', cover: 'assets/img/covers/cf-plus', title: 'Cadillac Fairview +', meta: 'Cadillac Fairview | 2024',
      alt: 'Cadillac Fairview Plus wordmark'
    },
    betalink: {
      href: 'project.html', cover: 'assets/img/covers/betalink', title: 'Highline Beta BetaLink', meta: 'Highline Beta | 2025',
      alt: 'Red BetaLink networking wristband with a lit display'
    },
    works: {
      href: 'works.html', cover: 'assets/img/covers/works', title: 'Additional Works & Practice', meta: 'Personal and practice work | 2021–25',
      alt: 'Four pieces of work: the Culture Clash! game box, the bike ring, a drink label and a Xiangqi board'
    }
  };

  const COMPANIES = {
    bmo: { name: 'BMO', picks: ['relay', 'nexusbuilds', 'cfplus'] },
    td: { name: 'TD', picks: ['relay', 'nexusbuilds', 'cfplus'] },
    scotiabank: { name: 'Scotiabank', picks: ['relay', 'nexusbuilds', 'cfplus'] },
    parsons: { name: 'Parsons', picks: ['cfplus', 'betalink', 'works'] }
  };

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = window.matchMedia('(max-width: 720px)');

  // Storage can be blocked (private modes, some embeds). The choice then lasts until the page closes.
  let memory = null;
  const read = () => { try { return localStorage.getItem(KEY); } catch (e) { return memory; } };
  const write = (value) => { memory = value; try { localStorage.setItem(KEY, value); } catch (e) { /* storage blocked */ } };

  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  // Homepage: the "Tailored to" section
  const projects = document.getElementById('projects');

  const cardHTML = (key, rank) => {
    const p = PROJECTS[key];
    const sizes = rank === 0
      ? '(max-width: 720px) calc(100vw - 32px), 640px'
      : '(max-width: 720px) calc(100vw - 32px), 440px';
    return '<a class="tcard" href="' + p.href + '" data-rank="' + rank + '" data-pos="' + rank + '" style="--i: ' + rank + '">' +
      '<div class="tcard-media"><img src="' + p.cover + '-960.webp" srcset="' + p.cover + '-960.webp 960w, ' + p.cover + '-1440.webp 1440w"' +
      ' sizes="' + sizes + '" width="1920" height="1080" decoding="async" alt="' + esc(p.alt) + '"></div>' +
      '<div class="tcard-cap"><h3 class="tcard-title">' + esc(p.title) + '</h3><p class="tcard-meta">' + esc(p.meta) + '</p></div></a>';
  };

  const renderTailored = (id, animate) => {
    if (!projects) return;
    let section = document.getElementById('tailored');
    let label = projects.querySelector('.projects-label');
    const company = COMPANIES[id];
    if (!company) {
      if (section) section.remove();
      if (label) label.remove();
      return;
    }
    if (!section) {
      section = document.createElement('section');
      section.id = 'tailored';
      section.className = 'wrap tailored';
      section.setAttribute('aria-labelledby', 'tailored-title');
      projects.parentNode.insertBefore(section, projects);
    }
    section.innerHTML =
      '<div class="tailored-in">' +
        '<div class="tailored-head">' +
          '<h2 class="tailored-title" id="tailored-title">Tailored to <strong>' + esc(company.name) + '</strong></h2>' +
          '<p class="tailored-note">The three projects most relevant to your team. <a href="about.html#visiting">Change</a></p>' +
        '</div>' +
        '<div class="tailored-cards">' + company.picks.map(cardHTML).join('') + '</div>' +
      '</div>';
    if (!label) {
      label = document.createElement('h2');
      label.className = 'projects-label';
      label.textContent = 'All projects';
      projects.insertBefore(label, projects.firstChild);
    }
    section.classList.toggle('is-new', !!animate && !reduceMotion);
    // Arriving from the More page's "See them" link: the section didn't exist yet when the page tried to scroll to it
    if (!animate && location.hash === '#tailored') section.scrollIntoView();

    // Phones: the cards are a deck. Tapping one behind the front card brings it to the front; tapping the front
    // card opens it. Wider screens show all three side by side, and every card opens straight away.
    const deck = section.querySelector('.tailored-cards');
    const cards = Array.from(deck.querySelectorAll('.tcard'));
    deck.addEventListener('click', (event) => {
      const card = event.target.closest('.tcard');
      if (!card || !phone.matches || card.dataset.pos === '0') return;
      event.preventDefault();
      const order = cards.slice().sort((a, b) => a.dataset.pos - b.dataset.pos).filter((c) => c !== card);
      [card].concat(order).forEach((c, i) => { c.dataset.pos = String(i); });
    });
  };

  // Homepage: the popup
  const pop = document.querySelector('.visit-pop');

  // Where the popup lands: the More link, or the menu button on phones, where More is tucked away in the menu
  const landingSpot = () => {
    const more = document.querySelector('[data-more]');
    const burger = document.querySelector('.nav-burger');
    if (phone.matches && burger) return burger;
    if (more && more.getBoundingClientRect().width) return more;
    return burger || null;
  };

  const ring = (el) => {
    if (!el || reduceMotion) return;
    el.classList.remove('is-ringing');
    void el.offsetWidth;
    el.classList.add('is-ringing');
    el.addEventListener('animationend', () => el.classList.remove('is-ringing'), { once: true });
  };

  // Shrinks the open popup into the More link, then closes it
  const leave = (done) => {
    const spot = landingSpot();
    if (reduceMotion || !spot || typeof pop.animate !== 'function') {
      pop.close();
      done(spot);
      return;
    }
    const from = pop.getBoundingClientRect();
    const to = spot.getBoundingClientRect();
    const dx = (to.left + to.width / 2) - (from.left + from.width / 2);
    const dy = (to.top + to.height / 2) - (from.top + from.height / 2);
    const scale = Math.max(0.02, Math.min(to.width / from.width, to.height / from.height));
    pop.classList.add('is-leaving');
    // It first eases back to about two thirds of its size while drifting toward the link, then speeds up into it
    const flight = pop.animate([
      { transform: 'none', opacity: 1, borderRadius: '28px', easing: 'cubic-bezier(0.3, 0, 0.6, 1)' },
      { transform: 'translate(' + dx * 0.16 + 'px, ' + dy * 0.06 + 'px) scale(0.64)', opacity: 1, borderRadius: '36px', offset: 0.42, easing: 'cubic-bezier(0.5, 0, 0.85, 0.45)' },
      { transform: 'translate(' + dx + 'px, ' + dy + 'px) scale(' + scale + ')', opacity: 0.4, borderRadius: '200px' }
    ], { duration: 780, fill: 'forwards' });
    flight.onfinish = () => {
      pop.close();
      flight.cancel();
      pop.classList.remove('is-leaving');
      done(spot);
    };
  };

  if (pop && projects) {
    let chosen = false;
    const choose = (value) => {
      if (chosen) return;
      chosen = true;
      write(value);
      leave((spot) => {
        ring(spot);
        renderTailored(value, true);
      });
    };
    pop.querySelectorAll('[data-visit]').forEach((button) => {
      button.addEventListener('click', () => choose(button.dataset.visit));
    });
    // Escape counts as "just looking around"
    pop.addEventListener('cancel', (event) => { event.preventDefault(); choose('none'); });

    const saved = read();
    if (saved) {
      renderTailored(saved, false);
    } else if (typeof pop.showModal === 'function') {
      setTimeout(() => {
        pop.showModal();
      }, 450);
    }
  }

  // More page: the same choice as a section at the top
  const picker = document.querySelector('[data-visit-picker]');
  if (picker) {
    const buttons = Array.from(picker.querySelectorAll('[data-visit]'));
    const status = picker.querySelector('.visit-status');
    const show = (value, fresh) => {
      buttons.forEach((b) => {
        const on = b.dataset.visit === value;
        b.classList.toggle('is-picked', on);
        b.setAttribute('aria-pressed', String(on));
      });
      if (!status) return;
      const company = COMPANIES[value];
      if (company) {
        status.innerHTML = 'Your homepage now opens with three projects picked for ' + esc(company.name) +
          '. <a href="index.html#tailored">See them</a>';
      } else if (value === 'none') {
        status.innerHTML = 'Your homepage shows every project, with nothing picked out. <a href="index.html#projects">See them</a>';
      } else {
        status.textContent = '';
      }
      status.classList.remove('is-new');
      if (fresh && !reduceMotion) { void status.offsetWidth; status.classList.add('is-new'); }
    };
    buttons.forEach((b) => b.addEventListener('click', () => { write(b.dataset.visit); show(b.dataset.visit, true); }));
    show(read(), false);
  }
})();

/**
 * Portfolio theme behaviour.
 * Welcome screen, scroll reveal (with your original stagger), counters,
 * project filters, scroll progress, nav state, cursor glow and contact form.
 * No dependencies (Bootstrap handles the mobile menu and dropdown).
 */
document.addEventListener('DOMContentLoaded', function () {

  var doc = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function $(selector, scope) {
    return (scope || document).querySelector(selector);
  }

  function $$(selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  }

  /* ---------------------------------------------------------------------
   * Welcome screen (home page, once per browser session)
   * ------------------------------------------------------------------ */
  var intro = $('#intro');

  if (intro && doc.classList.contains('has-intro')) {
    var closed = false;

    var closeIntro = function () {
      if (closed) {
        return;
      }
      closed = true;

      try {
        sessionStorage.setItem('peIntro', '1');
      } catch (e) { }

      intro.classList.add('is-leaving');
      doc.classList.remove('has-intro');

      window.setTimeout(function () {
        if (intro.parentNode) {
          intro.parentNode.removeChild(intro);
        }
      }, 1000);
    };

    intro.addEventListener('click', closeIntro);

    document.addEventListener('keydown', function onKey(event) {
      if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
        closeIntro();
        document.removeEventListener('keydown', onKey);
      }
    });

    window.setTimeout(closeIntro, 3300);
  }

  /* ---------------------------------------------------------------------
   * Scroll reveal
   * ------------------------------------------------------------------ */
  var revealItems = $$('.reveal');
  var counters = $$('[data-count]');

  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;

    if (reduceMotion || target < 1) {
      el.textContent = target;
      return;
    }

    var start = null;
    var duration = 1400;

    function step(ts) {
      if (start === null) {
        start = ts;
      }
      var t = Math.min((ts - start) / duration, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
      if (t < 1) {
        window.requestAnimationFrame(step);
      }
    }

    window.requestAnimationFrame(step);
  }

  // Show content immediately if the browser cannot observe scrolling, or motion is reduced.
  if (!('IntersectionObserver' in window) || reduceMotion) {
    revealItems.forEach(function (item) {
      item.classList.add('is-visible');
    });
    counters.forEach(animateCount);
  } else {
    var observer = new IntersectionObserver(function (entries, obs) {

      entries.forEach(function (entry) {

        if (!entry.isIntersecting) {
          return;
        }

        var item = entry.target;

        // Explicit delay (data-delay) wins; otherwise a slight stagger between nearby elements.
        var explicit = parseInt(item.getAttribute('data-delay'), 10);
        var delay = isNaN(explicit) ? revealItems.indexOf(item) % 4 : explicit;

        item.style.setProperty('--d', delay);
        item.classList.add('is-visible');
        obs.unobserve(item);

        // Remove the delay afterwards so hover effects stay snappy.
        window.setTimeout(function () {
          item.style.removeProperty('--d');
        }, 1500);
      });

    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -5% 0px'
    });

    revealItems.forEach(function (item) {
      observer.observe(item);
    });

    var countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          countObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });

    counters.forEach(function (el) {
      countObserver.observe(el);
    });
  }

  /* ---------------------------------------------------------------------
   * Navigation state and scroll progress
   * ------------------------------------------------------------------ */
  var nav = $('#site-nav');
  var progress = $('#progress');
  var ticking = false;

  function onScroll() {
    var y = window.pageYOffset || doc.scrollTop;
    var max = doc.scrollHeight - window.innerHeight;

    if (nav) {
      nav.classList.toggle('is-scrolled', y > 30);
    }
    if (progress) {
      progress.style.setProperty('--p', max > 0 ? Math.min(y / max, 1).toFixed(4) : 0);
    }
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }, { passive: true });

  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------------------------------------------------------------------
   * Cursor glow (mouse devices only)
   * ------------------------------------------------------------------ */
  var glow = $('#glow');

  if (glow && finePointer && !reduceMotion) {
    var raf = null;
    var gx = 0;
    var gy = 0;

    document.addEventListener('mousemove', function (event) {
      gx = event.clientX;
      gy = event.clientY;
      glow.classList.add('is-on');

      if (!raf) {
        raf = window.requestAnimationFrame(function () {
          glow.style.setProperty('--gx', gx + 'px');
          glow.style.setProperty('--gy', gy + 'px');
          raf = null;
        });
      }
    }, { passive: true });

    document.addEventListener('mouseleave', function () {
      glow.classList.remove('is-on');
    });
  }

  /* ---------------------------------------------------------------------
   * Interactive 3D tilt on hero orbital sphere (mouse devices only)
   * ------------------------------------------------------------------ */
  var heroSection = $('.hero-section');
  var heroRig = $('#hero-3d .hero-3d-rig');

  if (heroSection && heroRig && finePointer && !reduceMotion) {
    var tiltRaf = null;
    var targetRx = 8;
    var targetRy = -10;

    heroSection.addEventListener('mousemove', function (event) {
      var rect = heroSection.getBoundingClientRect();
      var nx = (event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
      var ny = (event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
      targetRx = 8 - ny * 28;
      targetRy = -10 + nx * 32;

      if (!tiltRaf) {
        tiltRaf = window.requestAnimationFrame(function () {
          heroRig.style.setProperty('--rx', targetRx.toFixed(2) + 'deg');
          heroRig.style.setProperty('--ry', targetRy.toFixed(2) + 'deg');
          tiltRaf = null;
        });
      }
    }, { passive: true });

    heroSection.addEventListener('mouseleave', function () {
      heroRig.style.setProperty('--rx', '8deg');
      heroRig.style.setProperty('--ry', '-10deg');
    });
  }

  /* ---------------------------------------------------------------------
   * Project filters
   * ------------------------------------------------------------------ */
  var filters = $$('.pe-filter');
  var columns = $$('#project-grid .project-col');
  var empty = $('#project-empty');

  filters.forEach(function (button) {
    button.addEventListener('click', function () {
      var filter = button.getAttribute('data-filter');
      var shown = 0;

      filters.forEach(function (b) {
        var active = b === button;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      columns.forEach(function (col) {
        var match = filter === 'all' || col.getAttribute('data-cat') === filter;
        col.hidden = !match;

        if (match) {
          shown++;
          // A card that was never scrolled into view must not stay invisible.
          $$('.reveal', col).forEach(function (card) {
            card.classList.add('is-visible');
          });
        }
      });

      if (empty) {
        empty.hidden = shown > 0;
      }
    });
  });

  /* ---------------------------------------------------------------------
   * Contact page: member-specific email & static mailto fallback
   * ------------------------------------------------------------------ */
  var memberContacts = {
    'member-1': { first: 'Rein', name: 'Rein Ejercito', email: 'occ.ejercito.reinchristopher@gmail.com' },
    'member-2': { first: 'Michelle', name: 'Michelle Macas', email: 'occ.michelle.macas@gmail.com' },
    'member-3': { first: 'Ashlee', name: 'Ashlee Heather Ranay', email: 'occ.ranay.ashlee@gmail.com' },
    'member-4': { first: 'Mark', name: 'Mark Nalugon', email: 'occ.nalugon.mark17@gmail.com' }
  };
  var activeRecipientEmail = 'occ.ranay.ashlee@gmail.com';
  var contactListMail = $('.contact-list a[href^="mailto:"]');
  var reachTitle = $('.contact-list') ? $('.contact-list').previousElementSibling : null;
  var topicSelect = $('#pe_topic');

  function applyMemberContact(slug) {
    var info = memberContacts[slug];
    if (!info) {
      return;
    }
    activeRecipientEmail = info.email;
    if (contactListMail) {
      contactListMail.href = 'mailto:' + info.email;
      contactListMail.textContent = info.email;
    }
    if (reachTitle && reachTitle.classList.contains('side-title')) {
      reachTitle.textContent = 'Reach ' + info.first + ' directly';
    }
    if (topicSelect) {
      var label = 'Working with ' + info.first;
      var existing = Array.prototype.slice.call(topicSelect.options).filter(function (opt) {
        return opt.getAttribute('data-member-topic') === '1';
      })[0];
      if (!existing) {
        existing = document.createElement('option');
        existing.setAttribute('data-member-topic', '1');
        topicSelect.insertBefore(existing, topicSelect.firstChild);
      }
      existing.value = label;
      existing.textContent = label;
      topicSelect.value = label;
    }
  }

  if (contactListMail && window.URLSearchParams) {
    var params = new URLSearchParams(window.location.search);
    var forSlug = params.get('for');
    if (forSlug && memberContacts[forSlug]) {
      applyMemberContact(forSlug);
    }

    $$('.crew-stack a[href*="?for="]').forEach(function (link) {
      link.addEventListener('click', function (event) {
        try {
          var url = new URL(link.href, window.location.origin);
          var slug = url.searchParams.get('for');
          if (slug && memberContacts[slug]) {
            event.preventDefault();
            applyMemberContact(slug);
            if (window.history && window.history.replaceState) {
              window.history.replaceState(null, '', url.pathname + url.search + '#contact-form');
            }
            var formBox = $('#contact-form');
            if (formBox && formBox.scrollIntoView) {
              formBox.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
            }
          }
        } catch (e) { }
      });
    });
  }

  /* ---------------------------------------------------------------------
   * Contact form: gentle validation and double-submit protection
   * ------------------------------------------------------------------ */
  var form = $('.contact-card form');

  if (form) {
    var required = $$('input[required], textarea[required]', form);

    required.forEach(function (field) {
      field.addEventListener('blur', function () {
        field.classList.toggle('is-invalid', !field.checkValidity());
      });

      field.addEventListener('input', function () {
        if (field.classList.contains('is-invalid') && field.checkValidity()) {
          field.classList.remove('is-invalid');
        }
      });
    });

    form.addEventListener('submit', function (event) {
      var firstBad = null;

      required.forEach(function (field) {
        var ok = field.checkValidity();
        field.classList.toggle('is-invalid', !ok);
        if (!ok && !firstBad) {
          firstBad = field;
        }
      });

      if (firstBad) {
        event.preventDefault();
        firstBad.focus();
        return;
      }

      if (form.getAttribute('data-static-contact') === '1') {
        event.preventDefault();
        var senderName = ($('#pe_name') ? $('#pe_name').value.trim() : '');
        var senderEmail = ($('#pe_email') ? $('#pe_email').value.trim() : '');
        var topic = (topicSelect ? topicSelect.value : 'Collaboration');
        var msg = ($('#pe_message') ? $('#pe_message').value.trim() : '');
        var subject = encodeURIComponent('[Portfolio] ' + topic + ' from ' + senderName);
        var body = encodeURIComponent('Name: ' + senderName + '\nEmail: ' + senderEmail + '\nTopic: ' + topic + '\n\n' + msg);
        window.location.href = 'mailto:' + activeRecipientEmail + '?subject=' + subject + '&body=' + body;

        var existingNote = $('.form-note', form.parentNode);
        if (!existingNote) {
          existingNote = document.createElement('p');
          existingNote.className = 'form-note ok';
          form.parentNode.insertBefore(existingNote, form);
        }
        existingNote.textContent = 'Opening your email app addressed to ' + activeRecipientEmail + '.';
        return;
      }

      var submit = $('button[type="submit"]', form);
      if (submit) {
        submit.disabled = true;
        submit.textContent = 'Sending…';
      }
    });
  }

  // After the form posts, bring the visitor to the result message.
  if (/pe_status=/.test(window.location.search)) {
    var target = $('#contact-form');
    if (target && target.scrollIntoView) {
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    }
  }

});
/**
 * CONFIGURAÇÃO RÁPIDA DO SITE
 * Altere apenas os campos abaixo para atualizar telefone, nome e vídeo em todo o site.
 */
const SITE_CONFIG = {
  brandName: 'Suporte Oficial do BTV',
  whatsappNumber: '5511921029461', // Somente dígitos: DDI (55) + DDD (11) + Número
  whatsappDisplay: '(11) 92102-9461', // Texto exibido na página
  defaultYoutubeShortId: '3RgoAjF8yrE', // ID do Short de referência
  googleAdsConversionSendTo: '', // Opcional: ex. 'AW-XXXXXXXXX/YYYYYYYYY'
};

// Nos domínios suportebtv.com e suportebtv.com.br o atendimento é outro número.
// O domínio principal suporteoficialbtv.com.br mantém o número acima.
const ALT_WHATSAPP_HOSTS = ['suportebtv.com', 'www.suportebtv.com', 'suportebtv.com.br', 'www.suportebtv.com.br'];
const IS_ALT_WHATSAPP_HOST = ALT_WHATSAPP_HOSTS.includes(window.location.hostname);
if (IS_ALT_WHATSAPP_HOST) {
  SITE_CONFIG.whatsappNumber = '5511998310750';
  SITE_CONFIG.whatsappDisplay = '(11) 99831-0750';
}

function buildWhatsAppUrl(message) {
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

function trackWhatsAppLead(leadSource, messagePreview) {
  try {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: 'whatsapp_lead',
      lead_source: leadSource,
      brand_name: SITE_CONFIG.brandName,
      whatsapp_number: SITE_CONFIG.whatsappNumber,
      message_preview: (messagePreview || '').slice(0, 120),
    });

    if (typeof window.gtag === 'function') {
      window.gtag('event', 'generate_lead', {
        event_category: 'whatsapp',
        event_label: leadSource,
      });
      if (SITE_CONFIG.googleAdsConversionSendTo) {
        window.gtag('event', 'conversion', {
          send_to: SITE_CONFIG.googleAdsConversionSendTo,
        });
      }
    }

    if (typeof window.fbq === 'function') {
      window.fbq('track', 'Contact', {
        content_name: leadSource,
        content_category: SITE_CONFIG.brandName,
      });
    }
  } catch (_) {}
}

function isDataSaverOrSlowNetwork() {
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (!conn) return false;
  if (conn.saveData) return true;
  if (conn.effectiveType && ['slow-2g', '2g'].includes(conn.effectiveType)) return true;
  return false;
}

document.addEventListener('DOMContentLoaded', () => {
  // 0. Sync centralized phone display labels
  document.querySelectorAll('[data-config-wa-display]').forEach((el) => {
    el.textContent = SITE_CONFIG.whatsappDisplay;
  });

  // Nos domínios alternativos, troca também o número escrito nos textos da página.
  if (IS_ALT_WHATSAPP_HOST) {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node) => {
      if (node.parentElement && node.parentElement.closest('script, style')) return;
      if (node.nodeValue.includes('(11) 92102-9461')) {
        node.nodeValue = node.nodeValue.split('(11) 92102-9461').join('(11) 99831-0750');
      }
    });
  }

  // 1. Sticky Navbar & Mobile Menu
  const navbar = document.getElementById('navbar');
  const mobileToggle = document.getElementById('mobileToggle');
  const navLinks = document.getElementById('navLinks');

  const onScroll = () => {
    if (window.scrollY > 36) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => navLinks.classList.remove('open'));
    });
  }

  // 2. Wire quick WhatsApp triggers with custom pre-filled messages + conversion tracking
  document.querySelectorAll('[data-wa-msg]').forEach((el) => {
    const msg = el.getAttribute('data-wa-msg');
    const source =
      el.getAttribute('data-wa-source') ||
      (el.closest('section')?.id ? `section_${el.closest('section').id}` : el.className || 'whatsapp_cta');
    if (el.tagName === 'A') {
      el.href = buildWhatsAppUrl(msg);
      el.target = '_blank';
      el.rel = 'noopener noreferrer';
      el.addEventListener('click', () => trackWhatsAppLead(source, msg));
    } else {
      el.addEventListener('click', () => {
        trackWhatsAppLead(source, msg);
        window.open(buildWhatsAppUrl(msg), '_blank', 'noopener,noreferrer');
      });
    }
  });

  // 2b. Smooth scroll for internal section anchors without adding #hash to the URL
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    if (anchor.hasAttribute('data-wa-msg') || anchor.id === 'lightboxWaBtn') return;
    anchor.addEventListener('click', (e) => {
      const targetId = (anchor.getAttribute('href') || '').slice(1);
      if (!targetId) return;
      const targetEl = document.getElementById(targetId);
      if (!targetEl) return;

      e.preventDefault();
      if (navLinks) navLinks.classList.remove('open');

      if (targetId === 'inicio') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }

      if (window.location.hash) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    });
  });

  if (window.location.hash) {
    const initialTarget = document.getElementById(window.location.hash.slice(1));
    if (initialTarget) {
      setTimeout(() => {
        initialTarget.scrollIntoView({ behavior: 'smooth', block: 'start' });
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }, 60);
    }
  }

  // 3. System Showcase Category Filter
  const filterBtns = document.querySelectorAll('.filter-btn');
  const portfolioCards = document.querySelectorAll('.portfolio-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-filter');
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      portfolioCards.forEach((card) => {
        const cats = (card.getAttribute('data-category') || '').split(' ');
        if (cat === 'all' || cats.includes(cat)) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // 4. Lightbox Modal (Supports High-Res Photos + 9:16 YouTube Short Embed)
  const lightbox = document.getElementById('lightbox');
  const lightboxInner = document.getElementById('lightboxInner');
  const lightboxMediaWrap = document.getElementById('lightboxMediaWrap');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxExtLink = document.getElementById('lightboxExtLink');
  const lightboxWaBtn = document.getElementById('lightboxWaBtn');
  const lightboxWaLabel = document.getElementById('lightboxWaLabel');
  const lightboxClose = document.getElementById('lightboxClose');

  function openLightbox({ type, src, ytId, title, orientation, waText }) {
    lightboxMediaWrap.innerHTML = '';
    if (orientation === 'vertical') {
      lightboxInner.classList.add('vertical-video');
    } else {
      lightboxInner.classList.remove('vertical-video');
    }

    if (type === 'youtube') {
      const videoId = ytId || SITE_CONFIG.defaultYoutubeShortId;
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&playsinline=1`;
      iframe.title = title || 'Vídeo explicativo BTV Erro 503';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.allowFullscreen = true;
      lightboxMediaWrap.appendChild(iframe);

      if (lightboxExtLink) {
        lightboxExtLink.href = `https://www.youtube.com/shorts/${videoId}`;
        lightboxExtLink.style.display = 'inline-block';
      }
    } else {
      const img = document.createElement('img');
      img.src = src;
      img.alt = title || SITE_CONFIG.brandName;
      lightboxMediaWrap.appendChild(img);

      if (lightboxExtLink) {
        lightboxExtLink.style.display = 'none';
      }
    }

    lightboxTitle.textContent = title || SITE_CONFIG.brandName;
    if (lightboxWaLabel) {
      lightboxWaLabel.textContent = type === 'youtube' ? 'Destravar Meu BTV' : 'Resolver no WhatsApp';
    }
    if (lightboxWaBtn) {
      const defaultMsg = `Olá! Vi "${title || 'o novo sistema'}" no site do ${SITE_CONFIG.brandName} e quero liberar meu Teste Grátis.`;
      const finalMsg = waText || defaultMsg;
      lightboxWaBtn.href = buildWhatsAppUrl(finalMsg);
      lightboxWaBtn.onclick = () => trackWhatsAppLead(`lightbox_${type}`, finalMsg);
    }

    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightboxMediaWrap.innerHTML = '';
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-lightbox-type]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      openLightbox({
        type: trigger.getAttribute('data-lightbox-type') || 'image',
        src: trigger.getAttribute('data-lightbox-src') || '',
        ytId: trigger.getAttribute('data-lightbox-yt') || '',
        title: trigger.getAttribute('data-lightbox-title') || SITE_CONFIG.brandName,
        orientation: trigger.getAttribute('data-lightbox-orient') || 'horizontal',
        waText: trigger.getAttribute('data-lightbox-wa') || '',
      });
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && lightbox.classList.contains('open')) {
      closeLightbox();
    }
  });

  // 5. Interactive Guide Carousels (Lazy neighbor preloading)
  document.querySelectorAll('[data-carousel]').forEach((carouselEl) => {
    let slides = [];
    try {
      slides = JSON.parse(carouselEl.getAttribute('data-slides') || '[]');
    } catch (_) {
      slides = [];
    }
    if (!slides.length) return;

    const preloaded = new Set([0]);
    const preloadSlide = (i) => {
      const norm = ((i % slides.length) + slides.length) % slides.length;
      if (!preloaded.has(norm)) {
        preloaded.add(norm);
        const pre = new Image();
        pre.src = slides[norm];
      }
    };

    let idx = 0;
    const imgEl = carouselEl.querySelector('.ig-slide-img');
    const prevBtn = carouselEl.querySelector('.carousel-prev');
    const nextBtn = carouselEl.querySelector('.carousel-next');
    const dotsWrap = carouselEl.querySelector('.carousel-dots');
    const counterEl = carouselEl.querySelector('.ig-slide-counter');

    const goToSlide = (newIdx, userTriggered = false) => {
      idx = ((newIdx % slides.length) + slides.length) % slides.length;
      carouselEl.setAttribute('data-active-index', String(idx));
      if (imgEl) {
        if (userTriggered) imgEl.removeAttribute('loading');
        imgEl.src = slides[idx];
      }
      if (userTriggered && !isDataSaverOrSlowNetwork()) {
        preloadSlide(idx + 1);
        preloadSlide(idx - 1);
      }
      if (counterEl) {
        counterEl.textContent = `${idx + 1}/${slides.length}`;
      }
      if (dotsWrap) {
        dotsWrap.innerHTML = slides
          .map(
            (_, i) =>
              `<button type="button" class="carousel-dot ${i === idx ? 'active' : ''}" data-dot-index="${i}" aria-label="Ir para slide ${i + 1}"></button>`
          )
          .join('');
      }
    };

    if (prevBtn) {
      prevBtn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        goToSlide(idx - 1, true);
      };
    }
    if (nextBtn) {
      nextBtn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        goToSlide(idx + 1, true);
      };
    }
    if (dotsWrap) {
      dotsWrap.addEventListener('click', (e) => {
        const dot = e.target.closest('[data-dot-index]');
        if (!dot) return;
        e.preventDefault();
        e.stopPropagation();
        goToSlide(Number(dot.getAttribute('data-dot-index')), true);
      });
    }
    if (imgEl) {
      imgEl.style.cursor = 'pointer';
      imgEl.onclick = () => {
        openLightbox({
          type: 'image',
          src: slides[idx],
          title: `${imgEl.alt || 'Guia Passo a Passo BTV'} (${idx + 1}/${slides.length})`,
          orientation: 'vertical',
        });
      };
    }

    goToSlide(0, false);
  });

  // 6. FAQ Accordion
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const btn = item.querySelector('.faq-trigger');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      faqItems.forEach((other) => {
        other.classList.remove('open');
        const otherBtn = other.querySelector('.faq-trigger');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // 6b. Interactive Before/After Erro 503 vs Novo Sistema 4K Slider (Pointer + Touch + Keyboard)
  const btvCompare = document.getElementById('btvCompare');
  if (btvCompare) {
    let currentSplit = 42;
    let isDragging = false;

    const updateSplit = (pct) => {
      const clamped = Math.max(2, Math.min(98, pct));
      currentSplit = clamped;
      btvCompare.style.setProperty('--split', `${clamped.toFixed(2)}%`);
      btvCompare.setAttribute('aria-valuenow', String(Math.round(clamped)));
      const beforeBadge = btvCompare.querySelector('.compare-badge-before');
      if (beforeBadge) {
        beforeBadge.style.opacity = clamped < 24 ? '0' : '1';
      }
    };

    const setFromClientX = (clientX) => {
      const rect = btvCompare.getBoundingClientRect();
      if (!rect.width) return;
      const pct = ((clientX - rect.left) / rect.width) * 100;
      updateSplit(pct);
    };

    btvCompare.addEventListener('dragstart', (e) => e.preventDefault());

    btvCompare.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      if (e.pointerType === 'mouse') e.preventDefault();
      isDragging = true;
      btvCompare.classList.add('is-dragging');
      if (btvCompare.setPointerCapture) {
        try {
          btvCompare.setPointerCapture(e.pointerId);
        } catch (_) {}
      }
      setFromClientX(e.clientX);
    });

    btvCompare.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      setFromClientX(e.clientX);
    });

    const stopDrag = (e) => {
      if (!isDragging) return;
      isDragging = false;
      btvCompare.classList.remove('is-dragging');
      if (e && e.pointerId !== undefined && btvCompare.releasePointerCapture) {
        try {
          btvCompare.releasePointerCapture(e.pointerId);
        } catch (_) {}
      }
    };

    btvCompare.addEventListener('pointerup', stopDrag);
    btvCompare.addEventListener('pointercancel', stopDrag);

    if (!('PointerEvent' in window)) {
      btvCompare.addEventListener(
        'touchstart',
        (e) => {
          if (!e.touches.length) return;
          isDragging = true;
          btvCompare.classList.add('is-dragging');
          setFromClientX(e.touches[0].clientX);
        },
        { passive: true }
      );
      btvCompare.addEventListener(
        'touchmove',
        (e) => {
          if (!isDragging || !e.touches.length) return;
          setFromClientX(e.touches[0].clientX);
        },
        { passive: true }
      );
      btvCompare.addEventListener('touchend', () => {
        isDragging = false;
        btvCompare.classList.remove('is-dragging');
      });
    }

    btvCompare.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        updateSplit(currentSplit - 5);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        updateSplit(currentSplit + 5);
      }
    });

    updateSplit(42);

    // Subtle one-time reveal hint when scrolled into view
    if ('IntersectionObserver' in window) {
      let hinted = false;
      const cmpObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !hinted) {
              hinted = true;
              cmpObserver.disconnect();
              let start = null;
              const duration = 950;
              const animateHint = (ts) => {
                if (!start || isDragging) {
                  if (isDragging) return;
                  start = ts;
                }
                const p = Math.min(1, (ts - start) / duration);
                const wave = Math.sin(p * Math.PI) * 15;
                updateSplit(42 + wave);
                if (p < 1 && !isDragging) requestAnimationFrame(animateHint);
              };
              requestAnimationFrame(animateHint);
            }
          });
        },
        { threshold: 0.45 }
      );
      cmpObserver.observe(btvCompare);
    }
  }

  // 7. Smart WhatsApp Activation Form + Clickable Plan Cards
  const chipBtns = document.querySelectorAll('.chip-btn');
  chipBtns.forEach((chip) => {
    chip.addEventListener('click', () => {
      chip.classList.toggle('selected');
    });
  });

  const quoteForm = document.getElementById('quoteForm');
  const entregaSelect = document.getElementById('clienteEntrega');

  document.querySelectorAll('[data-select-service]').forEach((card) => {
    card.addEventListener('click', () => {
      const wanted = (card.getAttribute('data-select-service') || '').split('|').filter(Boolean);
      const wantedFormat = card.getAttribute('data-select-format') || '';

      if (wanted.length) {
        chipBtns.forEach((chip) => {
          const val = chip.getAttribute('data-value');
          if (wanted.includes(val)) {
            chip.classList.add('selected');
          } else {
            chip.classList.remove('selected');
          }
        });
      }

      if (wantedFormat && entregaSelect) {
        Array.from(entregaSelect.options).forEach((opt) => {
          if (opt.value === wantedFormat) {
            entregaSelect.value = wantedFormat;
          }
        });
      }

      if (quoteForm) {
        quoteForm.classList.add('highlight-flash');
        setTimeout(() => quoteForm.classList.remove('highlight-flash'), 1200);
      }
    });
  });

  if (quoteForm) {
    quoteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nome = (document.getElementById('clienteNome')?.value || '').trim();
      const modelo = (document.getElementById('clienteModelo')?.value || 'BTV (não informado)').trim();
      const entrega =
        document.getElementById('clienteEntrega')?.value || 'Quero testar grátis primeiro antes de assinar';
      const detalhes = (document.getElementById('clienteDetalhes')?.value || '').trim();

      const selecionados = Array.from(document.querySelectorAll('.chip-btn.selected')).map((c) =>
        c.getAttribute('data-value')
      );
      const servicosTexto = selecionados.length ? selecionados.join(', ') : 'Teste Grátis / Resolver Erro 503';

      const linhas = [
        `Olá! Vim pelo site do *${SITE_CONFIG.brandName}* e gostaria de atendimento:`,
        '',
        nome ? `*Nome:* ${nome}` : null,
        `*Aparelho:* ${modelo}`,
        `*Preciso de:* ${servicosTexto}`,
        `*Plano/Situação:* ${entrega}`,
        detalhes ? `*Observações:* ${detalhes}` : null,
      ].filter((l) => l !== null);

      const finalFormMsg = linhas.join('\n');
      trackWhatsAppLead('quote_form_submit', `${modelo} | ${servicosTexto}`);
      window.open(buildWhatsAppUrl(finalFormMsg), '_blank', 'noopener,noreferrer');
    });
  }
});

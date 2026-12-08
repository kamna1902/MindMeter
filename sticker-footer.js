(() => {
  'use strict';

  const footer = document.querySelector('.sticker-footer');
  const stage = document.getElementById('sticker-stage');
  if (!footer || !stage) return;

  const stickers = [...stage.querySelectorAll('.footer-sticker')];
  const year = document.getElementById('footer-year');
  const copyButton = document.getElementById('copy-page-link');
  const creditsButton = document.getElementById('footer-credits-button');
  const credits = document.getElementById('footer-credits');
  const wordmark = document.getElementById('footer-wordmark');

  if (year) year.textContent = new Date().getFullYear();

  stickers.forEach((sticker) => {
    let drag = null;
    sticker.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 && event.pointerType === 'mouse') return;
      const stageBox = stage.getBoundingClientRect();
      drag = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        left: sticker.offsetLeft,
        top: sticker.offsetTop,
        width: sticker.offsetWidth,
        height: sticker.offsetHeight,
        stageBox,
      };
      sticker.classList.add('is-dragging');
      sticker.setPointerCapture(event.pointerId);
      event.preventDefault();
    });

    sticker.addEventListener('pointermove', (event) => {
      if (!drag || event.pointerId !== drag.pointerId) return;
      const maxLeft = Math.max(0, drag.stageBox.width - drag.width);
      const maxTop = Math.max(0, drag.stageBox.height - drag.height);
      const left = Math.min(maxLeft, Math.max(0, drag.left + event.clientX - drag.startX));
      const top = Math.min(maxTop, Math.max(0, drag.top + event.clientY - drag.startY));
      sticker.style.left = `${left}px`;
      sticker.style.top = `${top}px`;
    });

    const finishDrag = () => {
      drag = null;
      sticker.classList.remove('is-dragging');
    };
    sticker.addEventListener('pointerup', finishDrag);
    sticker.addEventListener('pointercancel', finishDrag);
    sticker.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        sticker.style.left = '';
        sticker.style.top = '';
        return;
      }
      const nudge = event.shiftKey ? 12 : 4;
      const directions = { ArrowLeft: [-nudge, 0], ArrowRight: [nudge, 0], ArrowUp: [0, -nudge], ArrowDown: [0, nudge] };
      const direction = directions[event.key];
      if (!direction) return;
      event.preventDefault();
      const stageBox = stage.getBoundingClientRect();
      const left = sticker.offsetLeft + direction[0];
      const top = sticker.offsetTop + direction[1];
      sticker.style.left = `${Math.max(0, Math.min(stageBox.width - sticker.offsetWidth, left))}px`;
      sticker.style.top = `${Math.max(0, Math.min(stageBox.height - sticker.offsetHeight, top))}px`;
    });
  });

  copyButton?.addEventListener('click', async () => {
    const original = copyButton.innerHTML;
    try {
      await navigator.clipboard.writeText(window.location.href);
      copyButton.innerHTML = 'Copied! <span>✓</span>';
    } catch {
      copyButton.textContent = window.location.href;
    }
    window.setTimeout(() => { copyButton.innerHTML = original; }, 1800);
  });

  creditsButton?.addEventListener('click', () => {
    const expanded = creditsButton.getAttribute('aria-expanded') === 'true';
    creditsButton.setAttribute('aria-expanded', String(!expanded));
    credits.hidden = expanded;
    creditsButton.querySelector('span').textContent = expanded ? '＋' : '−';
  });

  wordmark?.addEventListener('click', () => {
    footer.classList.remove('is-replaying');
    void wordmark.offsetWidth;
    footer.classList.add('is-replaying');
    stickers.forEach((sticker) => {
      sticker.style.left = '';
      sticker.style.top = '';
      sticker.animate([{ scale: '.65', opacity: '.6' }, { scale: '1', opacity: '1' }], {
        duration: 380,
        delay: 100 + stickers.indexOf(sticker) * 90,
        easing: 'cubic-bezier(.16,1.4,.4,1)',
      });
    });
  });
})();

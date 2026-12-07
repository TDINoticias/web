(() => {
    const visible = new Set();
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const observer = new IntersectionObserver(entries => {
        for (const {target, isIntersecting} of entries) {
            target.classList.toggle('tdi-visible', isIntersecting);
            if (isIntersecting) visible.add(target);
            else {
                visible.delete(target);
                target.classList.remove('tdi-near');
                target.style.removeProperty('--near');
            }
        }
    });
    document.querySelectorAll('.bg-medical-icon').forEach(icon => observer.observe(icon));
    let frame = 0;
    addEventListener('pointermove', event => {
        if (motion.matches || event.pointerType !== 'mouse') return;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
            for (const icon of visible) {
                const box = icon.getBoundingClientRect();
                const distance = Math.hypot(event.clientX - box.x - box.width / 2, event.clientY - box.y - box.height / 2);
                const near = Math.max(0, 1 - distance / 180);
                icon.classList.toggle('tdi-near', near > .25);
                icon.style.setProperty('--near', near.toFixed(2));
            }
        });
    }, {passive: true});
})();

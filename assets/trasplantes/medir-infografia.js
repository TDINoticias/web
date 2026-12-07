if (window.parent !== window) {
    document.documentElement.classList.add('tdi-embedded');
    const main = document.querySelector('main');
    const origin = location.protocol === 'file:' ? '*' : location.origin;
    let previous = 0;
    function measure() {
        const height = Math.ceil(Math.max(main.scrollHeight, main.getBoundingClientRect().height));
        if (height === previous || height === 0) return;
        previous = height;
        parent.postMessage({type: 'tdi-figure-height', height}, origin);
    }
    new ResizeObserver(measure).observe(main);
    document.fonts.ready.then(measure);
    measure();
}

(() => {
    const frames = [...document.querySelectorAll('iframe[data-tdi-figure]')];
    const media = [...document.querySelectorAll('audio, video')];
    const localFile = location.protocol === 'file:';
    const target = localFile ? '*' : location.origin;
    const stop = frame => { try { frame.contentWindow.postMessage({type: 'tdi-audio-stop'}, target); } catch {} };
    addEventListener('message', event => {
        if (event.origin !== (localFile ? 'null' : location.origin)) return;
        const frame = frames.find(item => item.contentWindow === event.source);
        if (!frame) return;
        const {type, height} = event.data ?? {};
        if (type === 'tdi-figure-height' && Number.isFinite(height) && height >= 180 && height <= 5000) {
            const desired = Math.ceil(height + 2);
            if (Math.abs(frame.clientHeight - desired) > 1) frame.style.height = desired + 'px';
        } else if (type === 'tdi-audio-start') {
            frames.filter(item => item !== frame).forEach(stop);
            media.forEach(item => item.pause());
        }
    });
    media.forEach(item => item.addEventListener('play', () => frames.forEach(stop)));
    document.addEventListener('tdi-reading-start', () => frames.forEach(stop));
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => { if (!entry.isIntersecting) stop(entry.target); });
    });
    frames.forEach(frame => observer.observe(frame));
})();

(() => {
    const nativeMedia = [...document.querySelectorAll('audio, video')];
    const figures = [...document.querySelectorAll('iframe[data-tdi-figure]')];
    const players = [...document.querySelectorAll('iframe[src*="www.youtube.com/embed/"]')];
    const youtube = 'https://www.youtube.com';

    function command(frame, message) {
        frame.contentWindow.postMessage(JSON.stringify(message), youtube);
    }

    function pauseYoutube(except) {
        players.filter(frame => frame !== except).forEach(frame => {
            if (frame.dataset.playing === 'true') command(frame, {event: 'command', func: 'pauseVideo', args: []});
        });
    }

    players.forEach((frame, index) => {
        const url = new URL(frame.src);
        url.searchParams.set('enablejsapi', '1');
        if (location.protocol !== 'file:') url.searchParams.set('origin', location.origin);
        frame.addEventListener('load', () => {
            command(frame, {event: 'listening', id: index, channel: 'widget'});
            command(frame, {event: 'command', func: 'addEventListener', args: ['onStateChange']});
        });
        frame.src = url.href;
    });

    addEventListener('message', event => {
        if (event.origin === youtube) {
            const frame = players.find(player => player.contentWindow === event.source);
            if (!frame || typeof event.data !== 'string') return;
            let data;
            try { data = JSON.parse(event.data); } catch { return; }
            const state = data.event === 'onStateChange' ? data.info : data.info?.playerState;
            if (typeof state !== 'number') return;
            const began = state === 1 && frame.dataset.playing !== 'true';
            frame.dataset.playing = String(state === 1);
            if (!began) return;
            nativeMedia.forEach(media => media.pause());
            figures.forEach(figure => figure.contentWindow.postMessage({type: 'tdi-audio-stop'}, location.origin));
            document.dispatchEvent(new Event('tdi-youtube-start'));
            pauseYoutube(frame);
        } else if (event.origin === location.origin && event.data?.type === 'tdi-audio-start'
                   && figures.some(figure => figure.contentWindow === event.source)) {
            pauseYoutube();
        }
    });

    nativeMedia.forEach(media => media.addEventListener('play', () => pauseYoutube()));
    document.addEventListener('tdi-reading-start', () => pauseYoutube());
    const portrait = document.querySelector('.photo-box [role=button]');
    portrait?.addEventListener('keydown', event => {
        if (event.key === ' ' || event.key === 'Enter') {
            event.preventDefault();
            portrait.click();
        }
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && document.querySelector('#single-lightbox.active')) {
            closeSingleLightbox();
            portrait?.focus({preventScroll: true});
        }
    });
})();

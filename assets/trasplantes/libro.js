const book = document.getElementById('book');
const papers = Array.from({length: 4}, (_, i) => document.getElementById('p' + (i + 1)));
const previous = document.getElementById('prev');
const next = document.getElementById('next');
const position = document.getElementById('position');
const sound = document.getElementById('sound-pageturn');
const wide = matchMedia('(min-width: 851px)');
let openPages = 0;

function showPages() {
    papers.forEach((paper, index) => {
        const flipped = index < openPages;
        paper.classList.toggle('flipped', flipped);
        paper.style.zIndex = flipped ? index + 1 : (papers.length - index) + papers.length;
        paper.children[0].inert = index !== openPages;
        paper.children[1].inert = index !== openPages - 1;
    });
    const closed = openPages === 0;
    const end = openPages === papers.length;
    const shift = closed || (!wide.matches && !end) ? 0 : book.offsetWidth * (end ? 1 : .5);
    book.style.transform = 'translateX(' + shift + 'px)';
    previous.disabled = closed;
    next.disabled = end;
    position.textContent = closed ? 'Portada' : end ? 'Contraportada' : 'Hoja ' + openPages + ' de ' + papers.length;
}

function turn(delta) {
    const target = openPages + delta;
    if (target < 0 || target > papers.length) return;
    const control = document.activeElement;
    openPages = target;
    sound.currentTime = 0;
    sound.play().catch(() => {});
    showPages();
    if (control === previous && previous.disabled) next.focus();
    if (control === next && next.disabled) previous.focus();
}

function flipPaper(number) {
    if (number === openPages + 1) turn(1);
    else if (number === openPages) turn(-1);
}

previous.onclick = () => turn(-1);
next.onclick = () => turn(1);
book.querySelectorAll('a').forEach(link => link.addEventListener('click', event => event.stopPropagation()));
document.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        turn(event.key === 'ArrowRight' ? 1 : -1);
    }
});
new ResizeObserver(showPages).observe(book);
showPages();

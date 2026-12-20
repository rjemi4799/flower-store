const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const style = document.createElement('style');
style.textContent = `
    .js-reveal {
        opacity: 0;
        transform: translateY(28px);
        transition: opacity 0.75s ease, transform 0.75s cubic-bezier(.2,.75,.25,1);
    }
    .js-reveal.is-visible {
        opacity: 1;
        transform: translateY(0);
    }
    header.is-scrolled {
        padding-top: 0.8rem;
        padding-bottom: 0.8rem;
        background: rgba(255,255,255,0.94);
        backdrop-filter: blur(12px);
    }
    .navbar a.is-active {
        color: var(--pink);
    }
    .cart-count {
        position: absolute;
        top: -0.8rem;
        right: -1rem;
        display: grid;
        min-width: 1.8rem;
        height: 1.8rem;
        place-items: center;
        border-radius: 999px;
        background: var(--pink);
        color: #fff;
        font-size: 1rem;
        font-weight: bold;
        transform: scale(0);
        transition: transform 0.25s ease;
    }
    .cart-count.is-visible {
        transform: scale(1);
    }
    header .icons a {
        position: relative;
    }
    .flower-petal {
        position: fixed;
        z-index: 9999;
        width: 8px;
        height: 12px;
        pointer-events: none;
        border-radius: 80% 20% 80% 20%;
        background: linear-gradient(135deg, #ff91bf, #dd1e7a);
        animation: petal-float 900ms ease-out forwards;
    }
    @keyframes petal-float {
        0% { opacity: 0.9; transform: translate(0,0) rotate(0deg) scale(1); }
        100% { opacity: 0; transform: translate(var(--petal-x), 55px) rotate(220deg) scale(0.2); }
    }
    .store-toast {
        position: fixed;
        right: 2rem;
        bottom: 2rem;
        z-index: 10020;
        max-width: 32rem;
        padding: 1.2rem 1.6rem;
        border-radius: 1rem;
        background: #333;
        color: #fff;
        box-shadow: 0 1rem 2.5rem rgba(0,0,0,.22);
        font-size: 1.1rem;
        opacity: 0;
        transform: translateY(2rem);
        transition: opacity .3s ease, transform .3s ease;
    }
    .store-toast.is-visible {
        opacity: 1;
        transform: translateY(0);
    }
    .back-to-top {
        position: fixed;
        right: 2rem;
        bottom: 7.5rem;
        z-index: 10010;
        width: 4.2rem;
        height: 4.2rem;
        border-radius: 50%;
        background: var(--pink);
        color: #fff;
        cursor: pointer;
        box-shadow: 0 0.8rem 2rem rgba(221,30,122,.28);
        opacity: 0;
        transform: translateY(1rem) scale(.9);
        transition: opacity .3s ease, transform .3s ease, background .25s ease;
    }
    .back-to-top.is-visible {
        opacity: 1;
        transform: translateY(0) scale(1);
    }
    .back-to-top:hover {
        background: #333;
    }
    .heart-active {
        color: var(--pink) !important;
        animation: heart-pop .35s ease;
    }
    @keyframes heart-pop {
        50% { transform: scale(1.35); }
    }
    .cart-bump {
        animation: cart-bump .45s ease;
    }
    @keyframes cart-bump {
        50% { transform: scale(1.25) rotate(-8deg); }
    }
    @media (prefers-reduced-motion: reduce) {
        .js-reveal,
        .store-toast,
        .back-to-top,
        .flower-petal {
            transition: none;
            animation: none;
        }
    }
`;
document.head.appendChild(style);

const header = document.querySelector('header');
const home = document.querySelector('.home');
const toast = document.createElement('div');
toast.className = 'store-toast';
toast.setAttribute('role', 'status');
toast.setAttribute('aria-live', 'polite');
document.body.appendChild(toast);

let toastTimer;
function showToast(message) {
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2600);
}

const backToTop = document.createElement('button');
backToTop.type = 'button';
backToTop.className = 'back-to-top';
backToTop.setAttribute('aria-label', 'Back to top');
backToTop.innerHTML = '<i class="fa-solid fa-arrow-up" aria-hidden="true"></i>';
document.body.appendChild(backToTop);

function handleScroll() {
    const scrolled = window.scrollY > 24;
    header?.classList.toggle('is-scrolled', scrolled);
    backToTop.classList.toggle('is-visible', window.scrollY > 600);
    if (home && !prefersReducedMotion.matches) {
        home.style.backgroundPosition = `center ${window.scrollY * 0.12}px`;
    }
}
window.addEventListener('scroll', handleScroll, { passive: true });
handleScroll();
backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: prefersReducedMotion.matches ? 'auto' : 'smooth' }));

const revealTargets = document.querySelectorAll('.heading, .about .row, .icons-container .icons, .products .box, .review-card, .contact-form');
revealTargets.forEach((element, index) => {
    element.classList.add('js-reveal');
    element.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
});

if ('IntersectionObserver' in window && !prefersReducedMotion.matches) {
    const revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });
    revealTargets.forEach(element => revealObserver.observe(element));
} else {
    revealTargets.forEach(element => element.classList.add('is-visible'));
}

const sections = [...document.querySelectorAll('section[id]')];
const navLinks = [...document.querySelectorAll('.navbar a')];
if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(entries => {
        const visible = entries
            .filter(entry => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        navLinks.forEach(link => {
            const href = link.getAttribute('href');
            link.classList.toggle('is-active', href === `#${visible.target.id}`);
        });
    }, { rootMargin: '-25% 0px -60%', threshold: [0.05, 0.25, 0.5] });
    sections.forEach(section => sectionObserver.observe(section));
}

let cartCount = Number(localStorage.getItem('flower-cart-count') || 0);
const cartLink = [...document.querySelectorAll('header .icons a')].find(link => link.querySelector('.fa-cart-shopping'));
const cartCountElement = document.createElement('span');
cartCountElement.className = 'cart-count';
cartLink?.appendChild(cartCountElement);

function updateCart() {
    localStorage.setItem('flower-cart-count', String(cartCount));
    cartCountElement.textContent = String(cartCount);
    cartCountElement.classList.toggle('is-visible', cartCount > 0);
}
updateCart();

document.querySelectorAll('.products .box').forEach((box, index) => {
    const heart = box.querySelector('.fa-heart')?.closest('a');
    const add = box.querySelector('a[href="#"]')?.parentElement?.querySelectorAll('a')[1];
    const storedFavorite = localStorage.getItem(`flower-favorite-${index}`) === 'true';

    if (heart) {
        heart.setAttribute('href', 'javascript:void(0)');
        heart.setAttribute('aria-label', 'Toggle favorite');
        if (storedFavorite) heart.querySelector('i')?.classList.add('heart-active');
        heart.addEventListener('click', event => {
            event.preventDefault();
            const icon = heart.querySelector('i');
            icon?.classList.toggle('heart-active');
            const active = icon?.classList.contains('heart-active') || false;
            localStorage.setItem(`flower-favorite-${index}`, String(active));
            showToast(active ? 'Added to your favorite flowers' : 'Removed from your favorites');
        });
    }

    if (add) {
        add.setAttribute('href', 'javascript:void(0)');
        add.addEventListener('click', event => {
            event.preventDefault();
            cartCount += 1;
            updateCart();
            cartLink?.querySelector('.fa-cart-shopping')?.classList.remove('cart-bump');
            void cartLink?.offsetWidth;
            cartLink?.querySelector('.fa-cart-shopping')?.classList.add('cart-bump');
            showToast('Flower pot added to your cart');
        });
    }

    const share = box.querySelector('.fa-share-from-square')?.closest('a');
    share?.setAttribute('href', 'javascript:void(0)');
    share?.addEventListener('click', async event => {
        event.preventDefault();
        const productName = box.querySelector('.content h3')?.textContent || 'Flower pot';
        try {
            if (navigator.share) {
                await navigator.share({ title: productName, text: `Look at this ${productName}!`, url: location.href });
            } else if (navigator.clipboard) {
                await navigator.clipboard.writeText(location.href);
                showToast('Product link copied');
            }
        } catch (error) {
            if (error?.name !== 'AbortError') showToast('Sharing is unavailable');
        }
    });

    if (!prefersReducedMotion.matches) {
        box.addEventListener('mousemove', event => {
            const rect = box.getBoundingClientRect();
            const x = (event.clientX - rect.left) / rect.width - 0.5;
            const y = (event.clientY - rect.top) / rect.height - 0.5;
            box.style.transform = `translateY(-0.5rem) perspective(900px) rotateX(${-y * 4}deg) rotateY(${x * 5}deg)`;
        });
        box.addEventListener('mouseleave', () => {
            box.style.transform = '';
        });
    }
});

document.querySelectorAll('a[href="#"]').forEach(link => {
    link.addEventListener('click', event => {
        if (!link.closest('.navbar') && !link.closest('.icons') && !link.closest('.box')) {
            event.preventDefault();
        }
    });
});

if (!prefersReducedMotion.matches) {
    let lastPetal = 0;
    window.addEventListener('pointermove', event => {
        const now = performance.now();
        if (now - lastPetal < 55) return;
        lastPetal = now;
        const petal = document.createElement('span');
        petal.className = 'flower-petal';
        petal.style.left = `${event.clientX}px`;
        petal.style.top = `${event.clientY}px`;
        petal.style.setProperty('--petal-x', `${(Math.random() - 0.5) * 40}px`);
        petal.style.transform = `rotate(${Math.random() * 180}deg)`;
        document.body.appendChild(petal);
        window.setTimeout(() => petal.remove(), 950);
    }, { passive: true });
}

const contactForm = document.querySelector('.contact-form');
contactForm?.addEventListener('submit', event => {
    event.preventDefault();
    if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        return;
    }
    const submit = contactForm.querySelector('button[type="submit"]');
    const originalText = submit?.textContent;
    if (submit) {
        submit.textContent = 'Message sent!';
        submit.disabled = true;
    }
    showToast('Thank you! Your message has been sent.');
    contactForm.reset();
    window.setTimeout(() => {
        if (submit) {
            submit.textContent = originalText;
            submit.disabled = false;
        }
    }, 2200);
});
export function animatePageLoad() {
    gsap.from('#sidebar', { duration: 0.5, x: -300, ease: 'power2.out' });
    gsap.from('main', { duration: 0.5, opacity: 0, ease: 'power2.out' });
}

export function animateTaskIn(taskEl) {
    gsap.from(taskEl, { duration: 0.3, opacity: 0, y: 20, ease: 'power2.out' });
}

export function animateTaskOut(taskEl, onComplete) {
    gsap.to(taskEl, { duration: 0.3, opacity: 0, x: -50, ease: 'power2.in', onComplete });
}

export function animateModalOpen(modalEl) {
    gsap.to(modalEl, { duration: 0.3, scale: 1, opacity: 1, ease: 'power2.out' });
}

export function animateModalClose(modalEl, onComplete) {
    gsap.to(modalEl, { duration: 0.3, scale: 0.95, opacity: 0, ease: 'power2.in', onComplete });
}
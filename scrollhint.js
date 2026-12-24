document.addEventListener('DOMContentLoaded', function () {
    const leftColumn = document.querySelector('.left-column');
    const bottomSections = document.querySelector('.left-column-bottom-sections');
    const stickyRow = document.querySelector('.left-column .row');
    const scrollHintBtn = document.getElementById('sidebar-scroll-hint');
    const scrollTopBtn = document.getElementById('sidebar-scroll-top');

    if (!leftColumn || !scrollHintBtn || !scrollTopBtn) {
        return;
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = null;

    function setButtonVisibility(button, visible) {
        button.classList.toggle('is-visible', visible);
        button.setAttribute('aria-hidden', visible ? 'false' : 'true');
        button.tabIndex = visible ? 0 : -1;
    }

    function updateScrollCue() {
        rafId = null;

        const styles = window.getComputedStyle(leftColumn);
        const isSidebarMode = styles.position === 'fixed';
        const maxScroll = leftColumn.scrollHeight - leftColumn.clientHeight;

        if (!isSidebarMode || maxScroll <= 24) {
            setButtonVisibility(scrollHintBtn, false);
            setButtonVisibility(scrollTopBtn, false);
            return;
        }

        const remaining = maxScroll - leftColumn.scrollTop;
        const showDownCue = remaining > 36;
        const showTopCue = !showDownCue && leftColumn.scrollTop > 40;

        setButtonVisibility(scrollHintBtn, showDownCue);
        setButtonVisibility(scrollTopBtn, showTopCue);
    }

    function scheduleUpdate() {
        if (rafId !== null) return;
        rafId = window.requestAnimationFrame(updateScrollCue);
    }

    scrollHintBtn.addEventListener('click', function () {
        const behavior = prefersReducedMotion.matches ? 'auto' : 'smooth';
        const step = Math.max(220, Math.round(leftColumn.clientHeight * 0.65));
        const maxScroll = leftColumn.scrollHeight - leftColumn.clientHeight;
        const targetTop = Math.min(maxScroll, leftColumn.scrollTop + step);

        leftColumn.scrollTo({
            top: targetTop,
            behavior
        });
    });

    scrollTopBtn.addEventListener('click', function () {
        const behavior = prefersReducedMotion.matches ? 'auto' : 'smooth';
        leftColumn.scrollTo({
            top: 0,
            behavior
        });
    });

    // Smoothly scroll to #support or #webapp inside sidebar (desktop/tablet) or mobile drawer
    ['#support', '#webapp'].forEach(selector => {
        const targetSection = document.querySelector(selector);
        if (!targetSection) return;

        document.querySelectorAll(`a[href="${selector}"]`).forEach(link => {
            link.addEventListener('click', function (e) {
                e.preventDefault();
                const behavior = prefersReducedMotion.matches ? 'auto' : 'smooth';
                const isSidebarMode = window.getComputedStyle(leftColumn).position === 'fixed';

                if (isSidebarMode) {
                    const maxScroll = leftColumn.scrollHeight - leftColumn.clientHeight;
                    const rowBottom = stickyRow ? stickyRow.getBoundingClientRect().bottom : 210;
                    const sectionTop = targetSection.getBoundingClientRect().top;
                    const targetTop = Math.min(maxScroll, Math.max(0, leftColumn.scrollTop + sectionTop - rowBottom - 14));
                    leftColumn.scrollTo({ top: targetTop, behavior });
                } else if (typeof window.openMobileDrawer === 'function' && typeof window.isMobileDrawerMode === 'function' && window.isMobileDrawerMode()) {
                    const drawer = document.getElementById('mobile-menu-drawer');
                    if (drawer && drawer.classList.contains('is-open') && typeof window.scrollDrawerToSelector === 'function') {
                        window.scrollDrawerToSelector(selector);
                    } else {
                        window.openMobileDrawer(selector);
                    }
                } else {
                    const navHeight = 62;
                    const targetY = window.scrollY + targetSection.getBoundingClientRect().top - navHeight;
                    window.scrollTo({ top: Math.max(0, targetY), behavior });
                }
            });
        });
    });

    leftColumn.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    window.addEventListener('load', scheduleUpdate);

    if (typeof ResizeObserver === 'function') {
        const observer = new ResizeObserver(scheduleUpdate);
        observer.observe(leftColumn);
        if (bottomSections) {
            observer.observe(bottomSections);
        }
    }

    updateScrollCue();
});

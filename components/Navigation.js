"use client";

import { usePathname } from "next/navigation";
import { useState, useContext, useEffect, useRef } from "react";
import { ThemeToggle, ThemeContext } from "./ThemeSwitcher";

export default function Navigation() {
	const pathname = usePathname();
	const isHomePage = pathname === "/";
	const [isMenuOpen, setIsMenuOpen] = useState(false);
	const [isMenuClosing, setIsMenuClosing] = useState(false);
	const [showHomeLogo, setShowHomeLogo] = useState(false);
	const [hasMountedNav, setHasMountedNav] = useState(false);
	const { theme, mounted } = useContext(ThemeContext);

	const navLinksContainerRef = useRef(null);
	const activeNavLinkRef = useRef(null);
	const selectedNavLinkRef = useRef(null);
	const indicatorResetTimeoutRef = useRef(null);
	const indicatorHideTimeoutRef = useRef(null);
	const indicatorReturnTimeoutRef = useRef(null);
	const indicatorMotionRafRef = useRef({ outer: null, inner: null });
	const currentIndicatorXRef = useRef(0);
	const isIndicatorVisibleRef = useRef(false);
	const isHoveringNavItemRef = useRef(false);
	const navItemMetricsRef = useRef(new Map());
	const [navIndicator, setNavIndicator] = useState({ x: 0, w: 0, windup: 0, visible: false });
	const [allowIndicatorMotion, setAllowIndicatorMotion] = useState(false);
	const [isIndicatorReturning, setIsIndicatorReturning] = useState(false);

	const isAutoScrollingRef = useRef(false);
	const scrollEndTimeoutRef = useRef(null);
	const handleScrollRef = useRef(null);
	const scrollYRef = useRef(0);
	const menuCloseTimeoutRef = useRef(null);

	const logoSrc = (mounted && theme === 'light')
		? "/images/logo-ricardo-zea-for-light.svg"
		: "/images/logo-ricardo-zea-for-dark.svg";

	const navItems = [
		{ href: '#projects', label: 'Projects', targetId: 'projects' },
		{ href: '#skills', label: 'Skills', targetId: 'skills' },
		{ href: '#data', label: 'Data', targetId: 'data' },
		{ href: '#testimonials', label: 'Testimonials', targetId: 'testimonials' },
		{ href: '#about', label: 'About', targetId: 'about' },
		{ href: '#authoring', label: 'Writing', targetId: 'authoring' },
		{ href: '#contact', label: 'Contact', targetId: 'contact' },
	];

	const navItemsCount = navItems.length;
	const NAV_INDICATOR_RESET_MS = 3000;
	const NAV_INDICATOR_MORPH_MS = 360;
	const NAV_INDICATOR_RETURN_WINDUP_MS = 90;
	const NAV_INDICATOR_RETURN_TOTAL_MS = NAV_INDICATOR_RETURN_WINDUP_MS + NAV_INDICATOR_MORPH_MS;
	const NAV_ITEM_ANIMATION_MS = 280;
	const NAV_ITEM_CLOSE_STAGGER_MS = 20;
	const MOBILE_MENU_INTERACTIVE_COUNT = navItemsCount + 1; // includes theme toggle
	const MOBILE_MENU_CLOSE_DURATION = NAV_ITEM_ANIMATION_MS + ((MOBILE_MENU_INTERACTIVE_COUNT - 1) * NAV_ITEM_CLOSE_STAGGER_MS);
	const navLinksStyles = {
		'--nav-item-count': MOBILE_MENU_INTERACTIVE_COUNT,
		'--nav-close-stagger-ms': `${NAV_ITEM_CLOSE_STAGGER_MS}ms`,
	};

	const clearMenuCloseTimer = () => {
		if (menuCloseTimeoutRef.current) {
			clearTimeout(menuCloseTimeoutRef.current);
			menuCloseTimeoutRef.current = null;
		}
	};

	const closeMenu = () => {
		if (!isMenuOpen) return 0;
		if (isMenuClosing) return MOBILE_MENU_CLOSE_DURATION;

		setIsMenuClosing(true);
		clearMenuCloseTimer();
		menuCloseTimeoutRef.current = setTimeout(() => {
			setIsMenuOpen(false);
			setIsMenuClosing(false);
			menuCloseTimeoutRef.current = null;
		}, MOBILE_MENU_CLOSE_DURATION);

		return MOBILE_MENU_CLOSE_DURATION;
	};

	const openMenu = () => {
		clearMenuCloseTimer();
		setIsMenuClosing(false);
		setIsMenuOpen(true);
	};

	const toggleMenu = () => {
		if (isMenuOpen) {
			if (isMenuClosing) {
				clearMenuCloseTimer();
				setIsMenuClosing(false);
				return;
			}
			closeMenu();
			return;
		}
		openMenu();
	};

	const getPostCloseDelay = (closeDelay) => (closeDelay > 0 ? closeDelay + 50 : 50);

	const clearIndicatorResetTimer = () => {
		if (indicatorResetTimeoutRef.current) {
			clearTimeout(indicatorResetTimeoutRef.current);
			indicatorResetTimeoutRef.current = null;
		}
	};

	const clearIndicatorHideTimer = () => {
		if (indicatorHideTimeoutRef.current) {
			clearTimeout(indicatorHideTimeoutRef.current);
			indicatorHideTimeoutRef.current = null;
		}
	};

	const clearIndicatorReturnTimer = () => {
		if (indicatorReturnTimeoutRef.current) {
			clearTimeout(indicatorReturnTimeoutRef.current);
			indicatorReturnTimeoutRef.current = null;
		}
	};

	const cancelIndicatorMotionRaf = () => {
		if (indicatorMotionRafRef.current.outer !== null) {
			window.cancelAnimationFrame(indicatorMotionRafRef.current.outer);
			indicatorMotionRafRef.current.outer = null;
		}
		if (indicatorMotionRafRef.current.inner !== null) {
			window.cancelAnimationFrame(indicatorMotionRafRef.current.inner);
			indicatorMotionRafRef.current.inner = null;
		}
	};

	const hideNavIndicator = ({ immediate = false } = {}) => {
		activeNavLinkRef.current = null;
		cancelIndicatorMotionRaf();
		clearIndicatorReturnTimer();
		setIsIndicatorReturning(false);

		if (immediate) {
			clearIndicatorHideTimer();
			isIndicatorVisibleRef.current = false;
			setAllowIndicatorMotion(false);
			setNavIndicator((prev) => (prev.visible ? { ...prev, visible: false } : prev));
			return;
		}

		if (!isIndicatorVisibleRef.current) {
			return;
		}

		isIndicatorVisibleRef.current = false;
		setNavIndicator((prev) => ({ ...prev, visible: false }));

		clearIndicatorHideTimer();
		indicatorHideTimeoutRef.current = setTimeout(() => {
			indicatorHideTimeoutRef.current = null;
			if (!isIndicatorVisibleRef.current) {
				setAllowIndicatorMotion(false);
			}
		}, NAV_INDICATOR_MORPH_MS);
	};

	useEffect(() => () => {
		clearMenuCloseTimer();
		clearIndicatorResetTimer();
		clearIndicatorHideTimer();
		clearIndicatorReturnTimer();
		cancelIndicatorMotionRaf();
	}, []);

	const cacheNavItemMetrics = () => {
		const container = navLinksContainerRef.current;
		if (!container) return;

		const containerRect = container.getBoundingClientRect();
		const nextMetrics = new Map();
		const navLinks = container.querySelectorAll('a[data-nav-item]');

		navLinks.forEach((link) => {
			const targetId = link.getAttribute('data-target-id');
			if (!targetId) return;

			const linkRect = link.getBoundingClientRect();
			nextMetrics.set(targetId, {
				x: linkRect.left - containerRect.left,
				w: linkRect.width,
			});
		});

		navItemMetricsRef.current = nextMetrics;
	};

	const updateNavIndicator = (el, targetId, { returning = false } = {}) => {
		if (!navLinksContainerRef.current || !el) return;
		if (
			!returning &&
			isIndicatorVisibleRef.current &&
			indicatorHideTimeoutRef.current === null &&
			activeNavLinkRef.current === el
		) {
			return;
		}
		activeNavLinkRef.current = el;

		const resolvedTargetId = targetId || el.getAttribute('data-target-id');
		const cachedMetrics = resolvedTargetId
			? navItemMetricsRef.current.get(resolvedTargetId)
			: null;

		let nextX;
		let nextW;
		if (cachedMetrics) {
			nextX = cachedMetrics.x;
			nextW = cachedMetrics.w;
		} else {
			const containerRect = navLinksContainerRef.current.getBoundingClientRect();
			const linkRect = el.getBoundingClientRect();
			nextX = linkRect.left - containerRect.left;
			nextW = linkRect.width;
		}

		let windupPx = 0;
		clearIndicatorReturnTimer();
		if (returning) {
			const deltaX = nextX - currentIndicatorXRef.current;
			if (Math.abs(deltaX) > 1) {
				windupPx = -Math.sign(deltaX) * Math.min(11, Math.max(7, Math.abs(deltaX) * 0.08));
			}
			setIsIndicatorReturning(true);
			indicatorReturnTimeoutRef.current = setTimeout(() => {
				indicatorReturnTimeoutRef.current = null;
				setIsIndicatorReturning(false);
			}, NAV_INDICATOR_RETURN_TOTAL_MS);
		} else {
			setIsIndicatorReturning(false);
		}

		currentIndicatorXRef.current = nextX;
		const wasVisible = isIndicatorVisibleRef.current;
		const isMidDisappear = indicatorHideTimeoutRef.current !== null;
		clearIndicatorHideTimer();
		isIndicatorVisibleRef.current = true;

		setNavIndicator({
			x: nextX,
			w: nextW,
			windup: windupPx,
			visible: true,
		});

		if (wasVisible || isMidDisappear) {
			cancelIndicatorMotionRaf();
			setAllowIndicatorMotion(true);
			return;
		}

		cancelIndicatorMotionRaf();
		indicatorMotionRafRef.current.outer = window.requestAnimationFrame(() => {
			indicatorMotionRafRef.current.outer = null;
			void navLinksContainerRef.current?.offsetWidth;
			if (isIndicatorVisibleRef.current) {
				setAllowIndicatorMotion(true);
			}
		});
	};

	const restoreSelectedNavIndicator = () => {
		clearIndicatorResetTimer();
		const selectedLink = selectedNavLinkRef.current;
		if (selectedLink && document.contains(selectedLink)) {
			updateNavIndicator(selectedLink, undefined, { returning: true });
			return;
		}

		selectedNavLinkRef.current = null;
		hideNavIndicator();
	};

	const scheduleIndicatorReset = () => {
		clearIndicatorResetTimer();
		if (activeNavLinkRef.current === selectedNavLinkRef.current) {
			return;
		}

		indicatorResetTimeoutRef.current = setTimeout(() => {
			indicatorResetTimeoutRef.current = null;
			restoreSelectedNavIndicator();
		}, NAV_INDICATOR_RESET_MS);
	};

	const handleNavItemMouseEnter = (el) => {
		isHoveringNavItemRef.current = true;
		clearIndicatorResetTimer();
		updateNavIndicator(el);
	};

	const handleNavItemMouseLeave = () => {
		isHoveringNavItemRef.current = false;
		scheduleIndicatorReset();
	};

	const handleNavItemFocus = (el) => {
		clearIndicatorResetTimer();
		updateNavIndicator(el);
	};

	const handleNavItemBlur = () => {
		if (!indicatorResetTimeoutRef.current) {
			scheduleIndicatorReset();
		}
	};

	useEffect(() => {
		const animationFrame = window.requestAnimationFrame(() => {
			setHasMountedNav(true);
		});

		return () => {
			window.cancelAnimationFrame(animationFrame);
		};
	}, []);

	useEffect(() => {
		if (isMenuOpen) {
			// Save current scroll position
			scrollYRef.current = window.scrollY;
			document.body.style.position = 'fixed';
			document.body.style.top = `-${scrollYRef.current}px`;
			document.body.style.width = '100%';
		} else {
			// Restore scroll position
			const savedScrollY = scrollYRef.current;
			document.body.style.position = '';
			document.body.style.top = '';
			document.body.style.width = '';
			// Force instant scrolling to prevent visual jump
			window.scrollTo({
				top: savedScrollY,
				behavior: 'instant'
			});
		}
		// Cleanup to ensure styles are removed if component unmounts
		return () => {
			document.body.style.position = '';
			document.body.style.top = '';
			document.body.style.width = '';
		};
	}, [isMenuOpen]);

	useEffect(() => {
		if (!isHomePage) {
			setShowHomeLogo(true);
			return;
		}

		const hero = document.getElementById('home') || document.querySelector('.hero');
		if (!hero) {
			setShowHomeLogo(true);
			return;
		}

		let cachedThreshold = 0;
		let lastShowLogo = false;
		const updateThreshold = () => {
			const heroHeading = document.querySelector('h1.heading-hero.hero-title');
			cachedThreshold = heroHeading
				? heroHeading.getBoundingClientRect().bottom + window.scrollY
				: hero.offsetHeight;
		};

		const handleScroll = () => {
			if (isAutoScrollingRef.current) return;
			const shouldShow = window.scrollY >= cachedThreshold;
			if (shouldShow !== lastShowLogo) {
				lastShowLogo = shouldShow;
				setShowHomeLogo(shouldShow);
			}
		};

		handleScrollRef.current = handleScroll;

		updateThreshold();
		handleScroll();
		window.addEventListener('scroll', handleScroll, { passive: true });
		window.addEventListener('resize', updateThreshold, { passive: true });

		return () => {
			window.removeEventListener('scroll', handleScroll);
			window.removeEventListener('resize', updateThreshold);
			handleScrollRef.current = null;
		};
	}, [isHomePage]);

	useEffect(() => {
		const onScroll = () => {
			if (!isAutoScrollingRef.current) return;
			if (scrollEndTimeoutRef.current) {
				clearTimeout(scrollEndTimeoutRef.current);
			}

			scrollEndTimeoutRef.current = setTimeout(() => {
				isAutoScrollingRef.current = false;
				if (handleScrollRef.current) {
					handleScrollRef.current();
				}
			}, 150);
		};

		window.addEventListener('scroll', onScroll, { passive: true });

		return () => {
			window.removeEventListener('scroll', onScroll);
			if (scrollEndTimeoutRef.current) {
				clearTimeout(scrollEndTimeoutRef.current);
				scrollEndTimeoutRef.current = null;
			}
		};
	}, []);

	useEffect(() => {
		if (!isHomePage || isMenuOpen) return;

		let sectionCache = [];
		const updateSectionCache = () => {
			sectionCache = navItems.map((item) => {
				const section = document.getElementById(item.targetId);
				if (!section) return null;
				return {
					targetId: item.targetId,
					top: section.offsetTop,
					bottom: section.offsetTop + section.offsetHeight,
				};
			}).filter(Boolean);
		};

		const updateIndicatorOnScroll = () => {
			if (isAutoScrollingRef.current) return;
			if (window.__scrollingToTop) {
				clearIndicatorResetTimer();
				selectedNavLinkRef.current = null;
				hideNavIndicator();
				return;
			}

			if (window.scrollY < 100) {
				selectedNavLinkRef.current = null;
				if (!isHoveringNavItemRef.current) {
					clearIndicatorResetTimer();
					hideNavIndicator();
				}
				return;
			}

			const isAtPageBottom =
				window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 20;
			const scrollPos = window.scrollY + 150;

			let matchedSection = null;
			if (isAtPageBottom && sectionCache.length > 0) {
				matchedSection = sectionCache[sectionCache.length - 1];
			} else {
				for (const cached of sectionCache) {
					if (scrollPos >= cached.top && scrollPos < cached.bottom) {
						matchedSection = cached;
						break;
					}
				}
			}

			if (matchedSection) {
				const navLink = navLinksContainerRef.current?.querySelector(`a[href="#${matchedSection.targetId}"]`);
				if (navLink) {
					selectedNavLinkRef.current = navLink;
					if (!isHoveringNavItemRef.current) {
						clearIndicatorResetTimer();
						if (activeNavLinkRef.current !== navLink) {
							updateNavIndicator(navLink, matchedSection.targetId);
						}
					}
				}
			}
		};

		cacheNavItemMetrics();
		updateSectionCache();
		updateIndicatorOnScroll();
		window.addEventListener('scroll', updateIndicatorOnScroll, { passive: true });
		window.addEventListener('resize', updateSectionCache, { passive: true });
		window.addEventListener('resize', cacheNavItemMetrics, { passive: true });
		return () => {
			window.removeEventListener('scroll', updateIndicatorOnScroll);
			window.removeEventListener('resize', updateSectionCache);
			window.removeEventListener('resize', cacheNavItemMetrics);
		};
	}, [isHomePage, isMenuOpen]);

	useEffect(() => {
		if (!isMenuOpen) return;
		clearIndicatorResetTimer();
		isHoveringNavItemRef.current = false;
		hideNavIndicator({ immediate: true });
	}, [isMenuOpen]);

	useEffect(() => {
		const onResize = () => {
			if (isMenuOpen) return;
			cacheNavItemMetrics();
			if (!navIndicator.visible) return;
			if (!activeNavLinkRef.current) return;
			updateNavIndicator(activeNavLinkRef.current);
		};

		window.addEventListener('resize', onResize);
		return () => window.removeEventListener('resize', onResize);
	}, [isMenuOpen, navIndicator.visible]);

	useEffect(() => {
		if (!hasMountedNav) return;
		let isCancelled = false;
		const animationFrame = window.requestAnimationFrame(() => {
			cacheNavItemMetrics();
		});

		if (document.fonts?.ready) {
			document.fonts.ready.then(() => {
				if (!isCancelled) {
					cacheNavItemMetrics();
				}
			});
		}

		return () => {
			isCancelled = true;
			window.cancelAnimationFrame(animationFrame);
		};
	}, [hasMountedNav, pathname]);

	const handleNavClick = (targetId, clickedLink) => {
		clearIndicatorResetTimer();

		if (targetId !== 'home') {
			const resolvedLink =
				clickedLink ||
				navLinksContainerRef.current?.querySelector(`a[href="#${targetId}"]`) ||
				null;
			if (resolvedLink) {
				selectedNavLinkRef.current = resolvedLink;
				updateNavIndicator(resolvedLink, targetId);
			}

			isAutoScrollingRef.current = true;
			if (scrollEndTimeoutRef.current) {
				clearTimeout(scrollEndTimeoutRef.current);
			}
			scrollEndTimeoutRef.current = setTimeout(() => {
				isAutoScrollingRef.current = false;
				if (handleScrollRef.current) {
					handleScrollRef.current();
				}
			}, 1000);
			setShowHomeLogo(true);
		}

		const closeDelay = closeMenu();
		const scrollDelay = getPostCloseDelay(closeDelay);

		// If not on homepage, navigate to homepage with hash
		if (!isHomePage) {
			window.location.href = `/#${targetId}`;
			return;
		}

		const element = document.getElementById(targetId);
		if (element) {
			// Update URL with hash
			window.history.pushState(null, '', `/#${targetId}`);

			// Use setTimeout to allow the menu close effect to run first (unlocking body)
			setTimeout(() => {
				element.scrollIntoView({ behavior: "smooth", block: "start" });
			}, scrollDelay);
		}
	};

	const handleSkipToContent = (e) => {
		e.preventDefault();
		const heroMain = document.getElementById('hero-main');
		if (heroMain) {
			heroMain.scrollIntoView({ behavior: "smooth", block: "start" });
			heroMain.focus();
			return;
		}

		const mainHeading = document.querySelector('h1');
		if (mainHeading) {
			mainHeading.scrollIntoView({ behavior: "smooth", block: "start" });
			mainHeading.focus();
		}
	};

	const handleHomeClick = (e) => {
		if (!isHomePage) return;
		e.preventDefault();
		clearIndicatorResetTimer();
		selectedNavLinkRef.current = null;
		scrollYRef.current = 0;
		const closeDelay = closeMenu();
		const scrollDelay = getPostCloseDelay(closeDelay);
		hideNavIndicator();
		isAutoScrollingRef.current = true;
		window.history.pushState(null, '', '/');
		setTimeout(() => {
			window.scrollTo({ top: 0, behavior: 'smooth' });
		}, scrollDelay);
	};

	return (
		<div className="navbar-wrapper">
			<nav
				className={`main-nav-container ${isHomePage ? "home" : ""} ${isHomePage && showHomeLogo ? "show-home-logo" : ""} ${isMenuOpen ? "menu-open" : ""} ${isMenuClosing ? "menu-closing" : ""}`}
			>
				<div className="nav-inner-container">
					<a
						href="/"
						className="nav-logo"
						onClick={handleHomeClick}
						tabIndex={-1}
					>
						<img
							src={logoSrc}
							alt="Ricardo Zea Logo"
							className="object-contain drop-shadow-lg"
							fetchPriority="high"
							width="200"
							height="60"
						/>
					</a>

					<button
						className="hamburger-btn"
						onClick={toggleMenu}
						aria-label="Toggle menu"
						aria-expanded={isMenuOpen}
					>
						<span></span>
						<span></span>
						<span></span>
					</button>

					<div
						className={`nav-links-container${hasMountedNav ? ' nav-mounted' : ''}`}
						ref={navLinksContainerRef}
						style={navLinksStyles}
						onMouseLeave={handleNavItemMouseLeave}
					>
						<span
							className={`nav-hover-indicator${navIndicator.visible ? ' is-visible' : ''}${allowIndicatorMotion ? ' is-motion' : ''}${isIndicatorReturning ? ' is-returning' : ''}`}
							aria-hidden="true"
							style={{
								'--nav-indicator-x': `${navIndicator.x}px`,
								'--nav-indicator-w': `${navIndicator.w}px`,
								'--nav-return-windup': `${navIndicator.windup}px`,
							}}
						>
							<span className="nav-indicator-box">
								<span className="nav-indicator-corner is-tl" />
								<span className="nav-indicator-corner is-tr" />
								<span className="nav-indicator-corner is-bl" />
								<span className="nav-indicator-corner is-br" />
							</span>
						</span>
						{navItems.map((item, index) => (
							<a
								key={item.targetId}
								href={item.href}
								data-nav-item
								data-target-id={item.targetId}
								style={{
							'--nav-item-index': index,
						}}
								onMouseEnter={(e) => handleNavItemMouseEnter(e.currentTarget)}
								onMouseLeave={handleNavItemMouseLeave}
								onFocus={(e) => handleNavItemFocus(e.currentTarget)}
								onBlur={handleNavItemBlur}
								onClick={(e) => {
									e.preventDefault();
									handleNavClick(item.targetId, e.currentTarget);
								}}
							>
								{item.label}
							</a>
						))}
						<ThemeToggle
						data-nav-item
						style={{
							'--nav-item-index': navItems.length,
						}}
						onToggle={closeMenu}
							onMouseEnter={(e) => handleNavItemMouseEnter(e.currentTarget)}
							onMouseLeave={handleNavItemMouseLeave}
							onFocus={(e) => handleNavItemFocus(e.currentTarget)}
							onBlur={handleNavItemBlur}
						/>
					</div>
				</div>
			</nav>
		</div>
	);
}

'use client';

import { useEffect, useState, useRef } from 'react';
import dynamic from "next/dynamic";
import Image from "next/image";
import Navigation from "../components/Navigation";
import HeroLogo from "../components/HeroLogo";
import { AuraCardFrame } from "../components/ShaderAura";
import { Tooltip } from "../components/Tooltip";
import { ExternalLink } from "../components/ExternalLink";
import heroBg from "../public/images/background-image-real.webp";

// Defer below-the-fold components
const Footer = dynamic(() => import("../components/Footer"), { ssr: false });
const SocialIcons = dynamic(() => import('../components/SocialIcons'), { ssr: false });
const ContactForm = dynamic(() => import('../components/ContactForm'), { ssr: false });
// const LogoTicker = dynamic(() => import('../components/LogoTicker'), { ssr: false });

const MotionBurst = dynamic(
	() => import("../components/MotionBurst").then((mod) => mod.MotionBurst || mod.default),
	{ ssr: false, loading: () => null }
);

const HeroBeams = dynamic(() => import("../components/HeroBeams"), {
	ssr: false,
	loading: () => null,
});

const AboutImageTransitionTolexia = dynamic(
	() => import("../components/AboutImageTransitionTolexia"),
	{ ssr: false, loading: () => null }
);

const Modal = dynamic(() => import("../components/Modal"), { ssr: false });

import {
	ArrowRight,
	Tag,
	PenNibIcon,
	Quotes,
	GraduationCap,
	Certificate,
	MouseMiddleClick,
	Pen,
	DownloadSimple,
	ArrowUpRight,
	Envelope,
	CursorClickIcon,
	FigmaLogoIcon,
	PersonSimpleCircleIcon,
	SparkleIcon,
	FadersIcon,
	CodeIcon,
	HandTapIcon,
	TextAaIcon,
	RankingIcon
} from '@phosphor-icons/react/ssr';

export default function Home() {
	const [aboutVisible, setAboutVisible] = useState(false);
	const aboutRef = useRef(null);

	const handleColorRampScroll = (e) => {
		e.preventDefault();
		const el = document.getElementById('color-ramp');
		if (!el) return;
		const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
		window.history.pushState(null, '', '/#color-ramp');
	};

	useEffect(() => {
		const hash = window.location.hash;
		if (!hash || hash.length <= 1) return;
		const targetId = decodeURIComponent(hash.slice(1));

		let attempts = 0;
		const maxAttempts = 30;
		const tryScroll = () => {
			const el = document.getElementById(targetId);
			if (el) {
				el.scrollIntoView({ behavior: 'smooth', block: 'start' });
				return;
			}

			attempts += 1;
			if (attempts >= maxAttempts) return;
			setTimeout(tryScroll, 50);
		};

		setTimeout(tryScroll, 0);
	}, []);

	useEffect(() => {
		if (aboutVisible) return;
		const target = aboutRef.current;
		if (!target) return;
		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) {
					setAboutVisible(true);
					observer.disconnect();
				}
			},
			{ rootMargin: '800px 0px 800px 0px', threshold: 0 }
		);
		observer.observe(target);
		return () => observer.disconnect();
	}, [aboutVisible]);

	return (
		<>
			<Navigation />
			{/* Hero Section */}
			<header id="home" className="hero">
				<Image
					src={heroBg}
					alt=""
					fill
					priority
					sizes="100vw"
					className="hero-bg"
					placeholder="empty"
				/>
				<HeroBeams />
				<div id="start-content" className="hero-content flex flex-col max-w-[1440px] mx-auto relative z-2 p-6 pt-20 md:p-14 md:pt-20">

					{/* Main Content */}
					<div id="hero-main" className="hero-main" tabIndex={-1}>

						{/* Logo */}
						<div className="inline-block reveal reveal-slide" data-reveal-delay="0" data-reveal-stagger="0.12" aria-label="Ricardo Zea Logo">
							<HeroLogo />
						</div>

						{/* Hero Title */}
						<h1 className="heading-hero hero-title" aria-label="Sr. Web & UI/UX Designer">
							<span className="inline-block">Sr.</span>

							{/* Design Engineer */}
							{/*<span className="hero-title-info hero-title-gradient inline-block text-nowrap reveal reveal-slide" data-reveal-delay="0.1" data-reveal-stagger="0.08" data-reveal-index="4">Design Engineer</span>*/}

							{/* Web UI/UX Designer */}
							<span className="hero-title-brand hero-title-gradient-red inline-block">Product</span>
							<span className="inline-block">&</span>
							<span className="hero-title-info hero-title-gradient-blue inline-block text-nowrap">UI/UX Designer</span>
						</h1>

						{/* Hero Description */}
						<div
							className="hero-description-group flex flex-wrap items-baseline reveal reveal-slide"
							data-reveal-delay="0.4"
							data-reveal-stagger="0.12"
							data-reveal-index="4"
						>
							<p className="text-description hero-description">
								<span className="strikethrough">Crafting digital experiences</span>…{"\u00A0"}
							</p>
							<div className="flex flex-col">
								<p className="text-description hero-description !mb-1">
									Well, I've been doing this for a little while 😊
								</p>
								<p className="text-body hero-subdescription text-persistent-light">
									Turning complex, data-heavy products into clear, accessible interfaces.
								</p>
							</div>
						</div>
					</div>

					{/* CTA Button */}
					<div className="hero-cta reveal reveal-slide" data-reveal-delay="0.5" data-reveal-stagger="0.12" data-reveal-index="5">
						<span
							className="glow-button-wrap"
							data-reveal-delay="0.5"
							data-reveal-stagger="0.12"
							data-reveal-index="5"
						>
							<a href="#projects" className="cta-button button-primary glow-button">
								View Projects
							</a>
						</span>
						<span
							data-reveal-delay="0.5"
							data-reveal-stagger="0.12"
							data-reveal-index="6"
						>
							<a href="#contact" className="cta-button button-secondary glow-button">
								Contact Me
							</a>
						</span>
					</div>

					{/* Shipped Project callout */}
					<AuraCardFrame
						as="aside"
						className="shipped-card reveal reveal-slide"
						data-reveal-delay="0.6"
						aria-labelledby="shipped-project-label"
						color="var(--bg-accent-green-persistent)"
						seed={1.3}
						direction="cw"
						arcLength={1.15}
						timeOffset={0.6}
						fallbackAngle={135}
						speed={0.44}
						intensity={1.0}
						opacity={0.95}
						spread={0.36}
						radius={8}
						lockedDark
					>
						<div className="shipped-card-header">
							<span id="shipped-project-label" className="shipped-card-label">Shipped Project // Live Tool</span>
						</div>
						<div className="shipped-card-body">
							<div className="shipped-card-copy">
								<p>I designed and coded Color-Ramp.com - a live tool that generates 100% WCAG 2.2 accessible color ramps in under 5 seconds.</p>
								{/*	<a href="#color-ramp" className="shipped-card-link" onClick={handleColorRampScroll}>See the project details below */}
							</div>
							<div className="shipped-card-action">
								<a
									href="https://color-ramp.com/"
									target="_blank"
									rel="noopener noreferrer"
									title="Tool opens a new tab"
									aria-label="Try Color-Ramp.com, opens in a new tab"
									className="cta-button button-secondary glow-button"
								>
									Try Color-Ramp.com
									<ArrowUpRight size={14} weight="regular" aria-hidden="true" />
								</a>
							</div>
						</div>
					</AuraCardFrame>
				</div>
			</header>

			{/* Projects Section */}
			<section id="projects" className="projects">
				<div className="section-container">
					<h2 className="heading-section section-title-dark"><span className="reveal reveal-slide" data-reveal-delay="0.1">What</span> <span className="text-brand-secondary reveal reveal-slide" data-reveal-delay="0.2">You</span> <span className="text-brand-primary text-nowrap reveal reveal-slide" data-reveal-delay="0.3">Came Here</span> <span className="reveal reveal-slide" data-reveal-delay="0.4">For</span></h2>
					<div className="max-w-[60rem] mx-auto">
						<p className="text-description reveal reveal-slide">Ok, I’ll <abbr title="Keep It Simple, Stupid" className="no-underline md:underline decoration-2 underline-offset-5 cursor-default">K.I.S.S.</abbr>
							<MotionBurst
								data-motion-burst="true"
								animationOptions={{
									count: 20,
									colors: ['#F3C536', '#F3C536', '#F3C536', '#F3C536', '#F3C536', '#F3C536'],
									particleSize: 2,
									explosionRadius: 30,
									duration: 0.3
								}}
								hideAfterBurst={true}
								removeFromDOM={true}
								className="hover:scale-110 transition-transform duration-200"
							>
								<Tooltip>
									<span>This cheering banana is annoying me. <br />Turn the damn thing off!</span>
									<span className="inline-block ml-1 -mt-2 w-6 h-6 relative">
										<img
											src="/images/banana-cheerer.gif"
											alt="Cheering banana"
											width={27}
											height={26}
											loading="lazy"
											decoding="async"
											className="w-full h-full object-contain banana-gif"
										/>
									</span>
								</Tooltip>
							</MotionBurst>
						</p>
						<p className="text-description reveal reveal-slide clip-none">
							In the following two projects I showcase all kinds of skills and design capabilities. From design decisions, design thinking, technical knowledge, working and mentoring others, etc.

						</p>
						<p className="reveal reveal-slide">You will see things about:</p>
					</div>

					<ol className="max-w-[40rem] !m-auto columns-2 gap-[2rem] reveal reveal-slide">
						<li>Web Design (doh!)</li>
						<li>UI/UX Design (really! lol)</li>
						<li>Figma Designs</li>
						<li>Figma Variables</li>
						<li>Figma Prototypes</li>
						<li>Figma Components</li>
						<li>Accessibility Expertise</li>
						<li>Design System</li>
						<li>SI (formerly known as AI, lol)</li>
						<li>Typography Expertise</li>
						<li>Responsive Typography</li>
						<li>Color Systems</li>
						<li>Branding</li>
						<li>Information Architecture</li>
						<li>HTML & CSS (Frontend)</li>
						<li>CodePen (HTML + CSS) demos</li>
						<li>Before & After Designs</li>
						<li>Unapologetic tone 😉</li>
					</ol>

					<div className="max-w-[60rem] mx-auto">
						<p className="reveal reveal-slide">I know there is still a lot to learn, but there is also a lot to share. That’s what this portfolio is for.</p>
						<p className="reveal reveal-slide">Well, have at it! <span className="inline-flex transform-[rotateY(180deg)]">🏃🏽‍♂️💨</span></p>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12 max-w-[1400px] mx-auto">

						{/* Project Card */}
						<article className="project-card max-w-[670px] mx-auto lg:mx-0 reveal reveal-slide" data-reveal-delay="0.1">
							<div className="project-card-header">
								<img
									src="/images/logo-nodesource-for-dark.svg"
									alt="NodeSource Logo"
									width="180"
									height="40"
								/>
								<h3 className="project-card-title visually-hidden">NodeSource</h3>
							</div>

							<div className="project-card-image">
								<Image
									src="/images/nodesource/ncore-design-system-cover.png"
									alt="NodeSource Project"
									width={670}
									height={300}
									className="w-full h-full object-cover"
								/>
							</div>

							<div className="project-card-footer flex flex-row gap-4">
								<div className="project-card-label-icon" title="Tags">
									<Tag className="rotate-y-180" size={16} weight="bold" />
								</div>

								<div className="project-card-content">
									<ul className="project-card-tags-list">
										<li>Design Systems</li>
										<li>Web Design</li>
										<li>Product Design</li>
										<li>Accessibility</li>
										<li>Figma</li>
										<li>AI (Midjourney)</li>
										<li>CodePen (HTML + CSS [Sass])</li>
										<li>Prototyping</li>
										<li>Frontend</li>
									</ul>

									<span className="glow-button-wrap">
										<a href="/projects/nodesource" className="cta-button button-primary small glow-button">
											View Project
											<ArrowRight size={16} weight="bold" />
										</a>
									</span>
								</div>
							</div>
						</article>

						{/* Project Card 2 */}
						<article className="project-card max-w-[670px] mx-auto lg:mx-0 reveal reveal-slide" data-reveal-delay="0.5">
							<div className="project-card-header">
								<img
									src="/images/logo-purina.svg"
									alt="Purina Logo"
									width="115"
									height="25"
								/>
								<h3 className="project-card-title visually-hidden">Nestlé Purina</h3>
							</div>

							<div className="project-card-image">
								<Image
									src="/images/nestlepurina/404-error-page-new-design-5-live.png"
									alt="Purina Project"
									width={670}
									height={300}
								/>
							</div>

							<div className="project-card-footer flex flex-row gap-4">
								<div className="project-card-label-icon" title="Tags">
									<Tag className="rotate-y-180" size={16} weight="bold" />
								</div>

								<div className="project-card-content">
									<ul className="project-card-tags-list">
										<li>Figma</li>
										<li>Web Design</li>
										<li>CodePen (HTML + CSS [Sass])</li>
										<li>Prototyping</li>
										<li>Branding</li>
										<li>Information Architecture</li>
										<li><abbr title="Responsive Web Design">RWD</abbr></li>
										<li>Interaction Design</li>
										<li>Usability</li>
									</ul>

									<span className="glow-button-wrap">
										<a href="/projects/nestlepurina" className="cta-button button-primary small glow-button">
											View Project
											<ArrowRight size={16} weight="bold" />
										</a>
									</span>
								</div>
							</div>
						</article>
					</div>

					{/* Logos Section (temporarily hidden until new logos are ready)
					<section className="logos-of-companies-ive-never-worked-for-lol">
						<p className="reveal reveal-slide text-center" data-reveal-delay="0.1">Everybody has a friggin’ logo ticker showing off the companies they’ve workded for 🙄. Here’s mine…</p>
						<LogoTicker />
						<p className="reveal reveal-slide text-center text-xs text-gray-400" data-reveal-delay="0.3">The difference is that this ticker shows the logos of companies I HAVE NOT worked for, lol 😂.</p>
					</section>
					*/}
				</div>
			</section>

			{/* Skills Section */}
			<section id="skills" className="skills">
				<div className="section-container">
					<p className="flex justify-center m-0 reveal reveal-slide" data-reveal-delay="0.1">In the words of the almighty Scott Adams:</p>
					<h2 className="heading-section section-title-light">
						<img src="/images/img-character-dilbert.svg" alt="Dilbert" title="Dilbert by Scott Adams" className="character reveal reveal-slide" width="60" height="60" />
						<span className="text-accent-blue-persistent reveal reveal-slide" data-reveal-delay="0.2">Talent</span> <span className="text-accent-red-persistent reveal reveal-slide" data-reveal-delay="0.3">Stack</span>
					</h2>

					{/* Skills Cards - First Row */}
					<div className="cards-grid-container">

						{/* Skill Card */}
						<div className="skill-card blue reveal reveal-slide" data-reveal-delay="0.1">
							<div className="flex items-center gap-2">
								<div className="skill-icon-container blue">
									<RankingIcon className="skill-icon" size={24} weight="light" />
								</div>
								<h3>Leadership</h3>
							</div>
							<p>Leadership for me isn't about titles - it's about clarity, alignment, and helping others level up. I've guided cross-functional teams, co-managed offshore designers and developers, and driven stakeholder sign-offs on complex enterprise tools.</p>
							<p>Outside of client work, I pay it forward through 1:1 mentorship (200+ sessions across ADPList and Codementor) and vetting design talent (300+ interviews at Arc.dev).</p>
							<ul className="skill-tag-container">
								<li>Design Strategy</li>
								<li>Cross-Functional Collaboration</li>
								<li>Design-to-Dev Alignment</li>
								<li>Technical Design Vetting</li>
								<li>Mentorship</li>
							</ul>
						</div>

						{/* Skill Card */}
						<div className="skill-card red reveal reveal-slide" data-reveal-delay="0.2">
							<div className="flex items-center gap-2">
								<div className="skill-icon-container red">
									<CursorClickIcon className="skill-icon rotate-y-180" size={24} weight="light" />
								</div>
								<h3>Web & Product Design</h3>
							</div>
							<p>15+ years of experience turning complex, data-heavy products into clear, accessible tools.</p>
							<p>I take any complex mess, or start with a blank canvas, and turn it into a high-performance tool that hits every design and accessibility standard.</p>
							<ul className="skill-tag-container">
								<li>Figma</li>
								<li>HTML + CSS</li>
								<li>CodePen</li>
								<li>Devin</li>
								<li>Midjourney</li>
								<li>UX Pilot</li>
								<li>Banani</li>
								<li>ChatGPT</li>
								<li>Gemini</li>
								<li>Claude</li>
								<li>Grok</li>
								<li>Versive</li>
								<li>Tailwind CSS</li>
								<li>Sass</li>
								<li>Color-Ramp.com</li>
							</ul>
						</div>

						{/* Skill Card */}
						<div className="skill-card blue reveal reveal-slide" data-reveal-delay="0.3">
							<div className="flex items-center gap-2">
								<div className="skill-icon-container blue">
									<FigmaLogoIcon className="skill-icon" size={24} weight="light" />
								</div>
								<h3>Figma Expertise</h3>
							</div>
							<p>I've been using Figma since it launched in September 2016.</p>
							<p>The biggest win for me has always been that it runs anywhere - no matter what OS the team is on, design and dev can stay in the same file, speak the same language, and actually get work shipped.</p>
						</div>

						{/* Skill Card */}
						<div className="skill-card red reveal reveal-slide" data-reveal-delay="0.1">
							<div className="flex items-center gap-2">
								<div className="skill-icon-container red">
									<PersonSimpleCircleIcon className="skill-icon" size={24} weight="light" />
								</div>
								<h3>Accessibility</h3>
							</div>
							<p><span className="highlighted-text">The 1st of the three things a designer must dominate.</span> Making designs accessible are part of how I operate. Just like everything has to be responsive, everything has to be accessible.</p>
							<p>The pinnacle of my accessibility skills is <ExternalLink href="https://color-ramp.com/">Color-Ramp.com</ExternalLink> "Create 100% accessible color ramps in less than 5 seconds, no BS".</p>
							<ul className="skill-tag-container">
								<li>Figma plugins</li>
								<li>Color-Ramp.com</li>
								<li>HTML5</li>
								<li>ADA</li>
								<li>JAWS</li>
								<li>NVDA</li>
								<li>Section 508</li>
								<li>WAI-ARIA</li>
								<li>WCAG</li>
							</ul>
						</div>

						{/* Skill Card */}
						<div className="skill-card blue reveal reveal-slide" data-reveal-delay="0.2">
							<div className="flex items-center gap-2">
								<div className="skill-icon-container blue">
									<SparkleIcon className="skill-icon rotate-y-180" size={24} weight="light" />
								</div>
								<h3><abbr title="Super Intelligence">SI</abbr> Knowledge</h3>
							</div>
							<p>Who can live their lives without SI these days anymore? 🤔. From removing backgrounds from images in Figma to developing entire applications with the help of SI, is the breath of my SI expertise.</p>
							<p>Wireframing, design exploration, custom images, videos, marketing, etc. is where SI becomes part of how I operate.</p>
							<ul className="skill-tag-container">
								<li>Figma plugins</li>
								<li>Devin</li>
								<li>Claude Code</li>
								<li>Midjourney</li>
								<li>UX Pilot</li>
								<li>Banani</li>
								<li>Dora AI</li>
								<li>ChatGPT</li>
								<li>Gemini</li>
								<li>Claude</li>
								<li>Versive</li>
							</ul>
						</div>

						{/* Skill Card */}
						<div className="skill-card red reveal reveal-slide" data-reveal-delay="0.3">
							<div className="flex items-center gap-2">
								<div className="skill-icon-container red">
									<FadersIcon className="skill-icon" size={24} weight="light" />
								</div>
								<h3>Design Systems</h3>
							</div>
							<p>I’ve heard the term "Design System" many years ago, but after Figma introduced variables, the concept exploded. My flagship design system is the one I created for NodeSource, N|Core.</p>
							<p>To level up my design system skills, I did a bootcamp specifically for that. <ExternalLink href="https://maven.com/certificate/sBHiXyRc" title="Design Systems Bootcamp Certificate">Check out my certificate</ExternalLink></p>
							<ul className="skill-tag-container">
								<li>Figma Variables</li>
								<li>Color-Ramp.com</li>
							</ul>
						</div>

						{/* Skill Card */}
						<div className="skill-card blue reveal reveal-slide" data-reveal-delay="0.1">
							<div className="flex items-center gap-2">
								<div className="skill-icon-container blue">
									<CodeIcon className="skill-icon" size={24} weight="light" />
								</div>
								<h3>HTML & CSS</h3>
							</div>
							<p>I love HTML & CSS. I’ve even written two books about them bro! <ExternalLink href="https://masteringrwd.com/" title="Mastering Responsive Web Design">Mastering Responsive Web Design</ExternalLink> and <ExternalLink href="https://www.amazon.com/Developers-Reference-Guide-Joshua-Johanan/dp/1783552131" title="Web Developer’s Reference Guide">Web Developer’s Reference Guide</ExternalLink>.</p>
							<p>All I’ve learned, I’ve learned on my own, building stuff in all my jobs, freelancing, and personal projects. But more importantly, mentoring others.</p>
							<ul className="skill-tag-container">
								<li>Devin</li>
								<li>Sublime Text</li>
								<li>CodePen</li>
								<li>JSFiddle</li>
							</ul>
						</div>

						{/* Skill Card */}
						<div className="skill-card red reveal reveal-slide" data-reveal-delay="0.2">
							<div className="flex items-center gap-2">
								<div className="skill-icon-container red">
									<HandTapIcon className="skill-icon" size={24} weight="light" />
								</div>
								<h3>Prototyping</h3>
							</div>
							<p>Not all prototyping is created equal. I’m always careful with prototyping so I don’t waste time in something temporary. When a prototype tries to replicate the browser’s behavior, for example, that’s when it’s a waste of time.</p>
							<p>But when it’s about helping prove a concept, showcase a specific behavior/feature, or visualize content architecture, then it is worth prototyping.</p>
							<p>HTML+CSS+JS protyping is the best way to go, especially now with all the vibe coding apps out there these days.</p>
							<ul className="skill-tag-container">
								<li>Figma</li>
								<li>HTML & CSS</li>
								<li>CodePen</li>
								<li>Lovable</li>
								<li>Magic Patterns</li>
								<li>Devin</li>
								<li>Antigravity</li>
							</ul>
						</div>

						{/* Skill Card */}
						<div className="skill-card blue reveal reveal-slide" data-reveal-delay="0.3">
							<div className="flex items-center gap-2">
								<div className="skill-icon-container blue">
									<TextAaIcon className="skill-icon" size={24} weight="light" />
								</div>
								<h3>Typography</h3>
							</div>
							<p><span className="highlighted-text">The 2nd of the three things a designer must dominate.</span> I admit it: I have not designed a typeface (at least, not yet, lol). But I do understand the importance of dotting your i’s and crossing your t’s. No pun… actually, it was intended. </p>
							<p>Learning how to use and create a Modular Scale has taken my typography skills to 🚀.</p>
							<ul className="skill-tag-container">
								<li>Modular Scale</li>
								<li>Typescale.com</li>
								<li>Figma plugin: Typescales</li>
								<li>Google Fonts</li>
								<li>Font Squirrel</li>
								<li>CSS functions: <code>clamp()</code> <code>calc()</code> <code>progress()</code></li>
							</ul>
						</div>

					</div>
					<p className="text-description personal-comment reveal reveal-slide">☝🏽It goes without saying that I’m still learning. I am open-minded and not set in my ways despite my experience. So… yeah.</p>
					<p className="personal-comment reveal reveal-slide">Plus, I really like to <ExternalLink href="https://adplist.org/mentors/ricardo-zea" title="View ADPList profile">share my knowledge with others</ExternalLink>.</p>
				</div>
			</section>

			{/* Data Section */}
			<section id="data" className="data">
				<div className="section-container">
					<p className="flex justify-center m-0 reveal reveal-slide" data-reveal-delay="0.1">"Greetings! Ah-ah-ah!" lol</p>
					<h2 className="heading-section section-title-dark">
						<img src="/images/img-character-count.svg" alt="Count von Count" className="character reveal reveal-slide" data-reveal-delay="0.2" width="60" height="60" />
						<span className="reveal reveal-slide" data-reveal-delay="0.3">Let’s </span><span className="text-brand-primary reveal reveal-slide" data-reveal-delay="0.4">Count!</span>
					</h2>

					{/* Data Cards */}
					<div className="cards-grid-container">

						<div className="data-card red reveal reveal-slide" data-reveal-delay="0.1">
							<h3>{new Date().getFullYear() - 2011}+</h3>
							<p>Years of Experience</p>
						</div>

						<div className="data-card blue reveal reveal-slide" data-reveal-delay="0.2">
							<h3>{new Date().getFullYear() - 2016}+</h3>
							<p>Years Teaching/Mentoring</p>
						</div>

						<div className="data-card red reveal reveal-slide" data-reveal-delay="0.3">
							<h3>6.3k+</h3>
							<p>Likes for a Sass article</p>
						</div>

						<div className="data-card blue reveal reveal-slide" data-reveal-delay="0.1">
							<h3>200+</h3>
							<p>Technical Design Interviews</p>
						</div>

						<div className="data-card red reveal reveal-slide" data-reveal-delay="0.2">
							<h3>150+</h3>
							<p>Designers & Devs Taught</p>
						</div>

						<div className="data-card blue reveal reveal-slide" data-reveal-delay="0.3">
							<h3>120+</h3>
							<p>Overall Designed Websites/Pages</p>
						</div>

						<div className="data-card red reveal reveal-slide" data-reveal-delay="0.1">
							<h3>2</h3>
							<p>Published Web Design Books</p>
						</div>

						<div className="data-card blue reveal reveal-slide" data-reveal-delay="0.2">
							<h3>2</h3>
							<p>Languages (<abbr title="English - Fluent">EN</abbr> & <abbr title="Spanish - Native">ES</abbr>)</p>
						</div>

						<div className="data-card red reveal reveal-slide" data-reveal-delay="0.3">
							<h3>0%</h3>
							<p>Dependency on Adobe 💪🏽</p>
						</div>
					</div>
				</div>
			</section>

			{/* Testimonials Section */}
			<section id="testimonials" className="testimonials">
				<div className="section-container">
					<h2 className="heading-section section-title-light">
						<span className="text-persistent-light reveal reveal-slide" data-reveal-delay="0.1">He</span> <span className="text-accent-blue-persistent reveal reveal-slide" data-reveal-delay="0.2">Said</span> <span className="text-persistent-light reveal reveal-slide" data-reveal-delay="0.3">She</span> <span className="text-accent-red-persistent reveal reveal-slide" data-reveal-delay="0.4">Said</span>
					</h2>

					{/* Testimonials Cards */}
					<div className="cards-grid-container">

						{/* Testimonial Card 1 */}
						<div className="testimonial-card reveal reveal-slide" data-reveal-delay="0.1">
							{/* Quote Icon */}
							<div className="testimonial-quote-icon">
								<Quotes className="red-quote-icon" size={60} weight="fill" />
							</div>

							{/* User Info */}
							<div className="testimonial-user-info">
								<Image
									src="/images/avatar-testimonial-jefferson.png"
									alt=""
									width={48}
									height={48}
									className="testimonial-avatar"
								/>
								<div className="testimonial-name-position-container">
									<h3>Jefferson A.</h3>
									<p>UX/UI Designer</p>
								</div>
							</div>

							{/* Content */}
							<p>First of all i am indeed thankful to met such a true definition of a Mentor, very remarkable moment that i got a genuine advise that exceed my expectation.</p>
							<p>Mr. Zea indeed knows branding, he spotted even a tiny details mistake of my work which are important to be aware for every designers credibility.</p>
							<p>Mr. Zea gave an advise with empathy and truly passing on his experience of knowledge to help my situation to be good. I am very happy thank you so much Mr. Zea.</p>

							{/* CTA Button */}
							<ExternalLink href="https://adplist.org/widgets/reviews?src=ricardo-zea" className="review-link">
								See Review
							</ExternalLink>
						</div>

						{/* Testimonial Card 2 */}
						<div className="testimonial-card reveal reveal-slide" data-reveal-delay="0.2">
							{/* Quote Icon */}
							<div className="testimonial-quote-icon">
								<Quotes className="blue-quote-icon" size={60} weight="fill" />
							</div>

							{/* User Info */}
							<div className="testimonial-user-info">
								<Image
									src="/images/avatar-testimonial-tina.png"
									alt=""
									width={48}
									height={48}
									className="testimonial-avatar"
								/>
								<div className="testimonial-name-position-container">
									<h3>Tina George</h3>
									<p>Founder, TAG Marketing Group</p>
								</div>
							</div>

							{/* Content */}
							<p>Ricardo is a meticulous web designer and manages to stay focused on the voice and needs of the client. He is an honest and hardworking team player - always willing to pitch in to help the team.</p>
							<p>Ricardo’s design skills, communication and openness to solving problems are all valuable traits. I really enjoyed working with him one-on-one or in a team.</p>
							<p>Without hesitation, I highly recommend Ricardo for any design project.</p>

							{/* CTA Button */}
							<ExternalLink href="https://www.linkedin.com/in/ricardozea/details/recommendations/" className="review-link">
								See Review
							</ExternalLink>
						</div>

						{/* Testimonial Card 3 */}
						<div className="testimonial-card reveal reveal-slide" data-reveal-delay="0.3">
							{/* Quote Icon */}
							<div className="testimonial-quote-icon">
								<Quotes className="red-quote-icon" size={60} weight="fill" />
							</div>

							{/* User Info */}
							<div className="testimonial-user-info">
								<Image
									src="/images/avatar-testimonial-bryce.png"
									alt=""
									width={48}
									height={48}
									className="testimonial-avatar"
								/>
								<div className="testimonial-name-position-container">
									<h3>Bryce Baril</h3>
									<p>Chief Solutions Officer, NodeSource</p>
								</div>
							</div>

							{/* Content */}
							<p>Ricardo is a pleasure to work with: prompt, consistently reliable, and just generally a nice guy.</p>
							<p>He’s able to provide both expert and well-researched UX guidance our team needs and designs unique and well-considered UI mocks. He’s patient with our questions while walking us through the designs and happily responsive to collaborative design changes.</p>
							<p>I don’t see a reason that I’d look elsewhere.</p>

							{/* CTA Button */}
							<ExternalLink href="https://www.linkedin.com/in/ricardozea/details/recommendations/ " className="review-link">
								See Review
							</ExternalLink>
						</div>
						{/* Testimonial Card 4 */}
						<div className="testimonial-card reveal reveal-slide" data-reveal-delay="0.1">
							{/* Quote Icon */}
							<div className="testimonial-quote-icon">
								<Quotes className="blue-quote-icon" size={60} weight="fill" />
							</div>

							{/* User Info */}
							<div className="testimonial-user-info">
								<Image
									src="/images/avatar-testimonial-eric.png"
									alt=""
									width={48}
									height={48}
									className="testimonial-avatar"
								/>
								<div className="testimonial-name-position-container">
									<h3>Eric Lapointe</h3>
									<p>Director - Retirement Implementation Specialist, Willis Tower Watson</p>
								</div>
							</div>

							{/* Content */}
							<p>Ricardo has the ability to understand your needs even through complicated and sometimes contradictory discussions between the business people. He provides good suggestions and is very well organized to keep track and make you aware of the improvements he makes.</p>
							<p>It was a pleasure to work with him.</p>

							{/* CTA Button */}
							<ExternalLink href="https://www.linkedin.com/in/ricardozea/details/recommendations/" className="review-link">
								See Review
							</ExternalLink>
						</div>

						{/* Testimonial Card 5 */}
						<div className="testimonial-card reveal reveal-slide" data-reveal-delay="0.2">
							{/* Quote Icon */}
							<div className="testimonial-quote-icon">
								<Quotes className="red-quote-icon" size={60} weight="fill" />
							</div>

							{/* User Info */}
							<div className="testimonial-user-info">
								<Image
									src="/images/avatar-testimonial-yue.png"
									alt=""
									width={48}
									height={48}
									className="testimonial-avatar"
								/>
								<div className="testimonial-name-position-container">
									<h3>Yue Zhao (Janie)</h3>
									<p>Research Assistant, University of Pennsylvania</p>
								</div>
							</div>

							{/* Content */}
							<p>I am a recurring mentee and have had the pleasure of scheduling two meetings with Ricardo. He is incredibly kind, patient, and has provided me with invaluable advice on improving my portfolio and presentation skills.</p>
							<p>Ricardo is highly knowledgeable and has a unique ability to break down complex problems into clear, actionable bullet points, making it easy to understand and implement solutions.</p>
							<p>I highly recommend scheduling a meeting with him - it’s an opportunity you won’t want to miss!</p>

							{/* CTA Button */}
							<ExternalLink href="https://adplist.org/widgets/reviews?src=ricardo-zea" className="review-link">
								See Review
							</ExternalLink>
						</div>

						{/* Testimonial Card 6 */}
						<div className="testimonial-card reveal reveal-slide" data-reveal-delay="0.3">
							{/* Quote Icon */}
							<div className="testimonial-quote-icon">
								<Quotes className="blue-quote-icon" size={60} weight="fill" />
							</div>

							{/* User Info */}
							<div className="testimonial-user-info">
								<Image
									src="/images/avatar-testimonial-allen.png"
									alt=""
									width={48}
									height={48}
									className="testimonial-avatar"
								/>
								<div className="testimonial-name-position-container">
									<h3>Allen May</h3>
									<p>Full Stack Developer, CareSource</p>
								</div>
							</div>

							{/* Content */}
							<p>I have worked with Ricardo on several projects where he has demonstrated his depth of knowledge in frontend web development. I have also read his book - Mastering Responsive Web Development. Ricardo and I organize a CodePen Meetup together that talks about using the frontend development tool.</p>
							<p>Ricardo continues to impress me with his depth of knowledge and his aggressive research on web technologies.</p>
							<p>I consider him a respected friend and collaborator.</p>

							{/* CTA Button */}
							<ExternalLink href="https://www.linkedin.com/in/ricardozea/details/recommendations/" className="review-link">
								See Review
							</ExternalLink>
						</div>
					</div>
				</div>
			</section>

			{/* About Section */}
			<section id="about" className="about" ref={aboutRef}>
				<div className="section-container">
					<h2 className="heading-section section-title-dark">
						<span className="reveal reveal-slide" data-reveal-delay="0.1">About</span> <span className="text-brand-primary reveal reveal-slide" data-reveal-delay="0.2">Ricardo</span> <span className="text-brand-secondary reveal reveal-slide" data-reveal-delay="0.3">Zea</span>
					</h2>

					<div className="about-content grid grid-cols-1 md:grid-cols-2 gap-10 max-w-[1400px] mx-auto">
						{/* Left Column - Image */}
						<div className="about-image-container">
							<div className="about-image-wrapper relative overflow-hidden reveal reveal-slide">
								{aboutVisible ? <AboutImageTransitionTolexia className="about-image" /> : null}
							</div>

							{/* Education and Experience Section */}
							<div className="about-credentials">

								{/* Experience Column */}
								<div className="about-experience">
									<h3 className="reveal reveal-slide">Latest Experience</h3>

									<div className="credential-item mt-4 reveal reveal-slide">
										<div className="credential-icon-wrapper">
											<MouseMiddleClick size={32} weight="light" />
										</div>
										<div className="credential-content">
											<h4>Sr. Web & UI/UX Designer (freelance)</h4>
											<p>NodeSource, LLC<br />December 2020 - August 2026</p>
										</div>
									</div>

									<div className="credential-item mt-6 reveal reveal-slide">
										<div className="credential-icon-wrapper">
											<Pen size={32} weight="light" className="rotate-y-180" />
										</div>
										<div className="credential-content">
											<h4>Sr. UI/UX Designer (remote)</h4>
											<p>Willis Tower Watson<br />March 2023 - August 2024</p>
										</div>
									</div>
								</div>

								{/* Education Column */}
								<div className="about-education">
									<h3 className="reveal reveal-slide">Education</h3>

									<div className="credential-item mt-4 reveal reveal-slide">
										<div className="credential-icon-wrapper">
											<GraduationCap size={32} weight="light" />
										</div>
										<div className="credential-content">
											<h4>Masters in Advertising / Bachelor of Arts in Marketing</h4>
											<p>Universidad Pontificia Bolivariana (Colombia)</p>
											<Modal
												trigger={
													<span className="modal-link" role="link">
														View Diploma
													</span>
												}
												ariaLabel="Open diploma modal"
												className="border-gradient"
											>
												<div className="modal-content-layout">
													<div className="modal-image-wrapper">
														<img
															src="/images/img-diploma-upb.png"
															alt="Universidad Pontificia Bolivariana Diploma"
															className="modal-image-content"
														/>
													</div>
													<div className="modal-text-section">
														<h3>College Diploma</h3>
														<h4>Fun Fact</h4>
														<p>Yes, I used AI to partially create this image. However, the diploma IS REAL, lol.</p>
														<p>I started with the original image of the diploma and used Figma’s "Edit with prompt" to create the scene. I then used Affinity Photo to smack it over the frame.</p>
														<p>Why Affinity Photo you may ask? Remember I am 0% dependent on Adobe products? 😜</p>
													</div>
												</div>
											</Modal>
										</div>
									</div>

									<div className="credential-item mt-6 reveal reveal-slide">
										<div className="credential-icon-wrapper">
											<Certificate size={32} weight="light" />
										</div>
										<div className="credential-content">
											<h4>Design Systems Bootcamp</h4>
											<p>By Maven - Instructor: Molly Hellmuth</p>
											<ExternalLink href="https://maven.com/certificate/sBHiXyRc" className="flex items-center gap-1">
												View Certificate
											</ExternalLink>
										</div>
									</div>
								</div>

							</div>

							{/* CTA Buttons */}
							<div className="about-cta flex flex-wrap gap-4 mt-8">
								<span className="reveal reveal-slide" data-reveal-delay="0.1">
									<span className="glow-button-wrap">
										<a href="https://docs.google.com/document/d/1iUZAcr00TmtALHr1gbOhZkex9PA5GtAHmhF_v8DYHGU/export?format=pdf" target="_blank" rel="noopener noreferrer" className="cta-button button-primary flex items-center gap-2 new-tab hide-new-tab-icon glow-button" title="PDF opens in a new tab">
											Download Resume (PDF)
											<DownloadSimple size={20} weight="regular" />
										</a>
									</span>
								</span>

								<span className="reveal reveal-slide" data-reveal-delay="0.2">
									<span className="glow-button-wrap">
										<a href="#contact" className="cta-button button-secondary flex items-center gap-2 glow-button">
											Get In Touch
											<Envelope size={20} weight="regular" />
										</a>
									</span>
								</span>
							</div>
						</div>

						{/* Right Column - Content */}
						<div className="about-text-container flex flex-col">

							<div className="about-bio">
								<p className="reveal reveal-slide">Hey there!</p>
								<p className="reveal reveal-slide">I’m Ricardo. I’m a Sr. Product & UI/UX Designer with 15+ years of experience in the design industry.</p>
								<AuraCardFrame
									className="stage-container stage-card stage-card-red reveal reveal-slide"
									seed={4.7}
									direction="cw"
									arcLength={0.85}
									timeOffset={3.8}
									fallbackAngle={115}
									speed={0.31}
									intensity={0.9}
									opacity={0.88}
									spread={0.28}
									radius={8}
								>
									<div className="stage-card-header">
										<div className="stage-version">Stage 1 // Origins</div>
									</div>
									<div className="stage-card-body">
										<p>Started my career in a small ad agency in Colombia called  doing print design.</p>
										<p>It was a great technical and business learning experience, but I quickly realized that designing for print friggin’ sucked, lol*.</p>
									</div>
								</AuraCardFrame>
								<AuraCardFrame
									className="stage-container stage-card stage-card-blue reveal reveal-slide"
									seed={9.2}
									direction="ccw"
									arcLength={1.32}
									timeOffset={7.4}
									fallbackAngle={225}
									speed={0.49}
									intensity={0.9}
									opacity={0.88}
									spread={0.38}
									radius={8}
								>
									<div className="stage-card-header">
										<div className="stage-version">Stage 2 // Print</div>
									</div>
									<div className="stage-card-body">
										<p>From the ad agency, I went to a printing company called <strong className='font-bold'>Multigráficas</strong>. It was also a great technical learning experience.</p>
										<p>The printing techs showed me how the machines worked, let me add the inks to the rollers, cut the papers with that giant-💩 guillotine.</p>
										<p>However, I quickly confirmed that designing for print really, truly sucked, haha.</p>
									</div>
								</AuraCardFrame>
								<p className="reveal reveal-slide">*Regardless of how much desiging for print sucked, I was actually very good at it.</p>
								<p className="reveal reveal-slide">I became an expert in file extensions, image resolution, CMYK techniques, drum scanners, print production, special inks, types of paper and finishes, print formats of all sizes (from flyers to billboards), etc.</p>
								<AuraCardFrame
									className="stage-container stage-card stage-card-green reveal reveal-slide"
									seed={14.6}
									direction="ccw"
									arcLength={0.95}
									timeOffset={11.9}
									fallbackAngle={310}
									speed={0.37}
									intensity={0.9}
									opacity={0.88}
									spread={0.24}
									radius={8}
								>
									<div className="stage-card-header">
										<div className="stage-version">Stage 3 // Web</div>
									</div>
									<div className="stage-card-body">
										<p>From the printing company, I went to software development company called "Netsac" as a web designer. On top of taking my first steps with HTML and CSS, I got really good at Flash and even became a teacher.</p>
										<p>And that’s how my Web Design career got going.</p>
									</div>
								</AuraCardFrame>
								<h3 className="reveal reveal-slide text-brand-primary">What made me different from all other designers?</h3>
								<p className="reveal reveal-slide">My deep and solid technical knowledge. This applied to print and web design.</p>
								<p className="reveal reveal-slide">I became very good at understanding the conditions, limitations, and powers of the web and print. In web design specifically, I got really good at HTML and CSS, including Sass. To the point that some people have thought, and still think, I’m a developer, lol. But I’m not. I am first and foremost, a Designer.</p>
								<p className="reveal reveal-slide">Devs enjoy working with me because I give them designs and builds that actually make friggin' sense, hehe.</p>
								<h3 className="reveal reveal-slide text-brand-secondary">Personal Shipped Project</h3>
								<h4 id="color-ramp" className="reveal reveal-slide text-brand-tertiary">Color-Ramp.com</h4>
								<p className="reveal reveal-slide">Accessibility is a subject I care a lot about. So I designed and built <ExternalLink href="https://color-ramp.com">Color-Ramp.com</ExternalLink> so designers can create 100% accessible color ramps in less than 5 seconds, no BS. Not even Claude can do it this fast! 😎.</p>
								<p className="reveal reveal-slide">I also designed and coded the <ExternalLink href="https://www.figma.com/community/plugin/1523173886699098356/color-ramp">Figma plugin</ExternalLink> for Color-Ramp.</p>
							</div>
						</div>
					</div>
				</div>
			</section>

			{/* Authoring Section */}
			<section id="authoring" className="authoring">
				<div className="section-container">
					<h2 className="heading-section section-title-light">
						<span className="text-brand-primary reveal reveal-slide" data-reveal-delay="0.1">Books </span> <span className="text-persistent-light reveal reveal-slide" data-reveal-delay="0.2">&</span> <span className="text-accent-blue-persistent reveal reveal-slide" data-reveal-delay="0.3">Guides</span>
					</h2>

					{/* Authoring Cards */}
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12 max-w-[1400px] mx-auto">
						{/* Authoring Card 1 */}
						<div className="authoring-card flex flex-col rounded-lg overflow-hidden reveal reveal-slide" data-reveal-delay="0.1">
							{/* Card Image */}
							<div className="authoring-card-image">
								<Image
									src="/images/img-book-mastering-rwd.png"
									alt="Book: Mastering Responsive Web Design with HTML5 and CSS3"
									width={392}
									height={294}
								/>
							</div>

							{/* Card Content */}
							<div className="card-content">
								<div className="flex flex-col gap-2">
									<h3 className="mb-2">Mastering Responsive Web Design with HTML5 and CSS3</h3>

									{/* Rating */}
									<div className="rating-stars-container w-fit flex items-center gap-1 px-2">
										★★★★☆ 3.9
									</div>
								</div>

								{/* Description */}
								<p>
									In 2014 I got contacted by Packt Publishing to write a book for them. I said No, lol. In 2015 they contacted me again, and I was like <span className="personal-comment">"Damn, these guys are persistent! Hmmm, this is something I’ve never done before. Alright! F it! Let’s do it!".</span> haha😂.
								</p>
								<p>Would I do it again? Nope!</p>

								{/* Testimonial */}
								<div className="testimonial-container">

									<div className="flex items-start gap-3">
										{/* <Image
											src="/images/placeholder-avatar.png"
											alt="Reviewer"
											width={40}
											height={40}
										/> */}
										<blockquote>
											"A+ book for both beginners and advance level web designers."
										</blockquote>
										{/* Quote Icon */}
										<div className="quote-icon-container">
											<Quotes className="red-quote-icon" size={32} weight="fill" />
										</div>
									</div>
								</div>

								{/* Testimonial */}
								<div className="testimonial-container">

									<div className="flex items-start gap-3">
										{/* <Image
											src="/images/placeholder-avatar.png"
											alt="Reviewer"
											width={40}
											height={40}
										/> */}
										<blockquote>
											"This book is a great resource for people new to front-end development or seasoned veterans. […]"
										</blockquote>
										{/* Quote Icon */}
										<div className="quote-icon-container">
											<Quotes className="red-quote-icon" size={32} weight="fill" />
										</div>
									</div>
								</div>
								{/* CTA Link */}
								<ExternalLink href="https://www.packtpub.com/en-us/product/mastering-responsive-web-design-9781783550234" title='Link opens in a new tab'>
									View Book
								</ExternalLink>
							</div>
						</div>

						{/* Authoring Card 2 */}
						<div className="authoring-card flex flex-col rounded-lg overflow-hidden reveal reveal-slide" data-reveal-delay="0.2">
							{/* Card Image */}
							<div className="authoring-card-image">
								<Image
									src="/images/img-book-web-devs-ref-guide.png"
									alt="Book: Web Developer’s Reference Guide"
									width={392}
									height={294}
								/>
							</div>

							{/* Card Content */}
							<div className="card-content">
								<div className="flex flex-col gap-2">
									<h3 className="mb-2">Web Developer’s Reference Guide</h3>

									{/* Rating */}
									<div className="rating-stars-container w-fit flex items-center gap-1 px-2">
										★★★★★ 4.7
									</div>
								</div>

								{/* Description */}
								<p>
									Packt Publishing contacts me again at the end of 2015 to work on this book. I was going to work with other authors. I was doing several chapters about CSS. I wrote a whole chapter about CSS Pseudo Classes and Pseudo Elements… but another author had already written it 😒. See next card from Smashing Magazine, lol 👉🏽…
								</p>

								{/* Testimonial */}
								<div className="testimonial-container">

									<div className="flex items-start gap-3">
										{/* <Image
											src="/images/placeholder-avatar.png"
											alt="Reviewer"
											width={40}
											height={40}
										/> */}
										<blockquote>
											"I have been writing software since the time when ALL phones had wires. And I have been working with HTML since the birth of the Internet. This is the most thorough and complete reference I have ever seen. […]"
										</blockquote>
										{/* Quote Icon */}
										<div className="quote-icon-container">
											<Quotes className="blue-quote-icon" size={32} weight="fill" />
										</div>
									</div>
								</div>
								{/* CTA Link */}
								<ExternalLink href="https://www.packtpub.com/en-us/product/web-developers-reference-guide-9781783552146" title='Link opens in a new tab'>
									View Book
								</ExternalLink>
							</div>
						</div>

						{/* Authoring Card 3 */}
						<div className="authoring-card flex flex-col rounded-lg overflow-hidden reveal reveal-slide" data-reveal-delay="0.3">
							{/* Card Image */}
							<div className="authoring-card-image">
								<Image
									src="/images/img-book-smashing-magazine-article.png"
									alt="Article: An Ultimate Guide To CSS Pseudo Classes And Pseudo Elements"
									width={392}
									height={294}
								/>
							</div>

							{/* Card Content */}
							<div className="card-content">
								<div className="flex flex-col gap-2">
									<h3 className="mb-2">An Ultimate Guide To CSS Pseudo Classes And Pseudo Elements</h3>
								</div>

								{/* Description */}
								<p>
									…So I didn’t want to let that ton of content sit in my drive, so I offered it to Smashing Magazine and Vitaly (Founder of SmashingMag) accepted it and published the chapter I wrote for the book as an article on Smashing Magazine.
								</p>

								{/* Testimonial */}
								<div className="testimonial-container">

									<div className="flex items-start gap-3">
										{/* <Image
											src="/images/placeholder-avatar.png"
											alt="Reviewer"
											width={40}
											height={40}
										/> */}
										<blockquote>
											"Olá amigo Ricardo, This great article has been translated into Brazilian-Portuguese and is alive at{' '}
											<ExternalLink
												href="https://maujor.com/tutorial/guia-definitivo-das-pseudoclasses-e-pseudoelementos-css.php"
												title="Brazilian-Portuguese translation"
											>
												[article page]
											</ExternalLink>
											."
										</blockquote>
										{/* Quote Icon */}
										<div className="quote-icon-container">
											<Quotes className="red-quote-icon" size={32} weight="fill" />
										</div>
									</div>
								</div>

								{/* Testimonial */}
								<div className="testimonial-container">

									<div className="flex items-start gap-3">
										{/* <Image
											src="/images/placeholder-avatar.png"
											alt="Reviewer"
											width={40}
											height={40}
										/> */}

										<blockquote>"This is a superb article Ricardo, thank you for putting it together. I’ve been using a lot of these for a while but you’ve highlighted a few that are completely new to me."</blockquote>
										{/* Quote Icon */}
										<div className="quote-icon-container">
											<Quotes className="red-quote-icon" size={32} weight="fill" />
										</div>
									</div>
								</div>
								{/* CTA Link */}
								<ExternalLink href="https://www.smashingmagazine.com/2016/05/an-ultimate-guide-to-css-pseudo-classes-and-pseudo-elements/" title='Link opens in a new tab'>
									View Article
								</ExternalLink>
							</div>
						</div>
					</div>
				</div>
			</section>

			{/* Contact Section */}
			<section id="contact" className="contact">
				<div className="section-container">

					<div className="contact-section">
						{/* Left Column - Contact Info */}
						<div className="contact-info">
							<h2 className="heading-section section-title-dark !m-0 !text-left">
								<span className="reveal reveal-slide" data-reveal-delay="0.1">Get In </span> <span className="text-brand-primary reveal reveal-slide" data-reveal-delay="0.2">Touch</span>
							</h2>
							<p className="text-description reveal reveal-slide">You know what to do.</p>

							{/* Email */}
							<div className="contact-email reveal reveal-slide">
								<div className="contact-email-content">
									<p>Email:</p>
									<p><a href="mailto:ricardozea@gmail.com">ricardozea@gmail.com</a></p>
								</div>
							</div>

							{/* Social Icons */}
							<p className="!m-0 reveal reveal-slide">Find me on:</p>
							<SocialIcons className="reveal reveal-slide" />
						</div>

						{/* Right Column - Contact Form */}
						<div className="contact-form-container reveal reveal-slide">
							<ContactForm />
						</div>
					</div>
				</div>
			</section>


			{/* Footer */}
			<Footer />
		</>
	);
}

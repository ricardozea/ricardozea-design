import './globals.css'; // Import Tailwind CSS
import Script from "next/script";
import { Roboto_Flex } from "next/font/google";
import { Alan_Sans } from "next/font/google";
import { ThemeProvider, ThemeStylesheet, ThemeToggle } from "../components/ThemeSwitcher";
import RevealController from "../components/RevealController";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/react";
import LazyBackToTop from "../components/LazyBackToTop";
import ClarityInit from "../components/ClarityInit";
import ProjectPageBodyClass from "../components/ProjectPageBodyClass";
import SmoothScroll from "../components/SmoothScroll";

const robotoFlex = Roboto_Flex({
	subsets: ["latin"],
	variable: "--font-roboto-flex",
	display: 'swap',
	axes: ['wght', 'wdth', 'opsz'],
	weight: 'variable',
});

const alanSans = Alan_Sans({
	subsets: ["latin"],
	variable: "--font-alan-sans",
	display: 'swap',
	weight: 'variable',
	fallback: ['sans-serif'],
});

export const metadata = {
	metadataBase: new URL('https://ricardozea.design'),
	title: {
		default: 'Ricardo Zea - Sr. Product & UI/UX Designer',
		template: '%s | Ricardo Zea',
	},
	description:
		'Portfolio of Ricardo Zea, Sr. Product & UI/UX Designer. 20+ years of experience in the industry. He will NOT design your PowerPoint template 😂.',
	keywords: [
		'Ricardo Zea',
		'Product Designer',
		'Web Designer',
		'UX Designer',
		'UI Designer',
		'Frontend Developer',
		'Design Systems',
		'Portfolio',
	],
	authors: [{ name: 'Ricardo Zea' }],
	creator: 'Ricardo Zea',
	publisher: 'Ricardo Zea',
	applicationName: 'Ricardo Zea',
	alternates: {
		canonical: '/',
	},
	robots: {
		index: true,
		follow: true,
		googleBot: {
			index: true,
			follow: true,
			'max-image-preview': 'large',
			'max-snippet': -1,
			'max-video-preview': -1,
		},
	},
	openGraph: {
		type: 'website',
		url: '/',
		siteName: 'Ricardo Zea',
		title: 'Ricardo Zea - Sr. Product & UI/UX Designer',
		description:
			'Portfolio of Ricardo Zea, Sr. Product & UI/UX Designer. 20+ years of experience in the industry. He will NOT design your PowerPoint template 😂.',
		images: [
			{
				url: '/og.png',
				width: 1200,
				height: 630,
				alt: 'Ricardo Zea - Sr. Product & UI/UX Designer',
				type: 'image/png',
			},
		],
	},
	twitter: {
		card: 'summary_large_image',
		title: 'Ricardo Zea - Sr. Product & UI/UX Designer',
		description:
			'Portfolio of Ricardo Zea, Sr. Product & UI/UX Designer. 20+ years of experience in the industry. He will NOT design your PowerPoint template 😂.',
		images: ['/og.png'],
	},
};

export const viewport = {
	width: 'device-width',
	initialScale: 1,
	themeColor: [
		{ media: '(prefers-color-scheme: light)', color: '#ffffff' },
		{ media: '(prefers-color-scheme: dark)', color: '#000000' },
	],
};

export default function RootLayout({ children }) {
	return (
		<ThemeProvider>
			<html lang="en" suppressHydrationWarning className="reveal-init">
				<head>
					{/* Theme stylesheets are managed by ThemeStylesheet component */}
					<ThemeStylesheet />
					<link rel="icon" href="/favicon.ico?v=2" sizes="any" />
					<noscript>
						<link
							rel="stylesheet"
							href="/css/color-tokens-dark-mode.css"
							data-theme="dark"
						/>
					</noscript>
					<script
						dangerouslySetInnerHTML={{
							__html: `
								(function() {
									try {
										const savedTheme = localStorage.getItem('theme') || 'dark';
										// Only set the class on the HTML element for immediate visual feedback
										// The actual stylesheet will be handled by the ThemeStylesheet component
										if (savedTheme === 'light') {
											document.documentElement.classList.add('light');
											document.documentElement.classList.remove('dark');
										} else {
											document.documentElement.classList.add('dark');
											document.documentElement.classList.remove('light');
										}
									} catch (e) {
										console.error('Error setting initial theme', e);
									}
								})();
							`,
						}}
					/>
				</head>
				<body
					id="top"
					className={`${robotoFlex.variable} ${alanSans.variable} antialiased homepage`}
					suppressHydrationWarning
				>
					<ProjectPageBodyClass />
					<SmoothScroll />
					<a
						href="#start-content"
						className="skip-to-content"
					>
						Skip to content
					</a>
					<main tabIndex={-1}>
						{children}
					</main>
					<RevealController />
					<Analytics />
					<SpeedInsights />
					<ClarityInit />
					<Script
						src="https://www.googletagmanager.com/gtag/js?id=G-4L4E6WN5QJ"
						strategy="lazyOnload"
					/>
					<Script id="google-analytics" strategy="lazyOnload">
						{`
							window.dataLayer = window.dataLayer || [];
							function gtag(){dataLayer.push(arguments);}
							gtag('js', new Date());
							gtag('config', 'G-4L4E6WN5QJ');
						`}
					</Script>
					<LazyBackToTop />
				</body>
			</html>
		</ThemeProvider>
	);
}

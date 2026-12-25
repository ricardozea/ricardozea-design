"use client";

import dynamic from "next/dynamic";

// The back-to-top button stays hidden until the user scrolls 240px, so it does not
// need to ship in the initial JS bundle. It is fixed-position, so loading it late causes no layout shift.
const BackToTop = dynamic(() => import("./BackToTop"), {
	ssr: false,
	loading: () => null,
});

export default function LazyBackToTop() {
	return <BackToTop />;
}

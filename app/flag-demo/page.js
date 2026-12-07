"use client";

import dynamic from "next/dynamic";
const FlagCanvas = dynamic(() => import("../../components/FlagCanvas"), {
	ssr: false,
	loading: () => null,
});

export default function FlagDemoPage() {
	return (
		<main className="flag-fullscreen" aria-hidden="true">
			<FlagCanvas
				className="flag-fullscreen__canvas"
				intensity={2}
				dotMode
				interactionEnabled
				variant="fullscreen"
			/>
		</main>
	);
}
 
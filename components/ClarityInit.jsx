"use client";

import { useEffect } from "react";

export default function ClarityInit() {
	useEffect(() => {
		if (process.env.NODE_ENV !== "production") return;

		const projectId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID?.trim();
		if (!projectId || projectId === "YOUR_CLARITY_PROJECT_ID") return;

		let isCancelled = false;
		let idleHandle = null;
		let timeoutHandle = null;

		const initClarity = () => {
			if (isCancelled) return;
			import("@microsoft/clarity")
				.then((mod) => {
					if (isCancelled) return;
					const Clarity = mod.default || mod;
					Clarity.init(projectId);
				})
				.catch(() => {
					// Fail silently if blocked by ad blockers or network restrictions
				});
		};

		if (typeof window.requestIdleCallback === "function") {
			idleHandle = window.requestIdleCallback(initClarity, { timeout: 3000 });
		} else {
			timeoutHandle = window.setTimeout(initClarity, 2000);
		}

		return () => {
			isCancelled = true;
			if (idleHandle !== null && typeof window.cancelIdleCallback === "function") {
				window.cancelIdleCallback(idleHandle);
			}
			if (timeoutHandle !== null) {
				window.clearTimeout(timeoutHandle);
			}
		};
	}, []);

	return null;
}

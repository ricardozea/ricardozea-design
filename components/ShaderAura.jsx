"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import dynamic from "next/dynamic";

const VERTEX_SHADER = `
	varying vec2 vUv;
	void main() {
		vUv = uv;
		gl_Position = vec4(position.xy, 0.0, 1.0);
	}
`;

const FRAGMENT_SHADER = `
	precision highp float;

	uniform vec2 uResolution;
	uniform vec3 uColor;
	uniform float uTime;
	uniform float uTimeOffset;
	uniform float uSeed;
	uniform float uDirection;
	uniform float uArcLength;
	uniform float uSpeed;
	uniform float uIntensity;
	uniform float uOpacity;
	uniform float uSpread;
	uniform float uRadius;
	uniform float uIsLight;

	varying vec2 vUv;

	float sdRoundedBox(vec2 p, vec2 b, float r) {
		vec2 q = abs(p) - b + vec2(r);
		return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
	}

	void main() {
		vec2 size = max(uResolution, vec2(1.0));
		vec2 halfSize = size * 0.5;
		vec2 p = (vUv - 0.5) * size;
		float radius = clamp(uRadius, 0.0, min(halfSize.x, halfSize.y));

		float d = sdRoundedBox(p, halfSize, radius);
		if (d > 0.5) {
			discard;
		}

		// Distance inward from the rounded card perimeter (in CSS pixels)
		float distIn = max(-d, 0.0);

		// Aspect-normalized coordinates for smooth perimeter angular traversal
		vec2 normP = p / max(halfSize, vec2(1.0));
		float angle = atan(normP.y, normP.x);

		// Per-card deterministic phase, direction, noise wobble, and arc length
		float t = (uTime + uTimeOffset) * uSpeed;
		float dirSign = uDirection < 0.0 ? -1.0 : 1.0;
		float basePhase = uSeed * 1.6180339;
		float wobbleFreq = 0.55 + fract(uSeed * 0.37) * 0.45;
		float lobeSeparation = 2.35 + fract(uSeed * 0.73) * 1.15;

		float theta1 = dirSign * t * 1.15 + basePhase + 0.18 * sin(t * wobbleFreq + uSeed);
		float theta2 = theta1 + dirSign * lobeSeparation + 0.38 * sin(t * (wobbleFreq * 1.15) + uSeed * 2.1);

		float safeArc = max(uArcLength, 0.35);
		float arcPower1 = clamp(3.0 / safeArc, 1.4, 7.5);
		float arcPower2 = clamp(4.5 / safeArc, 2.0, 10.0);

		float lobe1 = pow(0.5 + 0.5 * cos(angle - theta1), arcPower1);
		float lobe2 = pow(0.5 + 0.5 * cos(angle - theta2), arcPower2) * (0.42 + 0.22 * fract(uSeed * 0.53));
		float driftEnergy = clamp(lobe1 + lobe2, 0.0, 1.15);

		// Subtle organic breathing with per-card cadence
		float breathe = 0.88 + 0.12 * sin(t * (1.2 + 0.5 * fract(uSeed * 0.29)) + uSeed);

		// Corner proximity boost for soft corner bloom as lobes sweep past corners
		vec2 cornerAxis = smoothstep(0.42, 1.0, abs(normP));
		float cornerFactor = cornerAxis.x * cornerAxis.y;

		// Crisp perimeter stroke along the rounded edge
		float strokeMask = smoothstep(2.2, 0.0, distIn);
		float strokeEnergy = strokeMask * (0.12 + 0.88 * driftEnergy) * breathe;

		// Soft inward drifting bloom + corner flare
		float minDim = min(size.x, size.y);
		float spreadPx = max(22.0, minDim * max(uSpread, 0.05));
		float bloomFalloff = exp(-distIn / (spreadPx * (0.58 + 0.52 * cornerFactor)));
		float bloomEnergy = bloomFalloff * driftEnergy * (0.22 + 0.34 * cornerFactor) * breathe;

		// Slightly soften bloom opacity on light surfaces so text stays crisp
		float lightScale = mix(1.0, 0.72, uIsLight);

		float strokeAlpha = strokeEnergy * 0.92 * uIntensity * lightScale;
		float bloomAlpha = bloomEnergy * 0.62 * uIntensity * lightScale;
		float alpha = clamp((strokeAlpha + bloomAlpha) * uOpacity, 0.0, 1.0);

		// Strictly monochrome: single card accent color with subtle luminance highlight at stroke core
		vec3 coreTint = mix(uColor, vec3(1.0), 0.24 * strokeMask * clamp(lobe1, 0.0, 1.0) * (1.0 - 0.5 * uIsLight));
		vec3 finalColor = mix(uColor, coreTint, clamp(strokeAlpha / max(strokeAlpha + bloomAlpha, 0.001), 0.0, 1.0));

		gl_FragColor = vec4(finalColor * alpha, alpha);
	}
`;

function parseCssColorToRgb(cssColor) {
	if (!cssColor) return [0.47, 0.86, 0.41]; // fallback #78DC68

	const rgbMatch = cssColor.match(
		/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i
	);
	if (rgbMatch) {
		return [
			Math.min(255, parseFloat(rgbMatch[1])) / 255,
			Math.min(255, parseFloat(rgbMatch[2])) / 255,
			Math.min(255, parseFloat(rgbMatch[3])) / 255,
		];
	}

	const hex = cssColor.trim().replace(/^#/, "");
	if (/^[0-9a-f]{3}$/i.test(hex)) {
		return [
			parseInt(hex[0] + hex[0], 16) / 255,
			parseInt(hex[1] + hex[1], 16) / 255,
			parseInt(hex[2] + hex[2], 16) / 255,
		];
	}
	if (/^[0-9a-f]{6,8}$/i.test(hex)) {
		return [
			parseInt(hex.slice(0, 2), 16) / 255,
			parseInt(hex.slice(2, 4), 16) / 255,
			parseInt(hex.slice(4, 6), 16) / 255,
		];
	}

	return [0.47, 0.86, 0.41];
}

function readNumericCssVar(computedStyle, varName, fallback) {
	const raw = computedStyle.getPropertyValue(varName)?.trim();
	if (!raw) return fallback;
	const parsed = parseFloat(raw);
	return Number.isFinite(parsed) ? parsed : fallback;
}

function resolveDirectionValue(direction, computedStyle) {
	if (direction === "ccw" || direction === "counter-clockwise") return -1;
	if (direction === "cw" || direction === "clockwise") return 1;
	if (typeof direction === "number" && Number.isFinite(direction)) {
		return direction < 0 ? -1 : 1;
	}
	const raw = readNumericCssVar(computedStyle, "--aura-direction", 1);
	return raw < 0 ? -1 : 1;
}

function ShaderAuraWebGL({
	containerRef,
	colorProbeRef,
	color,
	seed,
	direction,
	arcLength,
	timeOffset,
	speed,
	intensity,
	opacity,
	spread,
	radius,
	lockedDark,
	onFallbackChange,
}) {
	const canvasRef = useRef(null);

	useEffect(() => {
		const container = containerRef.current;
		const canvas = canvasRef.current;
		if (!container || !canvas) return;

		let isDisposed = false;
		let renderer = null;
		let scene = null;
		let camera = null;
		let geometry = null;
		let material = null;
		let mesh = null;
		let rafId = null;
		let isVisible = true;
		let isTabVisible = !document.hidden;
		let isContextLost = false;
		let lastTimestamp = 0;
		let elapsedSeconds = 0;

		const readUniformConfig = () => {
			const containerStyle = getComputedStyle(container);
			const probe = colorProbeRef.current;
			const resolvedColorStr = probe
				? getComputedStyle(probe).color
				: color ||
					containerStyle.getPropertyValue("--aura-color").trim() ||
					containerStyle.getPropertyValue("--stage-accent").trim();

			const rgb = parseCssColorToRgb(resolvedColorStr);
			const resolvedSeed =
				seed ?? readNumericCssVar(containerStyle, "--aura-seed", 0);
			const resolvedDirection = resolveDirectionValue(direction, containerStyle);
			const resolvedArcLength =
				arcLength ?? readNumericCssVar(containerStyle, "--aura-arc-length", 1.0);
			const resolvedTimeOffset =
				timeOffset ?? readNumericCssVar(containerStyle, "--aura-time-offset", 0);
			const resolvedSpeed =
				speed ?? readNumericCssVar(containerStyle, "--aura-speed", 0.42);
			const resolvedIntensity =
				intensity ?? readNumericCssVar(containerStyle, "--aura-intensity", 1.0);
			const resolvedOpacity =
				opacity ?? readNumericCssVar(containerStyle, "--aura-opacity", 0.92);
			const resolvedSpread =
				spread ?? readNumericCssVar(containerStyle, "--aura-spread", 0.32);
			const resolvedRadius =
				radius ?? readNumericCssVar(containerStyle, "--aura-radius", 8);
			const isLight = lockedDark
				? 0
				: document.documentElement.classList.contains("light")
					? 1
					: 0;

			return {
				rgb,
				seed: resolvedSeed,
				direction: resolvedDirection,
				arcLength: resolvedArcLength,
				timeOffset: resolvedTimeOffset,
				speed: resolvedSpeed,
				intensity: resolvedIntensity,
				opacity: resolvedOpacity,
				spread: resolvedSpread,
				radius: resolvedRadius,
				isLight,
			};
		};

		const applyUniforms = () => {
			if (!material || !renderer) return;
			const cfg = readUniformConfig();
			material.uniforms.uColor.value.setRGB(cfg.rgb[0], cfg.rgb[1], cfg.rgb[2]);
			material.uniforms.uSeed.value = cfg.seed;
			material.uniforms.uDirection.value = cfg.direction;
			material.uniforms.uArcLength.value = cfg.arcLength;
			material.uniforms.uTimeOffset.value = cfg.timeOffset;
			material.uniforms.uSpeed.value = cfg.speed;
			material.uniforms.uIntensity.value = cfg.intensity;
			material.uniforms.uOpacity.value = cfg.opacity;
			material.uniforms.uSpread.value = cfg.spread;
			material.uniforms.uRadius.value = cfg.radius;
			material.uniforms.uIsLight.value = cfg.isLight;
		};

		const updateSize = () => {
			if (!renderer || !material || isContextLost) return;
			const rect = container.getBoundingClientRect();
			const width = Math.max(1, Math.round(rect.width));
			const height = Math.max(1, Math.round(rect.height));
			const dpr = Math.min(window.devicePixelRatio || 1, 2);

			renderer.setPixelRatio(dpr);
			renderer.setSize(width, height, false);
			material.uniforms.uResolution.value.set(width, height);
		};

		const stopLoop = () => {
			if (rafId !== null) {
				window.cancelAnimationFrame(rafId);
				rafId = null;
			}
			lastTimestamp = 0;
		};

		const renderFrame = (timestamp) => {
			if (isDisposed || !renderer || !scene || !camera || isContextLost) {
				rafId = null;
				return;
			}

			if (!isVisible || !isTabVisible) {
				rafId = null;
				lastTimestamp = 0;
				return;
			}

			if (lastTimestamp === 0) {
				lastTimestamp = timestamp;
			}
			const delta = Math.min((timestamp - lastTimestamp) / 1000, 0.1);
			lastTimestamp = timestamp;
			elapsedSeconds += delta;

			material.uniforms.uTime.value = elapsedSeconds;
			renderer.render(scene, camera);
			rafId = window.requestAnimationFrame(renderFrame);
		};

		const startLoop = () => {
			if (isDisposed || isContextLost || !isVisible || !isTabVisible || !renderer) {
				return;
			}
			if (rafId === null) {
				lastTimestamp = 0;
				rafId = window.requestAnimationFrame(renderFrame);
			}
		};

		let cleanupListeners = () => {};

		import("three")
			.then((THREE) => {
				if (isDisposed) return;

				const createPipeline = () => {
					const cfg = readUniformConfig();
					scene = new THREE.Scene();
					camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
					geometry = new THREE.PlaneGeometry(2, 2);
					material = new THREE.ShaderMaterial({
						vertexShader: VERTEX_SHADER,
						fragmentShader: FRAGMENT_SHADER,
						transparent: true,
						depthWrite: false,
						depthTest: false,
						premultipliedAlpha: true,
						uniforms: {
							uResolution: { value: new THREE.Vector2(1, 1) },
							uColor: {
								value: new THREE.Color().setRGB(
									cfg.rgb[0],
									cfg.rgb[1],
									cfg.rgb[2]
								),
							},
							uTime: { value: elapsedSeconds },
							uTimeOffset: { value: cfg.timeOffset },
							uSeed: { value: cfg.seed },
							uDirection: { value: cfg.direction },
							uArcLength: { value: cfg.arcLength },
							uSpeed: { value: cfg.speed },
							uIntensity: { value: cfg.intensity },
							uOpacity: { value: cfg.opacity },
							uSpread: { value: cfg.spread },
							uRadius: { value: cfg.radius },
							uIsLight: { value: cfg.isLight },
						},
					});
					mesh = new THREE.Mesh(geometry, material);
					scene.add(mesh);
				};

				try {
					renderer = new THREE.WebGLRenderer({
						canvas,
						alpha: true,
						antialias: true,
						powerPreference: "low-power",
						premultipliedAlpha: true,
					});
					renderer.setClearColor(0x000000, 0);
				} catch {
					onFallbackChange(true);
					return;
				}

				createPipeline();
				updateSize();
				onFallbackChange(false);

				const handleContextLost = (event) => {
					event.preventDefault();
					isContextLost = true;
					stopLoop();
					onFallbackChange(true);
				};

				const handleContextRestored = () => {
					if (isDisposed || !renderer) return;
					isContextLost = false;

					if (geometry) geometry.dispose();
					if (material) material.dispose();
					createPipeline();
					updateSize();
					applyUniforms();
					onFallbackChange(false);
					renderer.render(scene, camera);
					startLoop();
				};

				const handleVisibilityChange = () => {
					isTabVisible = !document.hidden;
					if (isTabVisible) {
						startLoop();
					} else {
						stopLoop();
					}
				};

				canvas.addEventListener("webglcontextlost", handleContextLost, false);
				canvas.addEventListener(
					"webglcontextrestored",
					handleContextRestored,
					false
				);
				document.addEventListener("visibilitychange", handleVisibilityChange);

				const resizeObserver = new ResizeObserver(() => {
					updateSize();
					if (renderer && scene && camera && !isContextLost && isVisible) {
						renderer.render(scene, camera);
					}
				});
				resizeObserver.observe(container);

				const intersectionObserver = new IntersectionObserver(
					(entries) => {
						for (const entry of entries) {
							isVisible = entry.isIntersecting;
						}
						if (isVisible) {
							applyUniforms();
							startLoop();
						} else {
							stopLoop();
						}
					},
					{ rootMargin: "120px" }
				);
				intersectionObserver.observe(container);

				// Sync uniforms when Light/Dark theme class or theme stylesheet changes
				const themeObserver = new MutationObserver((mutations) => {
					window.requestAnimationFrame(() => {
						if (!isDisposed) {
							applyUniforms();
						}
					});
					for (const mutation of mutations) {
						for (const node of mutation.addedNodes) {
							if (
								node.nodeType === Node.ELEMENT_NODE &&
								node.tagName === "LINK" &&
								node.dataset?.theme
							) {
								node.addEventListener(
									"load",
									() => {
										if (!isDisposed) {
											applyUniforms();
										}
									},
									{ once: true }
								);
							}
						}
					}
				});
				themeObserver.observe(document.documentElement, {
					attributes: true,
					attributeFilter: ["class"],
				});
				themeObserver.observe(document.head, {
					childList: true,
				});

				cleanupListeners = () => {
					canvas.removeEventListener(
						"webglcontextlost",
						handleContextLost,
						false
					);
					canvas.removeEventListener(
						"webglcontextrestored",
						handleContextRestored,
						false
					);
					document.removeEventListener(
						"visibilitychange",
						handleVisibilityChange
					);
					resizeObserver.disconnect();
					intersectionObserver.disconnect();
					themeObserver.disconnect();
				};

				startLoop();
			})
			.catch(() => {
				if (!isDisposed) {
					onFallbackChange(true);
				}
			});

		return () => {
			isDisposed = true;
			stopLoop();
			cleanupListeners();
			if (geometry) geometry.dispose();
			if (material) material.dispose();
			if (renderer) renderer.dispose();
		};
	}, [
		containerRef,
		colorProbeRef,
		color,
		seed,
		direction,
		arcLength,
		timeOffset,
		speed,
		intensity,
		opacity,
		spread,
		radius,
		lockedDark,
		onFallbackChange,
	]);

	return (
		<canvas
			ref={canvasRef}
			className="shader-aura-canvas"
			aria-hidden="true"
		/>
	);
}

const LazyShaderAuraWebGL = dynamic(() => Promise.resolve(ShaderAuraWebGL), {
	ssr: false,
	loading: () => null,
});

export function ShaderAura({
	as: Component = "div",
	className = "",
	style,
	color,
	seed,
	direction,
	arcLength,
	timeOffset,
	fallbackAngle,
	speed,
	intensity,
	opacity,
	spread,
	radius = 8,
	lockedDark = false,
	children,
	...rest
}) {
	const containerRef = useRef(null);
	const colorProbeRef = useRef(null);
	const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
	const [useStaticFallback, setUseStaticFallback] = useState(true);

	useEffect(() => {
		const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
		const syncMotion = () => {
			setPrefersReducedMotion(mediaQuery.matches);
			if (mediaQuery.matches) {
				setUseStaticFallback(true);
			}
		};
		syncMotion();
		mediaQuery.addEventListener("change", syncMotion);
		return () => mediaQuery.removeEventListener("change", syncMotion);
	}, []);

	const handleFallbackChange = useCallback((shouldFallback) => {
		setUseStaticFallback(shouldFallback);
	}, []);

	const normalizedDirection =
		direction === "ccw" || direction === "counter-clockwise"
			? -1
			: direction === "cw" || direction === "clockwise"
				? 1
				: direction;

	const mergedStyle = {
		...(color ? { "--aura-color": color } : {}),
		...(seed != null ? { "--aura-seed": seed } : {}),
		...(normalizedDirection != null ? { "--aura-direction": normalizedDirection } : {}),
		...(arcLength != null ? { "--aura-arc-length": arcLength } : {}),
		...(timeOffset != null ? { "--aura-time-offset": timeOffset } : {}),
		...(fallbackAngle != null ? { "--aura-fallback-angle": `${fallbackAngle}deg` } : {}),
		...(speed != null ? { "--aura-speed": speed } : {}),
		...(intensity != null ? { "--aura-intensity": intensity } : {}),
		...(opacity != null ? { "--aura-opacity": opacity } : {}),
		...(spread != null ? { "--aura-spread": spread } : {}),
		...(radius != null ? { "--aura-radius": `${radius}px` } : {}),
		...style,
	};

	const showFallback = prefersReducedMotion || useStaticFallback;

	return (
		<Component
			ref={containerRef}
			className={`aura-card-frame ${className}`.trim()}
			data-aura-state={showFallback ? "fallback" : "webgl"}
			style={mergedStyle}
			{...rest}
		>
			<span
				ref={colorProbeRef}
				className="shader-aura-color-probe"
				aria-hidden="true"
			/>
			<span className="shader-aura-fallback" aria-hidden="true" />
			{!prefersReducedMotion && (
				<LazyShaderAuraWebGL
					containerRef={containerRef}
					colorProbeRef={colorProbeRef}
					color={color}
					seed={seed}
					direction={normalizedDirection}
					arcLength={arcLength}
					timeOffset={timeOffset}
					speed={speed}
					intensity={intensity}
					opacity={opacity}
					spread={spread}
					radius={radius}
					lockedDark={lockedDark}
					onFallbackChange={handleFallbackChange}
				/>
			)}
			<div className="aura-card-content">{children}</div>
		</Component>
	);
}

export const AuraCardFrame = ShaderAura;
export default ShaderAura;

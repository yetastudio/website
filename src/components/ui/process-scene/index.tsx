'use client';

//! React Core
import { useEffect, useRef } from 'react';

//! Hooks
import { useTranslations } from 'next-intl';
import { useHydrated } from '@/hooks/useHydrated';

//! Components
import { SceneView } from './scenes';
import type { ProcessStep, SceneCopy, SceneProps } from './shared';

export type ProcessSceneProps = {
	step: ProcessStep;
	/** `hover` rests on the poster and plays while the pointer is on the scene's card (once, when seen, on touch). */
	play?: SceneProps<ProcessStep>['play'];
	className?: string;
};

/**
 * The Our Process step happening, as a small Stageshow product scene for the
 * Process Card's wash tile (342 × 160). Decorative (aria-hidden, nothing
 * focusable, no pointer events). The server sends only its sized root (the
 * scene's markup was a large share of the landing's HTML); the poster draws on
 * hydration, the story plays only while on screen (looping unless `play` says
 * otherwise), and reduced motion keeps the poster alone. Words come from
 * messages `ourProcess.scenes.<step>`.
 */
export function ProcessScene({ step, play, className }: ProcessSceneProps) {
	const t = useTranslations('ourProcess');
	const copy = t.raw('scenes') as SceneCopy;
	const hydrated = useHydrated();
	const root = useRef<HTMLDivElement>(null);

	// The scene never takes the pointer, so its card's hover is passed on to the stage, which listens on its own box
	useEffect(() => {
		const card = play === 'hover' ? root.current?.closest('article') : null;
		if (!card) return;
		const relay = (event: PointerEvent) => root.current?.querySelector('.ss-fit')?.dispatchEvent(new PointerEvent(event.type));
		card.addEventListener('pointerenter', relay);
		card.addEventListener('pointerleave', relay);
		return () => {
			card.removeEventListener('pointerenter', relay);
			card.removeEventListener('pointerleave', relay);
		};
	}, [play]);

	return <SceneView ref={root} step={step} copy={copy} play={play} className={className} hollow={!hydrated} />;
}

// Plain helpers (PROCESS_STEPS, isProcessStep) live in ./shared, so a server
// component can call them; this module is a client boundary.
export type { ProcessStep } from './shared';
export default ProcessScene;

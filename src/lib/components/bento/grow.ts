// Hold the pointer on a card of the first page and it grows to fill most of the screen:
// a bar fills along its top edge for DWELL ms, then a copy of the card glides to the middle
// and scales up. Moving the pointer into the enlarged card and out again, a click outside
// it or Escape puts it back. The Threads card ([data-panel]) unfolds instead into the
// panel of his newest posts (.thx). Pointer devices only: on touch, cards stay links.
const DWELL = 700;
const MOVE = 550;
const MAX_SCALE = 2;

interface Open {
	overlay: HTMLElement;
	card: HTMLElement;
	clone?: HTMLElement;
	panel?: HTMLElement;
	from?: Partial<CSSStyleDeclaration>;
	off?: () => void;
}

export function growOnHold(root: HTMLElement, onPanel: () => void): () => void {
	if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return () => {};

	let current: Open | null = null;
	let px = -1;
	let py = -1;
	const html = document.documentElement;
	const onMove = (event: MouseEvent) => {
		px = event.clientX;
		py = event.clientY;
	};
	const under = (element: Element) => element.contains(document.elementFromPoint(px, py));

	// Count only a real move into the enlarged card once it has settled; leaving it then closes.
	function closeOnLeave(element: HTMLElement): () => void {
		const settled = performance.now() + MOVE + 50;
		let inside = false;
		const move = () => {
			if (performance.now() > settled) inside = true;
		};
		const leave = () => {
			if (inside) close();
		};
		element.addEventListener('mousemove', move);
		element.addEventListener('mouseleave', leave);
		return () => {
			element.removeEventListener('mousemove', move);
			element.removeEventListener('mouseleave', leave);
		};
	}

	function overlay(): HTMLElement {
		const element = document.createElement('div');
		element.className = 'bento-overlay';
		element.addEventListener('click', close);
		document.body.append(element);
		return element;
	}

	function close() {
		if (!current) return;
		const { overlay, card, clone, panel, from, off } = current;
		current = null;
		off?.();
		overlay.classList.remove('on');
		html.classList.remove('bento-lock');
		const shown = clone ?? panel;
		// A pointer resting on the card after it closes must leave before the card arms again.
		card.dataset.cool = under(card) || (shown && under(shown)) ? '1' : '';
		if (clone) clone.style.transform = 'none';
		if (panel && from) {
			panel.classList.remove('shown');
			Object.assign(panel.style, from);
		}
		setTimeout(() => {
			overlay.remove();
			clone?.remove();
			if (panel) {
				panel.classList.remove('open', 'anim');
				panel.style.left = '-2000px';
			}
			card.style.visibility = '';
		}, MOVE);
	}

	function openPanel(card: HTMLElement, panel: HTMLElement) {
		onPanel();
		const r = card.getBoundingClientRect();
		const width = Math.min(620, innerWidth * 0.94);
		const height = Math.min(innerHeight * 0.9, 980);
		const from = {
			left: `${r.left}px`,
			top: `${r.top}px`,
			width: `${r.width}px`,
			height: `${r.height}px`
		};
		const shade = overlay();
		panel.classList.remove('anim');
		Object.assign(panel.style, from);
		panel.classList.add('open');
		panel.removeAttribute('aria-hidden');
		card.style.visibility = 'hidden';
		panel.getBoundingClientRect();
		panel.classList.add('anim', 'shown');
		shade.classList.add('on');
		html.classList.add('bento-lock');
		Object.assign(panel.style, {
			left: `${(innerWidth - width) / 2}px`,
			top: `${(innerHeight - height) / 2}px`,
			width: `${width}px`,
			height: `${height}px`
		});
		const off = closeOnLeave(panel);
		current = {
			overlay: shade,
			card,
			panel,
			from,
			off: () => {
				off();
				panel.setAttribute('aria-hidden', 'true');
			}
		};
	}

	function open(card: HTMLElement) {
		if (current) return;
		card.classList.remove('arming');
		if (card.hasAttribute('data-panel')) {
			const panel = root.querySelector<HTMLElement>('.thx');
			if (panel) return openPanel(card, panel);
		}
		const r = card.getBoundingClientRect();
		const scale = Math.min(
			(innerWidth * 0.86) / r.width,
			(innerHeight * 0.86) / r.height,
			MAX_SCALE
		);
		const dx = innerWidth / 2 - (r.left + (r.width * scale) / 2);
		const dy = innerHeight / 2 - (r.top + (r.height * scale) / 2);
		const shade = overlay();
		const clone = card.cloneNode(true) as HTMLElement;
		clone.classList.add('zclone');
		clone.removeAttribute('id');
		clone.querySelectorAll('[id]').forEach((element) => element.removeAttribute('id'));
		Object.assign(clone.style, {
			left: `${r.left}px`,
			top: `${r.top}px`,
			width: `${r.width}px`,
			height: `${r.height}px`
		});
		document.body.append(clone);
		card.style.visibility = 'hidden';
		clone.getBoundingClientRect();
		shade.classList.add('on');
		html.classList.add('bento-lock');
		clone.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`;
		clone.addEventListener('click', (event) => {
			if (!(event.target as Element).closest('a')) close();
		});
		current = { overlay: shade, card, clone, off: closeOnLeave(clone) };
	}

	const cards = Array.from(root.querySelectorAll<HTMLElement>('.c'));
	const stops = cards.map((card) => {
		let timer: ReturnType<typeof setTimeout> | undefined;
		const enter = () => {
			if (current || card.dataset.cool) return;
			card.classList.add('arming');
			timer = setTimeout(() => open(card), DWELL);
		};
		const leave = () => {
			card.dataset.cool = '';
			card.classList.remove('arming');
			clearTimeout(timer);
		};
		card.addEventListener('mouseenter', enter);
		card.addEventListener('mouseleave', leave);
		return () => {
			card.removeEventListener('mouseenter', enter);
			card.removeEventListener('mouseleave', leave);
			clearTimeout(timer);
		};
	});
	const onKey = (event: KeyboardEvent) => {
		if (event.key === 'Escape') close();
	};
	window.addEventListener('mousemove', onMove, { passive: true });
	window.addEventListener('keydown', onKey);

	return () => {
		close();
		stops.forEach((stop) => stop());
		window.removeEventListener('mousemove', onMove);
		window.removeEventListener('keydown', onKey);
	};
}

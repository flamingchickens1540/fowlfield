<script lang="ts">
	import { MatchPhase } from '#lib/types.ts';
	import { onDestroy } from 'svelte';
	import { goto, refreshAll } from '$app/navigation';
	import { resolve } from '$app/paths';

	let locked = false;

	function block(e: MouseEvent) {
		const target = e.target as HTMLElement;
		if (!target.closest('button')) return;
		if (locked) {
			e.stopPropagation();
			e.preventDefault();
			return;
		}
		locked = true;
		setTimeout(() => (locked = false), 250);
	}

	let { data } = $props();
	const match = $derived(data.match);

	const updateInterval = setInterval(async () => {
		refreshAll();
	}, 1000);
	onDestroy(() => {
		clearInterval(updateInterval);
	});

	async function handleScore(color: 'red' | 'blue' | 'bonus') {
		const res = await fetch('/api/score', {
			method: 'POST',
			body: JSON.stringify({
				robotColor: color == 'bonus' ? 'red' : color,
				coneColor: color,
				pos: 9
			})
		});
		if (!res.ok) console.error(res.text());
		const data = await res.json();
		if (data.success) refreshAll();
	}

	async function handleFoul(color: 'red' | 'blue') {
		const res = await fetch('/api/foul', {
			method: 'POST',
			body: JSON.stringify({ color })
		});
		if (!res.ok) console.error(res.text());
		const data = await res.json();
		if (data.success) refreshAll();
	}
</script>

<div class="flex h-screen w-screen flex-col gap-4 p-2">
	<div
		class="flex h-100 w-full flex-col items-center justify-center gap-2 border-4 border-(--white) p-2 text-(--white)"
	>
		<p class="text-3x">{match.key}</p>
		<p class="text-4xl">{match.timer}</p>
		<div class="flex gap-3 text-center">
			<p class="text-4xl text-(--red)">{match.redScore.total}</p>
			<p class="text-4xl text-(--blue)">{match.blueScore.total}</p>
		</div>
		{#if match.phase == MatchPhase.PostMatch}
			<button class="button-primary mt-1.5" onclick={() => goto(resolve('/ref'))}>Finish</button>
		{/if}
	</div>
	<div
		class="flex size-full items-center justify-center gap-5 rounded-lg border-4 border-(--white) p-4"
		onclickcapture={block}
	>
		<button
			disabled={match.phase == MatchPhase.PreMatch}
			class="size-full rounded-lg bg-(--red) text-3xl text-(--red) transition active:text-(--black) disabled:size-full"
			onclick={() => handleScore('red')}>+1</button
		>
		<button
			disabled={match.phase == MatchPhase.PreMatch}
			class="size-full rounded-lg bg-(--white) text-3xl text-(--white) transition active:text-(--black) disabled:size-full"
			onclick={() => handleScore('bonus')}>+1</button
		>
		<button
			disabled={match.phase == MatchPhase.PreMatch}
			class="size-full rounded-lg bg-(--blue) text-3xl text-(--blue) transition active:text-(--black) disabled:size-full"
			onclick={() => handleScore('blue')}>+1</button
		>
	</div>
	<div
		class="flex h-100 w-full items-center justify-center gap-5 rounded-lg border-4 border-(--white) p-4"
		onclickcapture={block}
	>
		<button
			disabled={match.phase == MatchPhase.PreMatch}
			class="size-full rounded-lg bg-(--red) text-3xl text-(--black) transition disabled:size-full"
			onclick={() => handleFoul('red')}>Foul</button
		>
		<button
			disabled={match.phase == MatchPhase.PreMatch}
			class="size-full rounded-lg bg-(--blue) text-3xl text-(--black) transition disabled:size-full"
			onclick={() => handleFoul('blue')}>Foul</button
		>
	</div>
</div>

<style>
	button:active {
		scale: 90%;
	}
</style>

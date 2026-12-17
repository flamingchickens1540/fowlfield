<script lang="ts">
	import { Card, MatchPhase } from '#lib/types.ts';
	import { onDestroy } from 'svelte';
	import Badge from '../../components/badge.svelte';
	import { goto, refreshAll } from '$app/navigation';
	import { fade } from 'svelte/transition';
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
	const robot = $derived(data.robot);
	const match = $derived(data.match);
	const robotColor = $derived.by(() => {
		const colors = ['red', 'blue'] as const;
		const slots = [1, 2, 3] as const;
		for (const color of colors) {
			for (const i of slots) {
				const robotKey = `${color}Robots` as const;
				const miniKey = `${color}MiniBots` as const;
				const slot = `bot${i}` as const;
				if (match[robotKey][slot].number == robot.number) return color;
				else if (match[miniKey][slot].number == robot.number) return color;
			}
		}
	});
	let blueOnLeft = $state(true);
	let bonusBunny = $state(false);
	let autoCrossed = $state(false);
	let showFinishedModal = $state(false);

	const updateInterval = setInterval(async () => {
		refreshAll();
	}, 1000);
	onDestroy(() => {
		clearInterval(updateInterval);
	});

	let tapError = $state('');
	function checkOk(res: Response) {
		if (res.ok) {
			tapError = '';
			return true;
		}
		tapError =
			res.status === 401
				? 'Logged out! Reload this page and log in again. Your last tap was NOT counted.'
				: `Tap failed (${res.status}). Try again.`;
		return false;
	}

	async function handleScore(pos: number) {
		if (pos < 1 || pos > 9) throw new Error('how???');
		const res = await fetch('/api/score', {
			method: 'POST',
			body: JSON.stringify({
				robotColor,
				coneColor: bonusBunny ? 'bonus' : robotColor,
				pos
			})
		});
		if (!checkOk(res)) return;
		const data = await res.json();
		bonusBunny = false;
		if (data.success) refreshAll();
	}

	async function handleFoul() {
		const res = await fetch('/api/foul', {
			method: 'POST',
			body: JSON.stringify({
				color: robotColor
			})
		});
		if (!checkOk(res)) return;
		const data = await res.json();
		if (data.success) refreshAll();
	}
</script>

{#if tapError}
	<div
		role="alert"
		class="fixed inset-x-0 top-0 z-50 bg-(--red) p-3 text-center text-xl text-(--white)"
	>
		{tapError}
	</div>
{/if}
<button
	class="fixed top-5 left-5 rounded-md bg-(--black2) p-2"
	onclick={() => (blueOnLeft = !blueOnLeft)}>Swap Side</button
>
<div class="flex h-screen w-screen flex-col">
	<div
		class="flex h-fit w-full flex-col items-center justify-center gap-2 border-4 p-2 text-(--white)"
		style="border-color: {robotColor};"
	>
		<div class="flex items-center justify-center gap-2">
			<p class="text-3xl" style="color: {robotColor};">{robot.number}</p>
			<div class="rounded-lg bg-(--black) text-xl">
				{#if robot.card == Card.Yellow}
					<Badge color="yellow">Yellow</Badge>
				{:else if robot.card == Card.Red}
					<Badge color="red">Red</Badge>
				{/if}
			</div>
		</div>
		<p class="text-2x">{match.key}</p>
		<p class="text-3xl">{match.timer}</p>
		<div class="flex gap-3 text-center">
			<p class="text-3xl text-(--red)">{match.redScore.total}</p>
			<p class="text-3xl text-(--blue)">{match.blueScore.total}</p>
		</div>
		<label class="inline-flex cursor-pointer items-center">
			<input type="checkbox" bind:checked={autoCrossed} class="peer sr-only" />
			<div
				class="peer relative h-5 w-9 rounded-full bg-(--grey) transition-colors
			peer-checked:bg-(--green4)
			peer-focus-visible:ring-4 peer-focus-visible:ring-(--green1)
			after:absolute after:inset-s-0.5 after:top-0.5 after:h-4 after:w-4
			after:rounded-full after:bg-(--white) after:transition-all after:content-['']
			peer-checked:after:translate-x-4"
			></div>
			<span class="ms-3 text-sm font-medium text-(--white) select-none">Auto Line Cross</span>
		</label>
		{#if match.phase == MatchPhase.PostMatch}
			<button class="button-primary mt-1.5" onclick={() => (showFinishedModal = true)}
				>Finish</button
			>
		{/if}
	</div>
	<div class="flex size-full">
		<span class="w-10 {blueOnLeft ? 'bg-(--blue)' : 'bg-(--red)'}"></span>
		<div class="grid size-full grid-cols-3 grid-rows-3 gap-2 rounded-md p-2" onclickcapture={block}>
			{#each blueOnLeft ? [2, 3, 4, 1, 9, 5, 8, 7, 6] : [6, 7, 8, 5, 9, 1, 4, 3, 2] as pos (pos)}
				{#if pos == 9}
					<div class="size-full rounded-lg bg-(--white)/50"></div>
				{:else}
					<button
						disabled={match.phase == MatchPhase.PreMatch}
						class="size-full rounded-lg {bonusBunny
							? 'bg-(--yellow)'
							: 'bg-(--white)'} text-3xl text-(--black) transition disabled:size-full"
						onclick={() => handleScore(pos)}>{pos}</button
					>
				{/if}
			{/each}
		</div>
		<span class="w-10 {blueOnLeft ? 'bg-(--red)' : 'bg-(--blue)'}"></span>
	</div>
	<div class="flex h-40 justify-center gap-2 p-2 text-3xl text-(--black)">
		<button
			aria-label="Bonus Bunny"
			class="size-full rounded-lg bg-(--white) transition"
			onclick={() => (bonusBunny = !bonusBunny)}>Bonus Bunny</button
		>
		<button
			aria-label="Foul"
			class="size-full rounded-lg bg-(--grey) transition"
			onclick={handleFoul}>Foul</button
		>
	</div>
</div>

{#if showFinishedModal}
	<div
		transition:fade={{ duration: 250 }}
		class="fixed inset-0 z-50 flex items-center justify-center bg-(--black)/50 text-3xl"
	>
		<div
			class="flex h-fit w-100 flex-col items-center justify-center gap-3 rounded-lg border border-(--white)/10 bg-(--black2) p-4 pr-20 pl-20 text-center shadow-lg"
		>
			<h1>Verify match scores?</h1>
			<p class="text-xl text-(--grey)">One ref do this per match</p>
			<p class="nunito text-(--grey)">your work has been saved</p>
			<button class="button-primary" onclick={() => goto(resolve('/ref/verify'))}>Do it!</button>
			<button class="button-accent" onclick={() => goto(resolve('/ref/setup'))}>Not my job</button>
		</div>
	</div>
{/if}

<style>
	button:active {
		scale: 90%;
	}
</style>

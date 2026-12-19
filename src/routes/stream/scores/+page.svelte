<script lang="ts">
	import { refreshAll } from '$app/navigation';
	import logo from '#lib/assets/cone-zone.png';
	import { Card } from '#lib/types.ts';
	import type { Robot } from '#lib/types.ts';
	const { data } = $props();

	$effect(() => {
		const id = setInterval(() => refreshAll(), 500);
		return () => clearInterval(id);
	});
	const match = $derived(data.currentMatch);
	let winner = $derived.by(() => {
		if (match.redScore.total > match.blueScore.total) return 'red';
		else if (match.blueScore.total > match.redScore.total) return 'blue';
		else if (match.blueScore.total == match.redScore.total) return 'tie';
	});
	const slots = ['bot1', 'bot2', 'bot3'] as const;
</script>

{#snippet bot(robot: Robot)}
	<div class="flex items-center gap-3">
		<p class="nunito text-5xl text-(--whtie)">{robot.number}</p>
		<span
			aria-hidden={robot.card == Card.None}
			class="flex h-11 w-9 items-center justify-center rounded-md border border-(--black) bg-(--white) {robot.card ==
			Card.None
				? 'invisible'
				: ''}"
		>
			<span
				role="img"
				aria-label={robot.card == Card.Red ? 'Red card' : 'Yellow card'}
				class="h-8 w-5 rounded-xs border border-(--black) {robot.card == Card.Red
					? 'bg-[#e11d2e]'
					: 'bg-(--yellow)'}"
			></span>
		</span>
	</div>
{/snippet}

<div class="flex h-screen w-screen items-center justify-center bg-transparent">
	<div class="relative flex h-180 w-280 flex-col rounded-sm border-2 border-(--black)">
		{#if winner != 'blue'}
			<div
				class="absolute -top-20 left-15 z-10 border border-(--black) bg-(--yellow) p-4 pr-5 pl-5 text-5xl text-(--black)"
			>
				Winner
			</div>
		{/if}
		<div class="relative flex h-80 w-full">
			<div class="flex size-full items-center bg-(--red) text-9xl">
				<p class="ml-30">{match.redScore.total}</p>
			</div>
			<div
				class="absolute bottom-0 left-1/2 z-10 flex size-80 -translate-x-1/2 translate-y-1/8 flex-col items-center justify-center gap-1 rounded-full border border-(--black) bg-(--white) text-(--black)"
			>
				<img
					src={logo}
					alt="Cone Zone logo"
					class="-my-4 h-full w-auto translate-x-1.5 object-contain"
				/>
			</div>
			{#if winner != 'red'}
				<div
					class="absolute -top-20 right-15 z-10 border border-(--black) bg-(--yellow) p-4 pr-5 pl-5 text-5xl text-(--black)"
				>
					Winner
				</div>
			{/if}
			<div class="flex size-full items-center justify-end bg-(--blue) text-9xl">
				<p class="mr-30">{match.blueScore.total}</p>
			</div>
		</div>
		<div class="flex size-full border border-(--black) bg-(--white)">
			<div class="flex size-full items-center justify-between border border-(--black) p-2">
				<div
					class="ml-10 flex size-fit flex-col items-center justify-center gap-3 rounded-md border border-(--black) bg-(--red) p-8"
				>
					{#each slots as slot (slot)}
						{@render bot(match.redRobots[slot])}
					{/each}
					{#if match.redMiniBots.bot1.number != ''}
						<div class="h-1 w-[80%] bg-(--black)"></div>
						{#each slots as slot (slot)}
							{@render bot(match.redMiniBots[slot])}
						{/each}
					{/if}
				</div>
				<div class="nunito flex flex-col items-center justify-center gap-3 text-5xl text-(--black)">
					<p>{match.redScore.auto}</p>
					<p>{match.redScore.cones}</p>
					<p>{match.redScore.runs}</p>
					<p>{match.redScore.tickTackToes}</p>
					<p>{match.redScore.bonusBunnyPoints}</p>
					<p>{match.redScore.penalty}</p>
				</div>
			</div>
			<div
				class="nunito flex h-full w-80 shrink-0 flex-col items-center justify-center gap-2 border border-(--black) text-5xl text-(--black)"
			>
				<p>Auto</p>
				<p>Cones</p>
				<p>Runs</p>
				<p>Tic Tac Toe</p>
				<p>Bonus Bunny</p>
				<p>Penalty</p>
			</div>
			<div class="flex size-full items-center justify-between border border-(--black) p-2">
				<div class="nunito flex flex-col items-center justify-center gap-3 text-5xl text-(--black)">
					<p>{match.blueScore.auto}</p>
					<p>{match.blueScore.cones}</p>
					<p>{match.blueScore.runs}</p>
					<p>{match.blueScore.tickTackToes}</p>
					<p>{match.blueScore.bonusBunnyPoints}</p>
					<p>{match.blueScore.penalty}</p>
				</div>
				<div
					class="mr-10 flex size-fit flex-col items-center justify-center gap-3 rounded-md border border-(--black) bg-(--blue) p-8"
				>
					{#each slots as slot (slot)}
						{@render bot(match.blueRobots[slot])}
					{/each}
					{#if match.blueMiniBots.bot1.number != ''}
						<div class="h-1 w-[80%] bg-(--black)"></div>
						{#each slots as slot (slot)}
							{@render bot(match.blueMiniBots[slot])}
						{/each}
					{/if}
				</div>
			</div>
		</div>
		<div class="flex h-10 w-full items-center justify-between bg-(--black2) p-6">
			<p class="nunito text-4xl">Bunnybots 2026: Cone Zone</p>
			<p class="nunito text-4xl">{match.key}</p>
		</div>
	</div>
</div>

<style>
	:global(body) {
		background-color: transparent;
	}
</style>

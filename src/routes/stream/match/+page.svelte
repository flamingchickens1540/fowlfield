<script lang="ts">
	import logo from '#lib/assets/cone-zone.png';
	import { Cone, MatchPhase } from '#lib/types.ts';
	import { refreshAll } from '$app/navigation';
	const { data } = $props();
	const match = $derived(data.currentMatch);
	const eventName = 'Bunnybots 2026: Cone Zone';
	const slots = ['bot1', 'bot2', 'bot3'] as const;

	$effect(() => {
		const id = setInterval(() => refreshAll(), 250);
		return () => clearInterval(id);
	});

	// sound files live in static/sounds/{start,auto-end,thirty,end}.mp3
	const play = (name: string) =>
		new Audio(`/sounds/${name}.wav`).play().catch((e) => {
			console.error(e);
		});
	let prevPhase: MatchPhase = MatchPhase.PostMatch;
	let warned = false;
	$effect(() => {
		const { phase, timer } = match;
		if (phase !== prevPhase) {
			if (prevPhase === MatchPhase.PreMatch && phase === MatchPhase.Auto) play('start');
			else if (prevPhase === MatchPhase.PreTele && phase === MatchPhase.Teleop) play('tele-start');
			else if (prevPhase === MatchPhase.Teleop && phase === MatchPhase.PostMatch) play('end');
			prevPhase = phase;
			warned = false;
		}
		if (phase === MatchPhase.Teleop && !warned && timer <= '00:30') {
			warned = true;
			play('warn');
		}
	});
</script>

<div class="flex h-fit w-screen justify-center">
	<div class="fixed bottom-10 m-auto flex h-40 w-[60%] justify-between">
		<div class="flex size-full items-center justify-end bg-(--blue) text-8xl">
			<p class="mr-30">{match.blueScore.total}</p>
		</div>
		<div class="z-10 flex flex-col items-center justify-center gap-2 bg-(--white) p-2">
			{#each slots as slot (slot)}
				<p class="nunito text-2xl text-(--black)">{match.blueRobots[slot].number}</p>
			{/each}
		</div>
		<div class="flex flex-col items-center justify-center gap-2 bg-(--white) p-2">
			{#each slots as slot (slot)}
				<p class="nunito text-2xl text-(--black)">{match.redRobots[slot].number}</p>
			{/each}
		</div>
		<div class="flex size-full items-center bg-(--red) text-8xl">
			<p class="ml-30">{match.redScore.total}</p>
		</div>
		<div
			class="absolute top-1/2 left-1/2 z-10 flex size-60 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center gap-1 rounded-full bg-(--white) text-(--black)"
		>
			<img
				src={logo}
				alt="Cone Zone logo"
				class="-my-4 h-40 w-auto translate-x-1.5 object-contain"
			/>
			<span class="text-6xl leading-none font-bold tabular-nums">{match.timer}</span>
		</div>

		<div
			class="nunito absolute inset-x-0 top-full flex h-7 items-center justify-between bg-neutral-600 px-4 text-lg text-white"
		>
			<span>{eventName}</span>
			<span>{match.key}</span>
		</div>
	</div>
</div>

<div class="fixed top-5 right-5 grid grid-cols-3 gap-2">
	{#each [2, 3, 4, 1, 9, 5, 8, 7, 6] as pos (pos)}
		{@const top = new Map(
			match.fieldData.map((field): [number, Cone | undefined] => [
				field.position,
				field.cones.at(-1)
			])
		)}
		{@const bgColor =
			top.get(pos) === Cone.Red
				? 'bg-(--red)'
				: top.get(pos) === Cone.Blue
					? 'bg-(--blue)'
					: top.get(pos) === Cone.Bonus
						? 'bg-(--white)'
						: 'bg-(--black2)'}

		<div class="h-15 w-15 rounded-md {bgColor}"></div>
	{/each}
</div>

<style>
	:global(body) {
		background-color: transparent;
	}
</style>

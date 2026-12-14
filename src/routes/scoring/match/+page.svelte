<script lang="ts">
	import { enhance } from '$app/forms';
	import { onDestroy } from 'svelte';
	import Card from '../../components/card.svelte';
	import { goto, refreshAll } from '$app/navigation';
	import { Cone, MatchPhase } from '#lib/types.js';
	import { resolve } from '$app/paths';

	const { data } = $props();
	const match = $derived(data.currentMatch);
	let ms = $derived(data.timerMs);
	let tick: boolean = $derived(data.tickTimer);

	function getTimerString(ms: number) {
		let seconds = ms / 1000;
		seconds = seconds % 3600;
		const minutes = Math.floor(seconds / 60);
		seconds = Math.floor(seconds % 60);
		let string: string = '0:00';
		if (seconds > 0)
			string = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
		return string;
	}
	const timerInterval = setInterval(async () => {
		if (ms > 0 && tick) ms -= 250;
		if (
			match.phase == MatchPhase.PreMatch ||
			match.phase == MatchPhase.PostMatch ||
			match.phase == MatchPhase.PreTele
		)
			match.timer = getTimerString(0);
		else match.timer = getTimerString(ms);
	}, 250);
	const updateInterval = setInterval(async () => {
		refreshAll();
	}, 500);
	onDestroy(() => {
		clearInterval(timerInterval);
		clearInterval(updateInterval);
	});
</script>

<div class="flex h-screen w-screen flex-col gap-2 p-2">
	<div
		class="flex h-80 flex-col items-center justify-center gap-2 rounded-lg border-5 border-(--white)"
	>
		<p
			class="text-3xl"
			style="color: var(--{match.phase == MatchPhase.PostMatch
				? match.refVerified
					? 'green4'
					: 'red'
				: 'white'})"
		>
			{match.key}
		</p>
		<p
			class="text-3xl"
			style="color: var(--{match.phase == MatchPhase.PostMatch
				? match.refVerified
					? 'green4'
					: 'red'
				: 'white'})"
		>
			{match.phase}: {match.timer} ({ms})
		</p>
		<div class="flex gap-2">
			<form action="?/toggleTimer" method="post" use:enhance>
				<input type="hidden" name="state" value="true" />
				<button type="submit" class="button-primary">Start Timer</button>
			</form>
			<form action="?/toggleTimer" method="post" use:enhance>
				<input type="hidden" name="state" value="false" />
				<button type="submit" class="button-primary">Pause Timer</button>
			</form>
			{#if !match.refVerified}
				<button class="button-destructive" onclick={() => goto(resolve('/scoring'))}>Back</button>
			{:else}
				<button class="button-primary" onclick={() => goto(resolve('/scoring'))}>Finish</button>
			{/if}
		</div>
		<div class="flex justify-around gap-2">
			<p>Override Match Phase |</p>
			<form action="?/overridePhase" method="post" use:enhance>
				<input type="hidden" name="phase" value={MatchPhase.PreMatch} />
				<button type="submit">PreMatch</button>
			</form>
			<form action="?/overridePhase" method="post" use:enhance>
				<input type="hidden" name="phase" value={MatchPhase.Auto} />
				<button type="submit">Auto</button>
			</form>
			<form action="?/overridePhase" method="post" use:enhance>
				<input type="hidden" name="phase" value={MatchPhase.PreTele} />
				<button type="submit">PreTele</button>
			</form>
			<form action="?/overridePhase" method="post" use:enhance>
				<input type="hidden" name="phase" value={MatchPhase.Teleop} />
				<button type="submit">Teleop</button>
			</form>
			<form action="?/overridePhase" method="post" use:enhance>
				<input type="hidden" name="phase" value={MatchPhase.PostMatch} />
				<button type="submit">PostMatch</button>
			</form>
		</div>
		<div class="flex gap-3 text-center">
			<p class="text-5xl text-(--red)">{match.redScore.total}</p>
			<p class="text-5xl text-(--blue)">{match.blueScore.total}</p>
		</div>
	</div>
	<div class="flex size-full justify-between gap-5">
		{#each ['red', 'blue'] as color, i (color)}
			{#if i === 1}
				{@const top = new Map(
					match.fieldData.map((field): [number, Cone | undefined] => [
						field.position,
						field.cones.at(-1)
					])
				)}
				<div class="grid size-full grid-cols-3 grid-rows-3 gap-2 rounded-md p-2">
					{#each [2, 3, 4, 1, 9, 5, 8, 7, 6] as pos (pos)}
						{@const bgColor =
							top.get(pos) === Cone.Red
								? 'bg-(--red)'
								: top.get(pos) === Cone.Blue
									? 'bg-(--blue)'
									: top.get(pos) === Cone.Bonus
										? 'bg-(--white)'
										: 'bg-(--black2)'}
						<div
							class="flex size-full items-center justify-center gap-1.5 rounded-lg text-3xl {bgColor} text-(--white) transition disabled:size-full"
						>
							<p style="color: var(--{bgColor == 'bg-(--red)' ? 'black' : 'red'});">
								{match.fieldData[pos - 1].cones.filter((c) => c === Cone.Red).length}
							</p>
							<p style="color: var(--{bgColor == 'bg-(--white)' ? 'black' : 'white'});">
								{match.fieldData[pos - 1].cones.filter((c) => c === Cone.Bonus).length}
							</p>
							<p style="color: var(--{bgColor == 'bg-(--blue)' ? 'black' : 'blue'});">
								{match.fieldData[pos - 1].cones.filter((c) => c === Cone.Blue).length}
							</p>
						</div>
					{/each}
				</div>
			{/if}
			{@const robots = color === 'red' ? match.redRobots : match.blueRobots}
			{@const miniBots = color === 'red' ? match.redMiniBots : match.blueMiniBots}
			{@const score = color === 'red' ? match.redScore : match.blueScore}
			<div
				class="flex size-full flex-col justify-center gap-5 rounded-lg border-5 border-(--team-color) p-4"
				style="--team-color: var(--{color})"
			>
				<Card title="Robots">
					<div class="flex items-center justify-around text-2xl text-(--green4)">
						<p>{robots.bot1.number || 'None'}</p>
						<p>{robots.bot2.number || 'None'}</p>
						<p>{robots.bot3.number || 'None'}</p>
					</div>
					<div class="flex items-center justify-around text-2xl text-(--green1)">
						<p>{miniBots.bot1.number || 'None'}</p>
						<p>{miniBots.bot2.number || 'None'}</p>
						<p>{miniBots.bot3.number || 'None'}</p>
					</div>
				</Card>
				<Card title="Scores">
					<div class="flex size-full flex-col justify-center gap-2 text-2xl">
						<p>Total: {score.total}</p>
						<p class="nunito">Auto: {score.auto}</p>
						<p class="nunito">Cones: {score.cones}</p>
						<p class="nunito">Runs: {score.runs}</p>
						<p class="nunito">Tic Tac Toe: {score.tickTackToes}</p>
						<p class="nunito">Bonus Bunny: {score.bonusBunnyPoints}</p>
						<p class="nunito">Penalty: {score.penalty}</p>
					</div>
				</Card>
			</div>
		{/each}
	</div>
</div>

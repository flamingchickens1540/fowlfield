<script lang="ts">
	import { MatchPhase } from '#lib/types.ts';
	import { refreshAll } from '$app/navigation';

	const { data } = $props();
	const match = $derived(data.match);
	$effect(() => {
		const id = setInterval(() => refreshAll(), 1000);
		return () => clearInterval(id);
	});
</script>

<div class="flex flex-col items-center justify-center gap-5">
	<h1 class="text-5xl">Pick a robot</h1>
	<h1 class="text-2xl">{match.key}</h1>
	{#if match.phase === MatchPhase.PostMatch}
		<h1 class="text-3xl text-(--red)">
			Warning: match already ended - maybe wait for the next one?
		</h1>
	{/if}

	<div class="flex justify-center gap-2 text-3xl">
		{#each [{ color: 'red', robots: match.redRobots }, { color: 'blue', robots: match.blueRobots }] as team (team.color)}
			{#each Object.values(team.robots) as robot (robot.number)}
				{#if robot.number}
					<form action="?/choseRobot" method="post">
						<input type="hidden" name="robot" value={robot.number} />
						<button
							class="{team.color === 'red'
								? 'bg-(--red)'
								: 'bg-(--blue)'} rounded-lg p-3 text-(--black)"
						>
							{robot.number}
						</button>
					</form>
				{/if}
			{/each}
		{/each}
	</div>
	<form action="?/choseRobot" method="post">
		<input type="hidden" name="robot" value="mini" />
		<button class="rounded-lg bg-(--green1) p-3 text-3xl text-(--black)">Mini Bots</button>
	</form>
</div>

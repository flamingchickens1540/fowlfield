<script lang="ts">
	import { enhance } from '$app/forms';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import Input from '../../components/input.svelte';

	const { data } = $props();
	// svelte-ignore state_referenced_locally
	let robots = $state(structuredClone(data.robots));
</script>

<div class="flex h-screen w-screen flex-col flex-wrap items-center justify-center gap-2">
	{#each robots as robot (robot.number)}
		<Input
			label="{robot.number}'s Alliance"
			bind:value={robot.allianceNumber}
			error={robot.allianceNumber > 0 && robot.allianceNumber <= 4 ? null : 'Should be between 1-4'}
			options={[1, 2, 3, 4]}
			format={(v: string) => {
				return Number(v);
			}}
		></Input>
	{/each}
	<form method="POST" action="?/updateRobots" use:enhance>
		<input type="hidden" name="robots" value={JSON.stringify(robots)} />
		<button class="button-primary">Save</button>
	</form>
	<button class="button-destructive" onclick={() => goto(resolve('scoring'))}>Back</button>
</div>

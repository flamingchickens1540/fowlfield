<script lang="ts">
	import { enhance } from '$app/forms';
	import { Card as CardEnum, RobotType, type Robot } from '#lib/types.ts';
	import Badge from '../components/badge.svelte';
	import Card from '../components/card.svelte';
	import Input from '../components/input.svelte';

	let { data, form } = $props();

	// eslint-disable-next-line svelte/prefer-writable-derived
	let robots: Robot[] = $state(data.robots);
	$effect(() => {
		robots = data.robots;
	});

	let newRobot: Robot = $state({
		number: '',
		name: '',
		type: RobotType.Bot,
		card: CardEnum.None,
		RP: 0,
		allianceNumber: 0
	});

	let errors = $derived({
		number: newRobot.number?.length > 0 ? null : 'Required',
		name: newRobot.name?.length > 0 ? null : 'Required'
	});
	let isValid = $derived(Object.values(errors).every((e) => e === null));
</script>

<Card title="New Robot">
	<p class="text-(--red)">{form?.error}</p>
	<form method="POST" action="?/new" class="flex size-full flex-col gap-2 text-3xl">
		<Input label="Number" bind:value={newRobot.number} error={errors.number}></Input>
		<Input label="Name" bind:value={newRobot.name} error={errors.name}></Input>
		<span
			>Robot Type:
			<select
				name="type"
				bind:value={newRobot.type}
				class="border-default-medium text-heading rounded-base focus:ring-brand focus:border-brand placeholder:text-body block w-fit rounded-md border px-3 py-2.5 shadow-xs"
			>
				<option selected value={RobotType.Bot}>Robot</option>
				<option value={RobotType.MiniBot}>Minibot</option>
			</select></span
		>
		<button type="submit" disabled={!isValid} class="button-primary w-50 text-3xl">Submit</button>
	</form>
</Card>

<Card title="Robots">
	{#each robots as robot (robot.number)}
		<div class="flex items-center justify-start gap-2 rounded-md border-2 border-(--white) p-4">
			<p>{robot.number} - {robot.name}</p>
			{#if robot.type == RobotType.Bot}
				<form method="post" action="?/toggleType" use:enhance>
					<input type="hidden" name="number" value={robot.number} />
					<input type="hidden" name="update" value="type" />
					<button><Badge color="green4">Robot</Badge></button>
				</form>
			{:else if robot.type == RobotType.MiniBot}
				<form method="post" action="?/toggleType" use:enhance>
					<input type="hidden" name="number" value={robot.number} />
					<input type="hidden" name="update" value="type" />
					<button><Badge color="green1">MiniBot</Badge></button>
				</form>
			{/if}
			{#if robot.card == CardEnum.Yellow}
				<form method="post" action="?/toggleType" use:enhance>
					<input type="hidden" name="number" value={robot.number} />
					<input type="hidden" name="update" value="card" />
					<button><Badge color="yellow">Yellow Card</Badge></button>
				</form>
			{:else if robot.card == CardEnum.Red}
				<form method="post" action="?/toggleType" use:enhance>
					<input type="hidden" name="number" value={robot.number} />
					<input type="hidden" name="update" value="card" />
					<button><Badge color="red">Red Card</Badge></button>
				</form>
			{:else}
				<form method="post" action="?/toggleType" use:enhance>
					<input type="hidden" name="number" value={robot.number} />
					<input type="hidden" name="update" value="card" />
					<button><Badge color="grey">No Card</Badge></button>
				</form>
			{/if}
			<form
				action="?/remove"
				method="post"
				use:enhance={({ cancel }) => {
					if (!confirm(`Are you sure you want to delete ${robot.number}?`)) {
						cancel();
					}
				}}
			>
				<input type="hidden" name="Number" value={robot.number} />
				<button class="button-destructive">Remove</button>
			</form>
		</div>
	{/each}
</Card>

<script lang="ts">
	import Badge from '../../components/badge.svelte';

	import { Cone, type MatchData, type Robot } from '#lib/types.ts';
	import { enhance } from '$app/forms';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { fade } from 'svelte/transition';
	import { Card as CardEnum } from '#lib/types.ts';
	import Card from '../../components/card.svelte';
	import Input from '../../components/input.svelte';
	import Selelct from '../../components/selelct.svelte';

	const { data } = $props();
	// svelte-ignore state_referenced_locally
	const match: MatchData = $state(data.match);

	let currentPos = $state(0);
	let stack = $derived(match.fieldData[currentPos]);
	let editedList: Cone[] = $state([]);
	let editing = $state(false);

	let showCardModal = $state(false);
	const allRobots: Robot[] = $derived(
		[
			...Object.values(match.redRobots),
			...Object.values(match.blueRobots),
			...Object.values(match.redMiniBots),
			...Object.values(match.blueMiniBots)
		].filter((r) => r.number !== '')
	);
	let selectedCardRobot: Robot = $derived(allRobots[0]);
</script>

<div class="h-screen">
	{#if currentPos < 9}
		<h1 class="w-full p-2 text-center text-3xl">Verify Scores: Position {stack.position}</h1>
		{#if !editing}
			<div class="flex size-full items-stretch justify-around gap-2 p-2">
				<div class="flex h-full flex-col items-center justify-center gap-2">
					{#each stack.cones.toReversed() as cone, i (i)}
						<div
							class="flex h-20 w-30 items-center justify-center rounded-md text-(--black)"
							style="background-color: var(--{cone === Cone.Red
								? 'red'
								: cone === Cone.Blue
									? 'blue'
									: 'white'});"
						>
							{stack.cones.length - i}
						</div>
					{/each}
					{#if stack.cones.length < 1}
						<div
							class="flex h-20 w-30 items-center justify-center rounded-md bg-(--grey) text-(--black)"
						>
							No Cones
						</div>
					{/if}
				</div>
				<div class="flex flex-col items-center justify-center gap-2 text-(--black)">
					<button class="h-50 w-50 rounded-lg bg-(--green4)" onclick={() => currentPos++}
						>Confirm</button
					>
					<button class="h-50 w-50 rounded-lg bg-(--green1)" onclick={() => (editing = true)}
						>Edit</button
					>
				</div>
			</div>
		{:else}
			<div class="flex size-full items-stretch justify-around gap-2 p-2">
				<div class="flex h-full flex-col items-center justify-center gap-2">
					{#each editedList.toReversed() as cone, i (i)}
						<div
							class="flex h-20 w-30 items-center justify-center rounded-md text-(--black)"
							style="background-color: var(--{cone === Cone.Red
								? 'red'
								: cone === Cone.Blue
									? 'blue'
									: 'white'});"
						>
							{editedList.length - i}
						</div>
					{/each}
				</div>
				<div class="flex flex-col items-center justify-center gap-2 text-(--black)">
					<button class="h-40 w-40 rounded-lg bg-(--red)" onclick={() => editedList.push(Cone.Red)}
						>Red Cone</button
					>
					<button
						class="h-40 w-40 rounded-lg bg-(--blue)"
						onclick={() => editedList.push(Cone.Blue)}>Blue Cone</button
					>
					<button
						class="h-40 w-40 rounded-lg bg-(--white)"
						onclick={() => editedList.push(Cone.Bonus)}>Bonus Bunny</button
					>
					<form
						action="?/updateStack"
						method="post"
						use:enhance={() => {
							return async ({ result, update }) => {
								if (result.type === 'success') {
									editedList = [];
									editing = false;
								}
								await update();
							};
						}}
					>
						<input type="hidden" name="cones" value={JSON.stringify(editedList)} />
						<input type="hidden" name="pos" value={currentPos} />
						<button class="h-40 w-40 rounded-lg bg-(--green4)">Save</button>
					</form>
					<button
						class="h-40 w-40 rounded-lg bg-(--grey)"
						onclick={() => {
							editing = false;
							editedList = [];
						}}>Cancel</button
					>
				</div>
			</div>
		{/if}
	{:else}
		<h1 class="w-full p-2 text-center text-3xl">Verify Scores: Final Scores</h1>
		<form
			action="?/finalUpdates"
			method="POST"
			class="flex flex-col items-center justify-center gap-3 p-4 text-xl"
			use:enhance={() => {
				return async ({ result, update }) => {
					if (result.type === 'success') {
						goto(resolve('/ref/setup'));
					}
					await update();
				};
			}}
		>
			<span class="flex gap-2">
				<Input label="Red Auto Points" id="redAuto" bind:value={match.redScore.auto}></Input>
				<Input label="Blue Auto Points" id="blueAuto" bind:value={match.blueScore.auto}></Input>
			</span>
			<span class="flex gap-2">
				<Input label="Red Penatly Points" id="redPenalty" bind:value={match.redScore.penalty}
				></Input>
				<Input label="Blue Penalty Points" id="bluePenalty" bind:value={match.blueScore.penalty}
				></Input>
			</span>
			<button class="button-secondary" type="button" onclick={() => (showCardModal = true)}
				>Edit Cards</button
			>

			{#each ['Red', 'Blue'] as color (color)}
				{@const score = color === 'Red' ? match.redScore : match.blueScore}

				<Card title={`${color} Scores`} color={color.toLowerCase()}>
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
			{/each}
			<button class="button-primary text-3xl">Submit Final Scores</button>
		</form>
	{/if}
</div>

{#if showCardModal && selectedCardRobot}
	<div
		transition:fade={{ duration: 250 }}
		class="fixed inset-0 z-50 flex items-center justify-center bg-(--black)/50 text-3xl"
	>
		<div
			class="flex h-fit w-100 flex-col items-center justify-center gap-3 rounded-lg border border-(--white)/10 bg-(--black2) p-4 pr-20 pl-20 text-center shadow-lg"
		>
			<h1>Edit Cards</h1>
			<Selelct
				label="Robot"
				options={allRobots}
				getLabel={(r: Robot) => r.number}
				bind:value={selectedCardRobot}
			></Selelct>
			<form
				method="post"
				action="?/toggleType"
				use:enhance={() => {
					return async ({ result }) => {
						// match is a snapshot of load data, so cycle the card locally on success
						if (result.type === 'success')
							selectedCardRobot.card = (selectedCardRobot.card + 1) % 3;
					};
				}}
			>
				<input type="hidden" name="number" value={selectedCardRobot.number} />
				<input type="hidden" name="update" value="card" />
				<button>
					{#if selectedCardRobot.card == CardEnum.Yellow}
						<Badge color="yellow">Yellow Card</Badge>
					{:else if selectedCardRobot.card == CardEnum.Red}
						<Badge color="red">Red Card</Badge>
					{:else}
						<Badge color="grey">No Card</Badge>
					{/if}
				</button>
			</form>
			<button class="button-primary" onclick={() => (showCardModal = false)}>Close</button>
		</div>
	</div>
{/if}

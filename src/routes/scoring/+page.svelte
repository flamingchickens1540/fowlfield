<script lang="ts">
	import { MatchPhase, type MatchData, type Robot } from '#lib/types.ts';
	import { enhance } from '$app/forms';
	import { goto, refreshAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import Input from '../components/input.svelte';
	import Card from './../components/card.svelte';

	const { data, form } = $props();

	let original: MatchData = $derived(data.currentMatch);
	// eslint-disable-next-line svelte/prefer-writable-derived
	let match: MatchData = $state($state.snapshot(data.currentMatch));

	$effect.pre(() => {
		match = $state.snapshot(original); // reset the editable copy when new data loads
	});
	let isDirty = $derived(JSON.stringify(match) !== JSON.stringify(original));
	let botNumbers: string[] = $derived(data.botNumbers);
	let miniBotNumbers: string[] = $derived(data.miniBotNumbers);
	let onDeckRobots = $derived(data.onDeckMatch);
	let robots: Robot[] = $derived(data.robots);

	const check = (numbers: string[], bot: Robot, label: string, slot: number) => {
		if (bot.number == '' && (label == 'MiniBot' || slot > 2)) return null;
		else if (numbers.includes(bot.number)) return null;
		else return `${label} Not Valid`;
	};

	let errors = $derived.by(() => {
		const result: Record<string, string | null> = {};
		const colors = ['blue', 'red'] as const;
		const slots = [1, 2, 3] as const;
		for (const color of colors) {
			for (const i of slots) {
				const robotKey = `${color}Robots` as const;
				const miniKey = `${color}MiniBots` as const;
				const slot = `bot${i}` as const;

				result[`${color}${i}`] = check(botNumbers, match[robotKey][slot], 'Bot', i);
				result[`${color}Mini${i}`] = check(miniBotNumbers, match[miniKey][slot], 'MiniBot', i);
			}
		}
		return result;
	});

	let isValid = $derived(Object.values(errors).every((e) => e === null));

	const groups = ['redRobots', 'blueRobots', 'redMiniBots', 'blueMiniBots'] as const;
	const slots = ['bot1', 'bot2', 'bot3'] as const;
	function processRobotData(number: string) {
		const full = robots?.find((r) => r.number == number);
		if (!full) return;

		for (const g of groups) {
			for (const s of slots) {
				if (match[g][s].number === number) {
					match[g][s] = { ...full };
					return;
				}
			}
		}
	}
</script>

<div class="flex h-[80%] w-screen justify-between gap-5">
	<div class="flex size-full flex-col justify-center gap-5 rounded-lg border-5 border-(--red) p-4">
		<Card title="Robots">
			{#each slots as slot, i (i)}
				<Input
					label="Robot {i + 1} Number"
					bind:value={match.redRobots[slot].number}
					error={errors[`red${i + 1}`]}
					options={botNumbers}
					process={processRobotData}
					helper={match.redRobots[slot].number == original.redRobots[slot].number
						? null
						: 'Not saved!'}
				/>
			{/each}
		</Card>
		<Card title="MiniBots">
			{#each slots as slot, i (i)}
				<Input
					label="MiniBot {i + 1} Number"
					bind:value={match.redMiniBots[slot].number}
					error={errors[`redMini${i + 1}`]}
					options={miniBotNumbers}
					process={processRobotData}
					helper={match.redMiniBots[slot].number == original.redMiniBots[slot].number
						? null
						: 'Not saved!'}
				/>
			{/each}
		</Card>
	</div>
	<div class="flex size-full flex-col justify-center gap-5 rounded-lg border-5 border-(--blue) p-4">
		<Card title="Robots">
			{#each slots as slot, i (i)}
				<Input
					label="Robot {i + 1} Number"
					bind:value={match.blueRobots[slot].number}
					error={errors[`blue${i + 1}`]}
					options={botNumbers}
					process={processRobotData}
					helper={match.blueRobots[slot].number == original.blueRobots[slot].number
						? null
						: 'Not saved!'}
				/>
			{/each}
		</Card>
		<Card title="MiniBots">
			{#each slots as slot, i (i)}
				<Input
					label="MiniBot {i + 1} Number"
					bind:value={match.blueMiniBots[slot].number}
					error={errors[`blueMini${i + 1}`]}
					options={miniBotNumbers}
					process={processRobotData}
					helper={match.blueMiniBots[slot].number == original.blueMiniBots[slot].number
						? null
						: 'Not saved!'}
				/>
			{/each}
		</Card>
	</div>
</div>
<Card title="General">
	<button
		class="button-primary mb-2 w-75"
		onclick={async () => {
			await refreshAll();
			for (const g of groups) {
				match[g] = onDeckRobots[g];
			}
		}}>Import Robots From On-Deck</button
	>
	<Input label="Match Key" bind:value={match.key}></Input>
	<span
		>Starting Phase
		<select
			bind:value={match.phase}
			class="border-default-medium text-heading rounded-base focus:ring-brand focus:border-brand placeholder:text-body block w-fit rounded-md border px-3 py-2.5 shadow-xs"
		>
			<option selected value={MatchPhase.PreMatch}>Auto</option>
			<option value={MatchPhase.PreTele}>Teleop</option>
		</select></span
	>
	<form
		action="?/addMatch"
		method="post"
		use:enhance={() =>
			async ({ result, update }) => {
				await update({ reset: false });
				if (result.type === 'success') await goto(resolve('/scoring/match'));
			}}
	>
		<input type="hidden" name="match" value={JSON.stringify(match)} />
		<button disabled={!isValid || !isDirty} class="button-primary">Add New Match</button>
		{#if form?.message}<p class="text-(--red)" role="alert">{form.message}</p>{/if}
	</form>
	<form
		action="?/updateMatch"
		method="post"
		use:enhance
		onsubmit={() => goto(resolve('/scoring/match'))}
	>
		<input type="hidden" name="match" value={JSON.stringify(match)} />
		<button disabled={!isValid || !isDirty} class="button-primary"> Update Existing Match </button>
	</form>
	<button class="button-destructive w-fit p-3" onclick={() => goto(resolve('/scoring/match'))}
		>Continue Without Saving</button
	>
	<button class="button-destructive w-fit p-3" onclick={() => goto(resolve('scoring/alliances'))}
		>Alliance Selection</button
	>
</Card>

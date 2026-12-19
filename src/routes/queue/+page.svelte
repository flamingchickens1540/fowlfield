<script lang="ts">
	import type { Robot } from '#lib/types.ts';
	import { refreshAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import Card from '../components/card.svelte';
	import Input from '../components/input.svelte';

	const { data } = $props();
	let original = $derived(data.onDeckMatch);
	// eslint-disable-next-line svelte/prefer-writable-derived
	let match = $state($state.snapshot(data.onDeckMatch));

	$effect.pre(() => {
		match = $state.snapshot(original); // reset the editable copy when new data loads
	});
	$effect(() => {
		const id = setInterval(() => refreshAll(), 1000);
		return () => clearInterval(id);
	});
	let botNumbers: string[] = $derived(data.botNumbers);
	let miniBotNumbers: string[] = $derived(data.miniBotNumbers);
	let robots: Robot[] = $derived(data.robots);

	const groups = ['redRobots', 'blueRobots', 'redMiniBots', 'blueMiniBots'] as const;
	const slots = ['bot1', 'bot2', 'bot3'] as const;

	async function processRobotData(number: string) {
		const full = robots?.find((r) => r.number == number);
		if (!full) return;

		for (const g of groups) {
			for (const s of slots) {
				if (match[g][s].number === number) {
					match[g][s] = { ...full };
					const res = await fetch(resolve('/api/updateMatchRobots'), {
						method: 'POST',
						body: JSON.stringify({ match })
					});
					if (!res.ok) return;
					const data = await res.json();
					if (data.success) refreshAll();
					return;
				}
			}
		}
	}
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
</script>

<div class="flex h-screen w-screen justify-between gap-5">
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
				></Input>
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

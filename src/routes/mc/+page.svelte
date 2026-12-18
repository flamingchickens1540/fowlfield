<script lang="ts">
	import { refreshAll } from '$app/navigation';
	import Card from '../components/card.svelte';

	const { data } = $props();

	$effect(() => {
		const id = setInterval(() => refreshAll(), 1000);
		return () => clearInterval(id);
	});
	const match = $derived(data.onDeckMatch);
	const slots = ['bot1', 'bot2', 'bot3'] as const;
	const sides = [
		{ color: 'red', robots: 'redRobots', minis: 'redMiniBots' },
		{ color: 'blue', robots: 'blueRobots', minis: 'blueMiniBots' }
	] as const;
</script>

{#snippet field(label: string, value: string | number | null | undefined)}
	<div class="relative w-full">
		<div class="text-heading nunito block min-h-13 w-full px-2.5 pt-4 pb-2.5">{value ?? ''}</div>
		<div
			aria-hidden="true"
			class="border-default-medium pointer-events-none absolute inset-0 -top-2 rounded-md border"
		></div>
		<span
			class="text-body nunito pointer-events-none absolute top-0 left-3 origin-left -translate-y-1/2 scale-75 bg-(--bg,black) px-1"
			>{label}</span
		>
	</div>
{/snippet}

<div class="flex h-screen w-screen justify-between gap-5">
	{#each sides as side (side.color)}
		<div
			class="flex size-full flex-col justify-center gap-5 rounded-lg border-5 p-4"
			style="border-color: var(--{side.color})"
		>
			<Card title="Robots">
				{#each slots as slot, i (slot)}
					{@render field(`Robot ${i + 1} Number`, match[side.robots][slot].number)}
				{/each}
			</Card>
			<Card title="MiniBots">
				{#each slots as slot, i (slot)}
					{@render field(`MiniBot ${i + 1} Number`, match[side.minis][slot].number)}
				{/each}
			</Card>
		</div>
	{/each}
</div>

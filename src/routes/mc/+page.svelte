<script lang="ts">
	import { refreshAll } from '$app/navigation';

	const { data } = $props();

	$effect(() => {
		const id = setInterval(() => refreshAll(), 1000);
		return () => clearInterval(id);
	});
	const match = $derived(data.currentMatch);
	const slots = ['bot1', 'bot2', 'bot3'] as const;
	const sides = [
		{ color: 'red', robots: 'redRobots', minis: 'redMiniBots' },
		{ color: 'blue', robots: 'blueRobots', minis: 'blueMiniBots' }
	] as const;
</script>

{#snippet group(
	title: string,
	label: string,
	bots: Record<(typeof slots)[number], { number: string | number | null | undefined }>
)}
	<section class="flex flex-col gap-2">
		<h3 class="nunito text-sm font-semibold tracking-widest text-(--grey) uppercase">{title}</h3>
		<ul class="flex flex-col gap-2">
			{#each slots as slot, i (slot)}
				<li class="flex min-h-14 items-center justify-between rounded-xl bg-(--black2) px-4 py-2">
					<span class="nunito text-base text-(--grey)">{label} {i + 1}</span>
					<span class="text-3xl tabular-nums">{bots[slot].number || '—'}</span>
				</li>
			{/each}
		</ul>
	</section>
{/snippet}

<div class="mx-auto flex min-h-dvh w-full max-w-4xl flex-col gap-4 p-3 sm:p-6 md:flex-row">
	{#each sides as side (side.color)}
		<div
			class="flex flex-1 flex-col gap-5 rounded-2xl border-2 p-4"
			style="border-color: var(--{side.color})"
		>
			<h2 class="text-2xl tracking-wide uppercase" style="color: var(--{side.color})">
				{side.color} Alliance
			</h2>
			{@render group('Robots', 'Robot', match[side.robots])}
			{@render group('MiniBots', 'MiniBot', match[side.minis])}
		</div>
	{/each}
</div>

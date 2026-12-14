<script lang="ts">
	import { refreshAll } from '$app/navigation';
	import type { PageProps } from './$types';
	const { data }: PageProps = $props();

	$effect(() => {
		const id = setInterval(() => refreshAll(), 1000);
		return () => clearInterval(id);
	});
	const avaliable = $derived(data.avaliable);
	const allainces = $derived(data.alliances);
</script>

<!-- bg colors -->
<div class="fixed flex h-screen w-screen">
	<div class="size-full bg-(--red)/50"></div>
	<div class="size-full bg-(--blue)/50"></div>
</div>

<div class="fixed flex h-screen w-screen">
	<div class="flex size-full flex-col justify-center gap-2 p-4">
		<h1 class="w-full text-center text-4xl">Avaliable Teams</h1>
		<div class="flex size-full flex-wrap gap-2 p-8 text-3xl">
			{#each avaliable as robot (robot.number)}
				<div class="flex h-13 overflow-hidden rounded-md text-(--black) shadow-md">
					<p
						class="min-w-12 p-2 text-center font-bold"
						style:background-color="color-mix(in oklab, var(--blue2) {Math.max(
							0,
							100 - (robot.rank - 1) * (100 / Math.max(avaliable.length, 1))
						)}%, var(--grey))"
					>
						{robot.rank}
					</p>
					<p class="bg-(--white) p-2 font-semibold">{robot.number}</p>
				</div>
			{/each}
		</div>
	</div>
	<div class="flex size-full flex-col justify-center gap-2 p-4">
		<h1 class="w-full text-center text-4xl">Alliances</h1>
		<div class="flex size-full flex-col items-center justify-center gap-4">
			{#each [1, 2, 3, 4] as allianceNum (allianceNum)}
				<div class="flex h-25 w-[80%] rounded-md text-4xl text-(--black) shadow-md">
					<h1 class="flex w-25 items-center justify-center bg-(--yellow) p-2 font-bold">
						{allianceNum}
					</h1>
					<div class="flex size-full items-center justify-start gap-4 bg-(--white) p-2">
						{#each allainces[allianceNum] as robot (robot.number)}
							<p>{robot.number}</p>
						{/each}
					</div>
				</div>
			{/each}
		</div>
	</div>
</div>

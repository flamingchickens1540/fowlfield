<script lang="ts">
	import { refreshAll } from '$app/navigation';
	const { data } = $props();

	$effect(() => {
		const id = setInterval(() => refreshAll(), 2000);
		return () => clearInterval(id);
	});
	const robots = $derived(data.robots);

	const SPEED = 40; // px/s
	const PAUSE = 3; // s at top and bottom

	let el = $state<HTMLDivElement>();

	// TV auto-scroll: pause, scroll down, pause, jump to top.
	$effect(() => {
		const box = el;
		if (!box) return;
		let raf = 0, last = 0, pos = 0, wait = PAUSE;
		const tick = (t: number) => {
			const dt = Math.min((t - (last || t)) / 1000, 0.1);
			const max = box.scrollHeight - box.clientHeight;
			last = t;
			if (wait > 0) {
				if ((wait -= dt) <= 0 && pos >= max) {
					pos = 0;
					wait = PAUSE;
				}
			} else if ((pos = Math.min(pos + SPEED * dt, max)) >= max) wait = PAUSE;
			box.scrollTop = pos;
			raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	});
</script>

<!-- bg colors -->
<div class="fixed flex h-screen w-screen">
	<div class="size-full bg-(--red)/50"></div>
	<div class="size-full bg-(--blue)/50"></div>
</div>

<div class="fixed flex h-screen w-screen items-center justify-center">
	<div
		bind:this={el}
		class="flex h-[80%] w-[60%] flex-col items-center justify-start gap-2 overflow-y-auto [scrollbar-width:none] rounded-lg bg-(--black2) text-2xl"
	>
		<div class="grid h-15 w-full shrink-0 grid-cols-[1fr_1fr_3fr_1fr] items-center gap-3 text-center font-bold">
			<p>Ranking</p>
			<p>Number</p>
			<p>Name</p>
			<p>RP</p>
		</div>
		{#each robots as robot, i (robot.number)}
			<div
				class="grid {i % 2 == 0
					? ''
					: 'bg-[#3c3c3c]'} h-15 w-full shrink-0 grid-cols-[1fr_1fr_3fr_1fr] items-center gap-3 text-center font-bold"
			>
				<p>{i + 1}.</p>
				<p>{robot.number}</p>
				<p class="nunito">{robot.name}</p>
				<p class="nunito">{robot.RP}</p>
			</div>
		{/each}
	</div>
</div>

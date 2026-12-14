<script>
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
</script>

<div class="flex h-screen w-screen flex-col items-center justify-center gap-2">
	<button
		class="rounded-md bg-(--black2) p-4 text-3xl font-bold"
		onclick={() => goto(resolve('/ref'))}>Ref Page</button
	>
	<button
		class="rounded-md bg-(--black2) p-4 text-3xl font-bold"
		onclick={() => goto(resolve('/scoring'))}>Scoring Page</button
	>
	<button
		class="rounded-md bg-(--black2) p-4 text-3xl font-bold"
		onclick={() => goto(resolve('/mc'))}>MC Page</button
	>
	<button
		class="rounded-md bg-(--black2) p-4 text-3xl font-bold"
		onclick={() => goto(resolve('/queue'))}>Queuer Page</button
	>
</div>

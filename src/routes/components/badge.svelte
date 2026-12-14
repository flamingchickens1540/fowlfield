<script>
	let { color, children } = $props();
</script>

<span
	style="--badge-color: var(--{color})"
	class="size-fit rounded border border-(--badge-color) bg-(--badge-color)/15 px-1.5 py-0.5 text-(--badge-color)"
>
	{@render children?.()}
</span>

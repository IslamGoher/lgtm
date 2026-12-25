<script lang="ts">
  // Placeholder for screens that are built in later steps.
  type Props = { title: string; step: string };
  let { title, step }: Props = $props();
</script>

<div class="p-8">
  <h1 class="text-2xl font-semibold tracking-tight">{title}</h1>
  <p class="mt-2 text-sm text-zinc-500 dark:text-zinc-400">Coming in step {step}.</p>
</div>

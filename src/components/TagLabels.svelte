<script lang="ts">
  // Small colored labels for a list of tag ids. Removed tags still show: old entries keep them.
  import { findTag, tagColorClasses } from "../lib/tags.svelte";

  type Props = { tagIds: string[] };
  let { tagIds }: Props = $props();

  const tags = $derived(tagIds.map(findTag).filter((tag) => tag !== undefined));
</script>

{#each tags as tag (tag.id)}
  <span
    dir="auto"
    class={["shrink-0 rounded px-1.5 py-0.5 text-xs", tagColorClasses[tag.color].chip]}
  >
    {tag.name}
  </span>
{/each}

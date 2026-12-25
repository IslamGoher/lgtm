<script lang="ts">
  type Props = {
    error: string | null;
    onChoose: () => void;
  };
  let { error, onChoose }: Props = $props();
</script>

<main class="flex h-screen items-center justify-center bg-zinc-50 p-8 text-zinc-900">
  <div class="w-full max-w-md text-center">
    <h1 class="text-3xl font-semibold tracking-tight">lgtm</h1>
    <p class="mt-3 text-zinc-600">
      Choose a folder for your vault. All your pages and notes are saved there as plain files.
    </p>
    <p class="mt-1 text-sm text-zinc-500">
      Pick an existing vault, or an empty folder to start a new one.
    </p>

    {#if error}
      <p
        dir="auto"
        class="mt-6 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
      >
        {error}
      </p>
    {/if}

    <button
      class="mt-6 rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
      onclick={onChoose}
    >
      Choose vault folder
    </button>
  </div>
</main>

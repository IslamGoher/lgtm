<script lang="ts">
  import { app, chooseVault } from "../lib/state.svelte";
</script>

<main class="flex h-screen items-center justify-center bg-zinc-50 p-8 dark:bg-zinc-900">
  <div class="w-full max-w-md text-center">
    <h1 class="text-3xl font-semibold tracking-tight">lgtm</h1>
    <p class="mt-3 text-zinc-600 dark:text-zinc-300">
      Choose a folder for your vault. All your pages and notes are saved there as plain files.
    </p>
    <p class="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
      Pick an existing vault, or an empty folder to start a new one.
    </p>

    {#if app.error}
      <p
        dir="auto"
        class="mt-6 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
      >
        {app.error}
      </p>
    {/if}

    <button
      class="mt-6 rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
      onclick={chooseVault}
    >
      Choose vault folder
    </button>
  </div>
</main>

<script lang="ts">
  // A small rich-text editor (TipTap) that reads and writes Markdown.
  // With `images`, the toolbar also has an image button (an https:// link, no image files).
  import { onDestroy, onMount, type Component } from "svelte";
  import { Editor } from "@tiptap/core";
  import Image from "@tiptap/extension-image";
  import { TaskItem, TaskList } from "@tiptap/extension-list";
  import { Placeholder } from "@tiptap/extensions";
  import { Markdown } from "@tiptap/markdown";
  import StarterKit from "@tiptap/starter-kit";
  import { openUrl } from "@tauri-apps/plugin-opener";
  import Bold from "@lucide/svelte/icons/bold";
  import Heading2 from "@lucide/svelte/icons/heading-2";
  import ImageIcon from "@lucide/svelte/icons/image";
  import Italic from "@lucide/svelte/icons/italic";
  import List from "@lucide/svelte/icons/list";
  import ListChecks from "@lucide/svelte/icons/list-checks";
  import ListOrdered from "@lucide/svelte/icons/list-ordered";
  import Minus from "@lucide/svelte/icons/minus";
  import { Popover } from "bits-ui";

  type Props = {
    value: string;
    onChange: (markdown: string) => void;
    images?: boolean;
    placeholder?: string;
  };
  let {
    value,
    onChange,
    images = false,
    placeholder = "Write notes… (## heading, - list, [ ] checklist)",
  }: Props = $props();

  const SAVE_DELAY_MS = 500;

  let element: HTMLDivElement;
  let editor = $state.raw<Editor | null>(null);
  let version = $state(0); // goes up on every editor change, so the toolbar re-checks active buttons
  let saveTimer: ReturnType<typeof setTimeout> | undefined;
  let imageOpen = $state(false);
  let imageUrl = $state("");
  const imageUrlOk = $derived(/^https:\/\/\S+$/.test(imageUrl.trim()));

  type Tool = {
    label: string;
    icon: Component;
    run: (editor: Editor) => void;
    isActive: (editor: Editor) => boolean;
  };

  const tools: Tool[] = [
    {
      label: "Bold (Ctrl+B)",
      icon: Bold,
      run: (e) => e.chain().focus().toggleBold().run(),
      isActive: (e) => e.isActive("bold"),
    },
    {
      label: "Italic (Ctrl+I)",
      icon: Italic,
      run: (e) => e.chain().focus().toggleItalic().run(),
      isActive: (e) => e.isActive("italic"),
    },
    {
      label: "Heading",
      icon: Heading2,
      run: (e) => e.chain().focus().toggleHeading({ level: 2 }).run(),
      isActive: (e) => e.isActive("heading", { level: 2 }),
    },
    {
      label: "Bullet list",
      icon: List,
      run: (e) => e.chain().focus().toggleBulletList().run(),
      isActive: (e) => e.isActive("bulletList"),
    },
    {
      label: "Numbered list",
      icon: ListOrdered,
      run: (e) => e.chain().focus().toggleOrderedList().run(),
      isActive: (e) => e.isActive("orderedList"),
    },
    {
      label: "Checklist",
      icon: ListChecks,
      run: (e) => e.chain().focus().toggleTaskList().run(),
      isActive: (e) => e.isActive("taskList"),
    },
    {
      label: "Divider",
      icon: Minus,
      run: (e) => e.chain().focus().setHorizontalRule().run(),
      isActive: () => false,
    },
  ];

  onMount(() => {
    editor = new Editor({
      element,
      extensions: [
        StarterKit.configure({ underline: false, link: { openOnClick: false } }),
        TaskList,
        TaskItem,
        Image, // shows ![](https://…) images, in notes too
        Placeholder.configure({ placeholder }),
        Markdown,
      ],
      content: value,
      contentType: "markdown",
      textDirection: "auto", // each paragraph gets its own direction: Arabic → right-to-left
      editorProps: { attributes: { class: "notes min-h-24 outline-none" } },
      onTransaction: () => version++,
      onUpdate: scheduleSave,
    });
  });

  onDestroy(() => {
    if (saveTimer) saveNow(); // don't lose the last few keystrokes when leaving the screen
    editor?.destroy();
  });

  function scheduleSave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, SAVE_DELAY_MS);
  }

  function saveNow() {
    clearTimeout(saveTimer);
    saveTimer = undefined;
    if (editor) onChange(editor.getMarkdown());
  }

  function addImage(event: SubmitEvent) {
    event.preventDefault();
    if (!editor || !imageUrlOk) return;
    editor.chain().focus().setImage({ src: imageUrl.trim() }).run();
    imageUrl = "";
    imageOpen = false;
  }

  function isActive(tool: Tool): boolean {
    // Reading `version` makes the toolbar update after every editor change.
    return version >= 0 && editor !== null && tool.isActive(editor);
  }

  // Ctrl+click (Cmd+click on Mac) on a link opens it in the browser.
  function onClick(event: MouseEvent) {
    const link = (event.target as HTMLElement).closest("a");
    if (!link || !(event.ctrlKey || event.metaKey)) return;
    event.preventDefault();
    openUrl(link.href);
  }
</script>

<div class="rounded-md border border-zinc-200 print:border-0 dark:border-zinc-800">
  <div class="flex gap-0.5 border-b border-zinc-200 p-1 print:hidden dark:border-zinc-800">
    {#each tools as tool (tool.label)}
      <button
        class={[
          "rounded p-1.5",
          isActive(tool)
            ? "bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300"
            : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100",
        ]}
        title={tool.label}
        onclick={() => editor && tool.run(editor)}
      >
        <tool.icon size={15} />
      </button>
    {/each}

    {#if images}
      <Popover.Root bind:open={imageOpen}>
        <Popover.Trigger
          class="rounded p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          title="Image (by link)"
        >
          <ImageIcon size={15} />
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            align="start"
            sideOffset={4}
            class="z-50 w-80 rounded-md border border-zinc-200 bg-white p-3 text-sm shadow-sm dark:border-zinc-700 dark:bg-zinc-900"
          >
            <form class="flex gap-2" onsubmit={addImage}>
              <input
                class="min-w-0 flex-1 rounded border border-zinc-300 bg-transparent px-1.5 py-0.5 outline-none focus:border-blue-500 dark:border-zinc-700"
                placeholder="https://…"
                bind:value={imageUrl}
              />
              <button
                class="rounded-md bg-blue-600 px-3 py-1 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                disabled={!imageUrlOk}
              >
                Add
              </button>
            </form>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    {/if}
  </div>

  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <div class="px-3 py-2 print:px-0" bind:this={element} onclick={onClick}></div>
</div>

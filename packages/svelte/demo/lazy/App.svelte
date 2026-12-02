<script lang="ts">
  let activated = $state(false);
</script>

<button id="docs-help" type="button" onclick={() => (activated = true)}>Ask docs</button>

{#if activated}
  {#await import('./DeferredWidget.svelte')}
    <p role="status">Loading docs…</p>
  {:then { default: DeferredWidget }}
    <DeferredWidget />
  {:catch}
    <p role="alert">Docs could not load. <button onclick={() => location.reload()}>Reload page</button></p>
  {/await}
{/if}

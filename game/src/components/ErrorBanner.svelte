<script lang="ts">
  interface Props {
    message: string | null;
    suggestions?: string[];
    onPickSuggestion?: (value: string) => void;
    onRetry?: () => void;
  }

  let { message, suggestions = [], onPickSuggestion, onRetry }: Props = $props();
</script>

{#if message}
  <div class="banner" role="alert">
    <p>{message}</p>
    {#if suggestions.length > 0 && onPickSuggestion}
      <div class="suggestions">
        <span>Свободные ники:</span>
        {#each suggestions as suggestion (suggestion)}
          <button type="button" onclick={() => onPickSuggestion(suggestion)}>{suggestion}</button>
        {/each}
      </div>
    {/if}
    {#if onRetry}
      <button type="button" class="ghost" onclick={onRetry}>Повторить</button>
    {/if}
  </div>
{/if}

<style>
  .banner {
    background: #2a1c22;
    border: 1px solid #6d3b46;
    border-radius: 0.6rem;
    padding: 0.7rem 0.9rem;
    color: #ffd7de;
    font-size: 0.9rem;
  }
  .banner p {
    margin: 0;
  }
  .suggestions {
    display: flex;
    gap: 0.4rem;
    align-items: center;
    margin-top: 0.5rem;
    flex-wrap: wrap;
  }
  .suggestions button {
    background: #232838;
    color: #7fb2ff;
    border: 1px solid #3a4256;
    border-radius: 0.4rem;
    padding: 0.15rem 0.5rem;
    cursor: pointer;
  }
  .ghost {
    margin-top: 0.6rem;
    background: transparent;
    color: #e8eaf2;
    border: 1px solid #3a4256;
    border-radius: 0.4rem;
    padding: 0.2rem 0.6rem;
    cursor: pointer;
  }
</style>

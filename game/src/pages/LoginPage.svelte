<script lang="ts">
  import { game } from '../services/store.svelte';
  import { validateNickname } from '../services/auth';
  import ErrorBanner from '../components/ErrorBanner.svelte';

  let nickname = $state('');
  let localError = $state<string | null>(null);

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    localError = validateNickname(nickname);
    if (localError) return;
    await game.login(nickname);
  }
</script>

<main class="login">
  <section class="card">
    <h1>KnowledgeStudgeon</h1>

    <form onsubmit={submit}>
      <label for="nickname">Никнейм</label>
      <input
        id="nickname"
        type="text"
        bind:value={nickname}
        placeholder="player_01"
        maxlength="20"
        autocomplete="username"
        spellcheck="false"
      />
      <p class="hint">3–20 символов: латиница, цифры, underscore.</p>
      <button class="primary" type="submit" disabled={game.busy}>
        {game.busy ? 'Заходим…' : 'Создать аккаунт и играть'}
      </button>
    </form>

    {#if localError}
      <p class="field-error">{localError}</p>
    {/if}

    <ErrorBanner message={game.authError} suggestions={game.suggestions} onPickSuggestion={(value) => (nickname = value)} />
  </section>
</main>

<style>
  .login {
    display: grid;
    place-items: center;
    min-height: 100vh;
    padding: 2rem 1rem;
  }
  h1 {
    margin: 0 0 0.4rem;
  }
  form {
    display: grid;
    gap: 0.4rem;
    margin-top: 1.2rem;
  }
  label {
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #8b93ad;
  }
  .hint {
    margin: 0 0 0.6rem;
    color: #6b7288;
    font-size: 0.78rem;
  }
  .field-error {
    color: #ff9aa8;
    font-size: 0.85rem;
  }
</style>

<script lang="ts">
  interface Props {
    state: 'LOCKED' | 'AVAILABLE' | 'PASSED';
  }

  let { state }: Props = $props();

  const labels = { LOCKED: 'Закрыт', AVAILABLE: 'Доступен', PASSED: 'Пройден' } as const;
</script>

<span class="badge state-{state.toLowerCase()}">{labels[state]}</span>

<style>
  .badge {
    display: inline-block;
    padding: 0.1rem 0.5rem;
    border-radius: 999px;
    font-size: 0.75rem;
    border: 1px solid currentColor;
  }
  .state-locked {
    color: #6b7288;
  }
  .state-available {
    color: #7fb2ff;
  }
  .state-passed {
    color: #6fdc8c;
  }
</style>

import { integrationStacks, type Stack } from '~/utils/snippets';

export function useIntegrations() {
  const route = useRoute();
  const stack = useState<Stack>('integration-stack', () => 'Nuxt');

  // Prerendered pages have no query parameters until hydration.
  onMounted(() => {
    watch(
      () => route.query.framework,
      (framework) => {
        if (typeof framework !== 'string') return;
        const key = framework.toLowerCase();
        const selected = integrationStacks.find((entry) => entry.toLowerCase() === key);
        if (selected) stack.value = selected;
      },
      { immediate: true }
    );
  });

  return { stack, stacks: integrationStacks };
}

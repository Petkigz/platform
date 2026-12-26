import { useRouter } from 'expo-router';

import { AppButton, Surface } from '@/components/ui';

export function SignInPrompt({ next }: { next: string }) {
  const router = useRouter();
  return (
    <Surface>
      <AppButton
        title="Sign in to continue"
        onPress={() => router.push({ pathname: '/sign-in', params: { next } })}
      />
    </Surface>
  );
}

'use client';

import AuthForm from '@/components/auth/AuthForm';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Link as LinkIcon } from 'lucide-react';

export default function LoginPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/');
    }
  }, [user, isUserLoading, router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="mb-8 flex items-center gap-2">
        <LinkIcon className="h-8 w-8 text-primary" />
        <h1 className="text-4xl font-bold font-headline text-foreground">Linkzin</h1>
      </div>
      <AuthForm />
    </div>
  );
}

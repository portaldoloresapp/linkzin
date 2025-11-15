'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useUser } from '@/firebase';
import { ArrowLeft, Inbox } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function TrashPage() {
    const { user, isUserLoading } = useUser();
    const router = useRouter();

    useEffect(() => {
        if (!isUserLoading && !user) {
            router.push('/login');
        }
    }, [user, isUserLoading, router]);

    return (
        <div className="container mx-auto max-w-4xl p-4 sm:p-6 lg:p-8">
            <header className="mb-8 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Button asChild variant="ghost" size="icon">
                        <Link href="/">
                            <ArrowLeft />
                        </Link>
                    </Button>
                    <h1 className="text-2xl font-bold text-foreground">Trash</h1>
                </div>
            </header>
            <main>
                <Card>
                    <CardHeader>
                        <CardTitle>Deleted Items</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
                            <Inbox className="h-16 w-16 text-muted-foreground" />
                            <h3 className="text-xl font-semibold">The trash is empty</h3>
                            <p className="text-muted-foreground">Deleted folders and links will appear here.</p>
                        </div>
                    </CardContent>
                </Card>
            </main>
        </div>
    );
}

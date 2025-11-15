'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore, useUser } from '@/firebase';
import { createFolder } from '@/lib/database';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const formSchema = z.object({
  name: z.string().min(1, { message: 'Folder name is required.' }),
  color: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface AddFolderDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const colorOptions = [
  '#dc2626', // red-600
  '#ea580c', // orange-600
  '#facc15', // yellow-400
  '#4ade80', // green-400
  '#22d3ee', // cyan-400
  '#3b82f6', // blue-500
  '#a855f7', // purple-500
  '#f472b6', // pink-400
];

export default function AddFolderDialog({ isOpen, onOpenChange }: AddFolderDialogProps) {
  const { user } = useUser();
  const firestore = useFirestore();
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue,
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const selectedColor = watch('color');

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      reset();
    }
    onOpenChange(open);
  };

  const onSubmit = (data: FormData) => {
    if (!user || !firestore) {
      toast({ variant: 'destructive', description: 'You must be logged in.' });
      return;
    }
    setLoading(true);
    try {
      createFolder(firestore, user.uid, data.name, data.color);
      toast({ description: 'Folder created successfully!' });
      handleOpenChange(false);
    } catch (error) {
      toast({ variant: 'destructive', description: 'Failed to create folder.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>Add New Folder</DialogTitle>
            <DialogDescription>Create a new folder to organize your links.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Folder Name</Label>
              <Input id="name" {...register('name')} />
              {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Color (Optional)</Label>
              <div className="flex flex-wrap gap-2">
                {colorOptions.map((color) => (
                  <button
                    type="button"
                    key={color}
                    className={cn(
                      'h-8 w-8 rounded-full border-2 transition-all',
                      selectedColor === color
                        ? 'border-primary ring-2 ring-ring ring-offset-2'
                        : 'border-transparent hover:border-muted-foreground'
                    )}
                    style={{ backgroundColor: color }}
                    onClick={() => setValue('color', selectedColor === color ? '' : color)}
                  />
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="secondary" onClick={() => handleOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Folder
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

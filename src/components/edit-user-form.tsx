'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useFirestore, updateDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { useDictionary } from './dictionary-provider';

const formSchema = z.object({
  roleId: z.string({ required_error: 'Please select a role.' }),
});

type EditUserFormProps = {
  user: any;
  roles: any[];
  onSuccess: () => void;
};

export function EditUserForm({ user, roles, onSuccess }: EditUserFormProps) {
  const firestore = useFirestore();
  const { toast } = useToast();
  const dict = useDictionary();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      roleId: user.roleId || "",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    const userDocRef = doc(firestore, 'users', user.id);
    updateDocumentNonBlocking(userDocRef, { roleId: values.roleId });
    toast({
      title: dict.users.toasts.roleUpdated,
      description: dict.users.toasts.roleUpdatedDescription.replace('{username}', user.username),
    });
    onSuccess();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 py-4">
        <FormField
          control={form.control}
          name="roleId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{dict.users.form.role}</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder={dict.users.form.assignRole} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {roles.map((role) => (
                    <SelectItem key={role.id} value={role.id}>
                      {role.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">{dict.users.form.save}</Button>
      </form>
    </Form>
  );
}

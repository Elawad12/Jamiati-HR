"use client";

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useFirestore } from '@/firebase';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from './ui/textarea';
import { useDictionary } from './dictionary-provider';
import { useParams } from 'next/navigation';
import { Locale } from '@/i18n-config';
import { arSA, enUS } from 'date-fns/locale';

const formSchema = z.object({
  employeeId: z.string({ required_error: 'Please select an employee.' }),
  amount: z.coerce.number().positive({ message: 'Amount must be a positive number.' }),
  date: z.date({ required_error: 'An advance date is required.' }),
  reason: z.string().optional(),
});

type AddAdvanceFormProps = {
  employees: any[];
  onSuccess: () => void;
};

export function AddAdvanceForm({ employees, onSuccess }: AddAdvanceFormProps) {
  const firestore = useFirestore();
  const { toast } = useToast();
  const dict = useDictionary();
  const params = useParams();
  const lang = params.lang as Locale;
  const dateFnsLocale = lang === 'ar' ? arSA : enUS;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      amount: 0,
      reason: '',
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    const advancesCollection = collection(firestore, 'advances');
    const advanceData = { ...values, status: 'Pending' };
    addDocumentNonBlocking(advancesCollection, advanceData)
      .then(() => {
        const employee = employees.find(e => e.id === values.employeeId);
        toast({
          title: dict.advances.toasts.added,
          description: dict.advances.toasts.addedDescription.replace('{employeeName}', [employee.firstName, employee.middleName, employee.thirdName, employee.lastName].filter(Boolean).join(' ')),
        });
        onSuccess();
        form.reset();
      })
      .catch((err) => {
        console.error(err);
      });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 py-4">
        <FormField
          control={form.control}
          name="employeeId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{dict.advances.form.employee}</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder={dict.advances.form.selectEmployee} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {employees.map((emp) => (
                    <SelectItem key={emp.id} value={emp.id}>
                      {[emp.firstName, emp.middleName, emp.thirdName, emp.lastName].filter(Boolean).join(' ')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="amount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{dict.advances.form.amount}</FormLabel>
              <FormControl>
                <Input type="number" placeholder="e.g. 5000" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="date"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>{dict.advances.form.date}</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={'outline'}
                      className={cn(
                        'w-full pl-3 text-left font-normal',
                        !field.value && 'text-muted-foreground'
                      )}
                    >
                      {field.value ? format(field.value, 'PPP', { locale: dateFnsLocale }) : <span>{dict.employeeForm.pickDate}</span>}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    locale={dateFnsLocale}
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    disabled={(date) => date > new Date()}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="reason"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{dict.advances.form.reason}</FormLabel>
              <FormControl>
                <Textarea placeholder={dict.advances.form.reason} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">{dict.advances.addAdvance}</Button>
      </form>
    </Form>
  );
}

"use client";

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useFirestore } from '@/firebase';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from './ui/textarea';
import { useDictionary, useLang } from './dictionary-provider';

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
  const lang = useLang();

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
            render={({ field }) => {
                const dateValue = field.value ? new Date(field.value) : null;
                const [day, setDay] = React.useState(dateValue ? String(dateValue.getDate()) : '');
                const [month, setMonth] = React.useState(dateValue ? String(dateValue.getMonth() + 1) : '');
                const [year, setYear] = React.useState(dateValue ? String(dateValue.getFullYear()) : '');

                React.useEffect(() => {
                    if (day && month && year) {
                        const newDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
                        if (!isNaN(newDate.getTime()) && newDate.getTime() !== field.value?.getTime()) {
                            field.onChange(newDate);
                        }
                    } else if (field.value) {
                        field.onChange(undefined);
                    }
                }, [day, month, year, field]);
                
                const currentYear = new Date().getFullYear();
                const years = Array.from({ length: 3 }, (_, i) => currentYear - i);
                const months = Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1), label: new Date(2000, i).toLocaleString(lang, { month: 'long' }) }));
                const days = Array.from({ length: 31 }, (_, i) => String(i + 1));

                return (
                    <FormItem className="flex flex-col">
                        <FormLabel>{dict.advances.form.date}</FormLabel>
                        <div className="flex gap-2">
                            <Select value={day} onValueChange={setDay}>
                                <FormControl><SelectTrigger><SelectValue placeholder={dict.common.day} /></SelectTrigger></FormControl>
                                <SelectContent>{days.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                            </Select>
                            <Select value={month} onValueChange={setMonth}>
                                <FormControl><SelectTrigger><SelectValue placeholder={dict.common.month} /></SelectTrigger></FormControl>
                                <SelectContent>{months.map(m => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}</SelectContent>
                            </Select>
                            <Select value={year} onValueChange={setYear}>
                                <FormControl><SelectTrigger><SelectValue placeholder={dict.common.year} /></SelectTrigger></FormControl>
                                <SelectContent>{years.map(y => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}</SelectContent>
                            </Select>
                        </div>
                        <FormMessage />
                    </FormItem>
                )
            }}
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

"use client";

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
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
  leaveType: z.enum(['Annual', 'Sick', 'Emergency', 'Unpaid'], { required_error: 'Please select a leave type.' }),
  startDate: z.date({ required_error: 'A start date is required.' }),
  endDate: z.date({ required_error: 'An end date is required.' }),
  reason: z.string().min(1, {message: "A reason is required."}),
});

type AddLeaveFormProps = {
  employees: any[];
  onSuccess: () => void;
};

export function AddLeaveForm({ employees, onSuccess }: AddLeaveFormProps) {
  const firestore = useFirestore();
  const { toast } = useToast();
  const dict = useDictionary();
  const lang = useLang();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      reason: '',
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    const leavesCollection = collection(firestore, 'leaves');
    const leaveData = { ...values, status: 'Pending' };
    addDocumentNonBlocking(leavesCollection, leaveData)
      .then(() => {
        const employee = employees.find(e => e.id === values.employeeId);
        const employeeName = employee ? [employee.firstName, employee.middleName, employee.thirdName, employee.lastName].filter(Boolean).join(' ') : 'user'
        toast({
          title: dict.leaves.toasts.added,
          description: dict.leaves.toasts.addedDescription.replace('{employeeName}', employeeName),
        });
        onSuccess();
        form.reset();
      })
      .catch((err) => {
        console.error(err);
      });
  }

  const leaveTypes = Object.entries(dict.leaves.leaveTypes).map(([value, label]) => ({ value, label }));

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
        <FormField control={form.control} name="leaveType" render={({ field }) => (
            <FormItem><FormLabel>{dict.leaves.form.leaveType}</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder={dict.leaves.form.selectLeaveType} /></SelectTrigger></FormControl><SelectContent>{leaveTypes.map(lt => (<SelectItem key={lt.value} value={lt.value}>{lt.label}</SelectItem>))}</SelectContent></Select><FormMessage /></FormItem>
        )} />

        <div className='grid grid-cols-2 gap-4'>
            <FormField
                control={form.control}
                name="startDate"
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
                    
                    const years = Array.from({ length: 2 }, (_, i) => new Date().getFullYear() + i);
                    const months = Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1), label: new Date(2000, i).toLocaleString(lang, { month: 'long' }) }));
                    const days = Array.from({ length: 31 }, (_, i) => String(i + 1));

                    return (
                        <FormItem className="flex flex-col">
                            <FormLabel>{dict.leaves.form.startDate}</FormLabel>
                            <div className="flex gap-2">
                                <Select value={day} onValueChange={setDay}><FormControl><SelectTrigger><SelectValue placeholder={dict.common.day} /></SelectTrigger></FormControl><SelectContent>{days.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent></Select>
                                <Select value={month} onValueChange={setMonth}><FormControl><SelectTrigger><SelectValue placeholder={dict.common.month} /></SelectTrigger></FormControl><SelectContent>{months.map(m => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}</SelectContent></Select>
                                <Select value={year} onValueChange={setYear}><FormControl><SelectTrigger><SelectValue placeholder={dict.common.year} /></SelectTrigger></FormControl><SelectContent>{years.map(y => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}</SelectContent></Select>
                            </div>
                            <FormMessage />
                        </FormItem>
                    )
                }}
            />
             <FormField
                control={form.control}
                name="endDate"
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
                    
                    const years = Array.from({ length: 2 }, (_, i) => new Date().getFullYear() + i);
                    const months = Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1), label: new Date(2000, i).toLocaleString(lang, { month: 'long' }) }));
                    const days = Array.from({ length: 31 }, (_, i) => String(i + 1));

                    return (
                        <FormItem className="flex flex-col">
                            <FormLabel>{dict.leaves.form.endDate}</FormLabel>
                            <div className="flex gap-2">
                                <Select value={day} onValueChange={setDay}><FormControl><SelectTrigger><SelectValue placeholder={dict.common.day} /></SelectTrigger></FormControl><SelectContent>{days.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent></Select>
                                <Select value={month} onValueChange={setMonth}><FormControl><SelectTrigger><SelectValue placeholder={dict.common.month} /></SelectTrigger></FormControl><SelectContent>{months.map(m => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}</SelectContent></Select>
                                <Select value={year} onValueChange={setYear}><FormControl><SelectTrigger><SelectValue placeholder={dict.common.year} /></SelectTrigger></FormControl><SelectContent>{years.map(y => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}</SelectContent></Select>
                            </div>
                            <FormMessage />
                        </FormItem>
                    )
                }}
            />
        </div>

        <FormField control={form.control} name="reason" render={({ field }) => (
            <FormItem><FormLabel>{dict.leaves.form.reason}</FormLabel><FormControl><Textarea placeholder={dict.leaves.form.reasonPlaceholder} {...field} /></FormControl><FormMessage /></FormItem>
        )} />

        <Button type="submit">{dict.leaves.addLeave}</Button>
      </form>
    </Form>
  );
}

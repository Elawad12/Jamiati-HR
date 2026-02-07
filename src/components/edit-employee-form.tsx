'use client';

import React, { useEffect } from 'react';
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
import { useFirestore, updateDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from './ui/textarea';
import { Separator } from './ui/separator';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Label } from './ui/label';

const formSchema = z.object({
  firstName: z.string().min(1, { message: 'First name is required.' }),
  middleName: z.string().optional(),
  thirdName: z.string().optional(),
  lastName: z.string().min(1, { message: 'Last name is required.' }),
  dateOfBirth: z.date({ required_error: 'Date of birth is required.' }),
  nationalId: z.string().min(1, { message: 'National ID is required.' }),
  qualification: z.string().min(1, { message: 'Academic qualification is required.' }),
  jobType: z.enum(['Academic', 'Administrative', 'Technical', 'Laborer', 'Guard', 'Skilled Laborer', 'Engineer', 'Technician'], { required_error: 'Please select a job type.' }),
  address: z.string().optional(),
  email: z.string().email({ message: 'Please enter a valid email.' }),
  phoneNumber: z.string().optional(),
  departmentId: z.string({ required_error: 'Please select a department.' }),
  jobTitleId: z.string({ required_error: 'Please select a job title.' }),
  hireDate: z.date({ required_error: 'A hire date is required.' }),
  salaryMethod: z.enum(['grade', 'custom']),
  salaryGradeId: z.string().optional(),
  basicSalary: z.coerce.number().positive().optional(),
}).superRefine((data, ctx) => {
    if (data.salaryMethod === 'grade' && !data.salaryGradeId) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['salaryGradeId'],
            message: "A salary grade is required when using the standard method.",
        });
    }
    if (data.salaryMethod === 'custom' && (!data.basicSalary || data.basicSalary <= 0)) {
         ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['basicSalary'],
            message: "A positive custom salary amount is required.",
        });
    }
});

const jobTypes = ['Academic', 'Administrative', 'Technical', 'Laborer', 'Guard', 'Skilled Laborer', 'Engineer', 'Technician'];

type EditEmployeeFormProps = {
  employee: any;
  departments: any[];
  jobTitles: any[];
  salaryGrades: any[];
  onSuccess: () => void;
};

export function EditEmployeeForm({ employee, departments, jobTitles, salaryGrades, onSuccess }: EditEmployeeFormProps) {
  const firestore = useFirestore();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  });

  useEffect(() => {
    if (employee) {
        const hasCustomSalary = employee.basicSalary && employee.basicSalary > 0;
        form.reset({
            ...employee,
            salaryMethod: hasCustomSalary ? 'custom' : 'grade',
            hireDate: employee.hireDate?.toDate ? employee.hireDate.toDate() : new Date(employee.hireDate),
            dateOfBirth: employee.dateOfBirth?.toDate ? employee.dateOfBirth.toDate() : new Date(employee.dateOfBirth),
        });
    }
  }, [employee, form]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    const employeeData: Partial<z.infer<typeof formSchema>> & {id?: string, status?: string} = { ...values };

    if (employeeData.salaryMethod === 'grade') {
        employeeData.basicSalary = undefined; // or null
    } else {
        employeeData.salaryGradeId = undefined; // or null
    }
    delete employeeData.salaryMethod;
    // Don't send these fields back, they aren't part of the core employee data being edited
    delete employeeData.id; 
    delete employeeData.status;

    const employeeDocRef = doc(firestore, 'employees', employee.id);
    updateDocumentNonBlocking(employeeDocRef, employeeData);
    toast({
      title: 'Employee Updated',
      description: `${[values.firstName, values.middleName, values.thirdName, values.lastName].filter(Boolean).join(' ')}'s details have been successfully updated.`,
    });
    onSuccess();
  }

  const salaryMethod = form.watch('salaryMethod');

  // Group salary grades by grade number for the select list
  const groupedSalaryGrades = React.useMemo(() => {
    const groups: { [key: number]: any[] } = {};
    salaryGrades.forEach((sg) => {
        if (!groups[sg.grade]) {
            groups[sg.grade] = [];
        }
        groups[sg.grade].push(sg);
    });
    // sort steps within each group
    Object.keys(groups).forEach(grade => {
        groups[parseInt(grade)].sort((a, b) => a.step - b.step);
    });
    return groups;
  }, [salaryGrades]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 py-4 max-h-[70vh] overflow-y-auto px-1">
        
        <div>
          <h3 className="text-lg font-medium">Personal Information</h3>
          <Separator className="my-2" />
          <div className="grid grid-cols-2 gap-4 mt-4">
            <FormField control={form.control} name="firstName" render={({ field }) => (<FormItem className="col-span-2 sm:col-span-1"><FormLabel>First Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="lastName" render={({ field }) => (<FormItem className="col-span-2 sm:col-span-1"><FormLabel>Last Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="middleName" render={({ field }) => (<FormItem className="col-span-2 sm:col-span-1"><FormLabel>Middle Name (Optional)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="thirdName" render={({ field }) => (<FormItem className="col-span-2 sm:col-span-1"><FormLabel>Third Name (Optional)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="nationalId" render={({ field }) => (<FormItem className="col-span-2 sm:col-span-1"><FormLabel>National ID</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="dateOfBirth" render={({ field }) => (<FormItem className="flex flex-col col-span-2 sm:col-span-1"><FormLabel>Date of Birth</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant={'outline'} className={cn('w-full justify-start text-left font-normal', !field.value && 'text-muted-foreground')}>{field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} captionLayout="dropdown-buttons" fromYear={1950} toYear={new Date().getFullYear() - 18} /></PopoverContent></Popover><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="qualification" render={({ field }) => (<FormItem className="col-span-2"><FormLabel>Academic Qualification</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="address" render={({ field }) => (<FormItem className="col-span-2"><FormLabel>Address (Optional)</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
          </div>
        </div>

        <div>
          <h3 className="text-lg font-medium">Contact Information</h3>
          <Separator className="my-2" />
          <div className="grid grid-cols-2 gap-4 mt-4">
            <FormField control={form.control} name="email" render={({ field }) => (<FormItem className="col-span-2 sm:col-span-1"><FormLabel>Email</FormLabel><FormControl><Input placeholder="e.g. fatima.as@example.com" {...field} /></FormControl><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="phoneNumber" render={({ field }) => (<FormItem className="col-span-2 sm:col-span-1"><FormLabel>Phone Number (Optional)</FormLabel><FormControl><Input placeholder="e.g. +249 91 234 5678" {...field} /></FormControl><FormMessage /></FormItem>)} />
          </div>
        </div>

        <div>
            <h3 className="text-lg font-medium">Job & Salary Information</h3>
            <Separator className="my-2" />
            <div className="grid grid-cols-2 gap-4 mt-4">
                <FormField control={form.control} name="jobType" render={({ field }) => (<FormItem className="col-span-2 sm:col-span-1"><FormLabel>Job Type</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select a job type" /></SelectTrigger></FormControl><SelectContent>{jobTypes.map((type) => (<SelectItem key={type} value={type}>{type}</SelectItem>))}</SelectContent></Select><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="departmentId" render={({ field }) => (<FormItem className="col-span-2 sm:col-span-1"><FormLabel>Department</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select a department" /></SelectTrigger></FormControl><SelectContent>{departments.map((dept) => (<SelectItem key={dept.id} value={dept.id}>{dept.name}</SelectItem>))}</SelectContent></Select><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="jobTitleId" render={({ field }) => (<FormItem className="col-span-2 sm:col-span-1"><FormLabel>Job Title</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select a job title" /></SelectTrigger></FormControl><SelectContent>{jobTitles.map((job) => (<SelectItem key={job.id} value={job.id}>{job.title}</SelectItem>))}</SelectContent></Select><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="hireDate" render={({ field }) => (<FormItem className="flex flex-col col-span-2 sm:col-span-1"><FormLabel>Hire Date</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant={'outline'} className={cn('w-full justify-start text-left font-normal',!field.value && 'text-muted-foreground')}>{field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} disabled={(date) => date > new Date() || date < new Date('1900-01-01')} initialFocus /></PopoverContent></Popover><FormMessage /></FormItem>)} />
                
                <FormField control={form.control} name="salaryMethod" render={({ field }) => (
                    <FormItem className="col-span-2 space-y-3">
                        <FormLabel>طريقة تحديد الراتب</FormLabel>
                        <FormControl>
                            <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex gap-4">
                                <FormItem className="flex items-center space-x-2 space-x-reverse">
                                    <FormControl><RadioGroupItem value="grade" id="grade-edit" /></FormControl>
                                    <Label htmlFor="grade-edit">درجة قياسية</Label>
                                </FormItem>
                                <FormItem className="flex items-center space-x-2 space-x-reverse">
                                    <FormControl><RadioGroupItem value="custom" id="custom-edit" /></FormControl>
                                    <Label htmlFor="custom-edit">مبلغ مخصص</Label>
                                </FormItem>
                            </RadioGroup>
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )} />

                {salaryMethod === 'grade' ? (
                  <FormField control={form.control} name="salaryGradeId" render={({ field }) => (<FormItem className="col-span-2"><FormLabel>Salary Grade & Step</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select a salary grade and step" /></SelectTrigger></FormControl><SelectContent>
                      {Object.keys(groupedSalaryGrades).sort((a,b) => parseInt(a) - parseInt(b)).map(grade => (
                          <React.Fragment key={`grade-group-${grade}`}><p className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">Grade {grade}</p>{groupedSalaryGrades[parseInt(grade)].map(sg => (<SelectItem key={sg.id} value={sg.id}>Step {sg.step} - SDG {sg.amount.toLocaleString()}</SelectItem>))}</React.Fragment>
                      ))}
                  </SelectContent></Select><FormMessage /></FormItem>)} />
                ) : (
                  <FormField control={form.control} name="basicSalary" render={({ field }) => (<FormItem className="col-span-2"><FormLabel>Custom Basic Salary (SDG)</FormLabel><FormControl><Input type="number" placeholder="e.g. 50000" {...field} /></FormControl><FormMessage /></FormItem>)} />
                )}

            </div>
        </div>

        <Button type="submit" className="w-full !mt-8">Save Changes</Button>
      </form>
    </Form>
  );
}

    
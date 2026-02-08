'use client';

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useFirestore, updateDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from './ui/textarea';
import { Separator } from './ui/separator';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Label } from './ui/label';
import { useDictionary, useLang } from './dictionary-provider';

const formSchema = z.object({
  firstName: z.string().min(1, { message: 'First name is required.' }),
  middleName: z.string().optional(),
  thirdName: z.string().optional(),
  lastName: z.string().min(1, { message: 'Last name is required.' }),
  dateOfBirth: z.date({ required_error: 'Date of birth is required.' }),
  gender: z.enum(['Male', 'Female'], { required_error: 'Gender is required.' }),
  nationality: z.string().min(1, { message: 'Nationality is required.' }),
  nationalId: z.string().min(1, { message: 'National ID is required.' }),
  qualification: z.string().min(1, { message: 'Academic qualification is required.' }),
  jobType: z.enum(['Academic', 'Administrative', 'Technical', 'Laborer', 'Guard', 'Skilled Laborer', 'Engineer', 'Technician', 'TeachingAssistant', 'Officer', 'Librarian', 'AssistantLibrarian', 'LabSupervisor'], { required_error: 'Please select a job type.' }),
  address: z.string().optional(),
  email: z.string().email({ message: 'Please enter a valid email.' }),
  phoneNumber: z.string().optional(),
  specialization: z.string().optional(),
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
  const dict = useDictionary();
  const lang = useLang();

  const jobTypes = Object.entries(dict.employeeForm.jobTypes).map(([value, label]) => ({ value, label }));
  
  const qualifications = [
    { value: 'HighSchool', label: dict.employeeForm.qualifications.HighSchool },
    { value: 'Diploma', label: dict.employeeForm.qualifications.Diploma },
    { value: 'Bachelor', label: dict.employeeForm.qualifications.Bachelor },
    { value: 'HigherDiploma', label: dict.employeeForm.qualifications.HigherDiploma },
    { value: 'Master', label: dict.employeeForm.qualifications.Master },
    { value: 'PhD', label: dict.employeeForm.qualifications.PhD },
    { value: 'Professional', label: dict.employeeForm.qualifications.Professional },
    { value: 'Industrial', label: dict.employeeForm.qualifications.Industrial },
    { value: 'Craftsman', label: dict.employeeForm.qualifications.Craftsman },
    { value: 'NonAcademic', label: dict.employeeForm.qualifications.NonAcademic },
  ];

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
      title: dict.employees.toasts.employeeUpdated,
      description: dict.employees.toasts.employeeUpdatedDescription.replace('{employeeName}', [values.firstName, values.middleName, values.thirdName, values.lastName].filter(Boolean).join(' ')),
    });
    onSuccess();
  }

  const salaryMethod = form.watch('salaryMethod');
  const jobType = form.watch('jobType');

  const groupedSalaryGrades = React.useMemo(() => {
    const groups: { [key: number]: any[] } = {};
    salaryGrades.forEach((sg) => {
        if (!groups[sg.grade]) {
            groups[sg.grade] = [];
        }
        groups[sg.grade].push(sg);
    });
    Object.keys(groups).forEach(grade => {
        groups[parseInt(grade)].sort((a, b) => a.step - b.step);
    });
    return groups;
  }, [salaryGrades]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 py-4 max-h-[70vh] overflow-y-auto px-1">
        
        <div>
          <h3 className="text-lg font-medium">{dict.employeeForm.personalInfo}</h3>
          <Separator className="my-2" />
          <div className="grid grid-cols-2 gap-4 mt-4">
            <FormField control={form.control} name="firstName" render={({ field }) => (<FormItem className="col-span-2 sm:col-span-1"><FormLabel>{dict.employeeForm.firstName}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="lastName" render={({ field }) => (<FormItem className="col-span-2 sm:col-span-1"><FormLabel>{dict.employeeForm.lastName}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="middleName" render={({ field }) => (<FormItem className="col-span-2 sm:col-span-1"><FormLabel>{dict.employeeForm.middleName}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="thirdName" render={({ field }) => (<FormItem className="col-span-2 sm:col-span-1"><FormLabel>{dict.employeeForm.thirdName}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="nationalId" render={({ field }) => (<FormItem className="col-span-2 sm:col-span-1"><FormLabel>{dict.employeeForm.nationalId}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="gender" render={({ field }) => (
                <FormItem className="col-span-2 sm:col-span-1"><FormLabel>{dict.employeeForm.gender}</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder={dict.employeeForm.selectGender} /></SelectTrigger></FormControl>
                    <SelectContent>
                        <SelectItem value="Male">{dict.employeeForm.genders.Male}</SelectItem>
                        <SelectItem value="Female">{dict.employeeForm.genders.Female}</SelectItem>
                    </SelectContent>
                </Select>
                <FormMessage />
                </FormItem>
            )}/>
            <FormField control={form.control} name="nationality" render={({ field }) => (<FormItem className="col-span-2 sm:col-span-1"><FormLabel>{dict.employeeForm.nationality}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
            <FormField
                control={form.control}
                name="dateOfBirth"
                render={({ field }) => {
                    const dateValue = field.value ? new Date(field.value) : null;
                    const [day, setDay] = React.useState(dateValue ? String(dateValue.getDate()) : '');
                    const [month, setMonth] = React.useState(dateValue ? String(dateValue.getMonth() + 1) : '');
                    const [year, setYear] = React.useState(dateValue ? String(dateValue.getFullYear()) : '');

                    React.useEffect(() => {
                        const currentFieldValue = field.value ? new Date(field.value) : null;
                        if (currentFieldValue) {
                            setDay(String(currentFieldValue.getDate()));
                            setMonth(String(currentFieldValue.getMonth() + 1));
                            setYear(String(currentFieldValue.getFullYear()));
                        }
                    }, [field.value]);

                    React.useEffect(() => {
                        if (day && month && year) {
                            const newDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
                            if (!isNaN(newDate.getTime()) && newDate.getTime() !== field.value?.getTime()) {
                                field.onChange(newDate);
                            }
                        }
                    }, [day, month, year, field]);
                    
                    const years = Array.from({ length: 70 }, (_, i) => new Date().getFullYear() - 18 - i);
                    const months = Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1), label: new Date(2000, i).toLocaleString(lang, { month: 'long' }) }));
                    const days = Array.from({ length: 31 }, (_, i) => String(i + 1));

                    return (
                        <FormItem className="flex flex-col col-span-2">
                            <FormLabel>{dict.employeeForm.dateOfBirth}</FormLabel>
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
            <FormField control={form.control} name="qualification" render={({ field }) => (
                <FormItem className="col-span-2">
                    <FormLabel>{dict.employeeForm.qualification}</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder={dict.employeeForm.selectQualification} />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            {qualifications.map((qual) => (
                                <SelectItem key={qual.value} value={qual.value}>{qual.label}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <FormMessage />
                </FormItem>
            )} />
            <FormField control={form.control} name="address" render={({ field }) => (<FormItem className="col-span-2"><FormLabel>{dict.employeeForm.address}</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
          </div>
        </div>

        <div>
          <h3 className="text-lg font-medium">{dict.employeeForm.contactInfo}</h3>
          <Separator className="my-2" />
          <div className="grid grid-cols-2 gap-4 mt-4">
            <FormField control={form.control} name="email" render={({ field }) => (<FormItem className="col-span-2 sm:col-span-1"><FormLabel>{dict.employeeForm.email}</FormLabel><FormControl><Input placeholder="e.g. fatima.as@example.com" {...field} /></FormControl><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="phoneNumber" render={({ field }) => (<FormItem className="col-span-2 sm:col-span-1"><FormLabel>{dict.employeeForm.phoneNumber}</FormLabel><FormControl><Input placeholder="e.g. +249 91 234 5678" {...field} /></FormControl><FormMessage /></FormItem>)} />
          </div>
        </div>

        <div>
            <h3 className="text-lg font-medium">{dict.employeeForm.jobSalaryInfo}</h3>
            <Separator className="my-2" />
            <div className="grid grid-cols-2 gap-4 mt-4">
                <FormField control={form.control} name="jobType" render={({ field }) => (<FormItem className="col-span-2 sm:col-span-1"><FormLabel>{dict.employeeForm.jobType}</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder={dict.employeeForm.selectJobType} /></SelectTrigger></FormControl><SelectContent>{jobTypes.map((type) => (<SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>))}</SelectContent></Select><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="departmentId" render={({ field }) => (<FormItem className="col-span-2 sm:col-span-1"><FormLabel>{dict.employeeForm.department}</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder={dict.employeeForm.selectDepartment} /></SelectTrigger></FormControl><SelectContent>{departments.map((dept) => (<SelectItem key={dept.id} value={dept.id}>{dept.name}</SelectItem>))}</SelectContent></Select><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="jobTitleId" render={({ field }) => (<FormItem className="col-span-2 sm:col-span-1"><FormLabel>{dict.employeeForm.jobTitle}</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder={dict.employeeForm.selectJobTitle} /></SelectTrigger></FormControl><SelectContent>{jobTitles.map((job) => (<SelectItem key={job.id} value={job.id}>{job.title}</SelectItem>))}</SelectContent></Select><FormMessage /></FormItem>)} />
                {jobType === 'Academic' && (
                    <FormField control={form.control} name="specialization" render={({ field }) => (<FormItem className="col-span-2 sm:col-span-1"><FormLabel>{dict.employeeForm.specialization}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                )}
                <FormField
                    control={form.control}
                    name="hireDate"
                    render={({ field }) => {
                        const dateValue = field.value ? new Date(field.value) : null;
                        const [day, setDay] = React.useState(dateValue ? String(dateValue.getDate()) : '');
                        const [month, setMonth] = React.useState(dateValue ? String(dateValue.getMonth() + 1) : '');
                        const [year, setYear] = React.useState(dateValue ? String(dateValue.getFullYear()) : '');

                        React.useEffect(() => {
                            const currentFieldValue = field.value ? new Date(field.value) : null;
                            if (currentFieldValue) {
                                setDay(String(currentFieldValue.getDate()));
                                setMonth(String(currentFieldValue.getMonth() + 1));
                                setYear(String(currentFieldValue.getFullYear()));
                            }
                        }, [field.value]);

                        React.useEffect(() => {
                            if (day && month && year) {
                                const newDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
                                if (!isNaN(newDate.getTime()) && newDate.getTime() !== field.value?.getTime()) {
                                    field.onChange(newDate);
                                }
                            }
                        }, [day, month, year, field]);
                        
                        const years = Array.from({ length: 40 }, (_, i) => new Date().getFullYear() - i);
                        const months = Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1), label: new Date(2000, i).toLocaleString(lang, { month: 'long' }) }));
                        const days = Array.from({ length: 31 }, (_, i) => String(i + 1));

                        return (
                            <FormItem className="flex flex-col col-span-2">
                                <FormLabel>{dict.employeeForm.hireDate}</FormLabel>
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
                
                <FormField control={form.control} name="salaryMethod" render={({ field }) => (
                    <FormItem className="col-span-2 space-y-3">
                        <FormLabel>{dict.employeeForm.salaryMethod}</FormLabel>
                        <FormControl>
                            <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex gap-4">
                                <FormItem className="flex items-center space-x-2 rtl:space-x-reverse">
                                    <FormControl><RadioGroupItem value="grade" id="grade-edit" /></FormControl>
                                    <Label htmlFor="grade-edit">{dict.employeeForm.standardGrade}</Label>
                                </FormItem>
                                <FormItem className="flex items-center space-x-2 rtl:space-x-reverse">
                                    <FormControl><RadioGroupItem value="custom" id="custom-edit" /></FormControl>
                                    <Label htmlFor="custom-edit">{dict.employeeForm.customAmount}</Label>
                                </FormItem>
                            </RadioGroup>
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )} />

                {salaryMethod === 'grade' ? (
                  <FormField control={form.control} name="salaryGradeId" render={({ field }) => (<FormItem className="col-span-2"><FormLabel>{dict.employeeForm.salaryGrade}</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder={dict.employeeForm.selectSalaryGrade} /></SelectTrigger></FormControl><SelectContent>
                      {Object.keys(groupedSalaryGrades).sort((a,b) => parseInt(a) - parseInt(b)).map(grade => (
                          <React.Fragment key={`grade-group-${grade}`}><p className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">{dict.settings.salary.grade} {grade}</p>{groupedSalaryGrades[parseInt(grade)].map(sg => (<SelectItem key={sg.id} value={sg.id}>{dict.settings.salary.step} {sg.step} - {dict.common.sdg} {sg.amount.toLocaleString()}</SelectItem>))}</React.Fragment>
                      ))}
                  </SelectContent></Select><FormMessage /></FormItem>)} />
                ) : (
                  <FormField control={form.control} name="basicSalary" render={({ field }) => (<FormItem className="col-span-2"><FormLabel>{dict.employeeForm.customBasicSalary}</FormLabel><FormControl><Input type="number" placeholder="e.g. 50000" {...field} /></FormControl><FormMessage /></FormItem>)} />
                )}

            </div>
        </div>

        <Button type="submit" className="w-full !mt-8">{dict.employeeForm.saveChanges}</Button>
      </form>
    </Form>
  );
}

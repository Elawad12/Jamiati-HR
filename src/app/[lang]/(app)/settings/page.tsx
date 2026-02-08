"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCollection, useDoc, useFirestore, useMemoFirebase, updateDocumentNonBlocking, addDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase";
import { collection, doc } from "firebase/firestore";
import React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useForm, Controller } from 'react-hook-form';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Trash2, FilePenLine } from "lucide-react";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import * as z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format } from 'date-fns';
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useDictionary } from "@/components/dictionary-provider";
import { Locale } from "@/i18n-config";
import { useParams } from "next/navigation";


const generalSettingsSchema = z.object({
    universityName: z.string().min(1, "University name is required."),
    logoUrl: z.string().url({ message: "Please enter a valid URL." }).optional().or(z.literal('')),
    currentFiscalYear: z.coerce.number().int().min(2000).max(2100).optional(),
    costOfLivingRate: z.coerce.number().min(0, "Rate cannot be negative."),
    transportationAllowance: z.coerce.number().min(0, "Allowance cannot be negative."),
    housingAllowance: z.coerce.number().min(0, "Allowance cannot be negative."),
    socialSecurityRate: z.coerce.number().min(0, "Rate cannot be negative.").max(100, "Rate cannot exceed 100."),
    taxRate: z.coerce.number().min(0, "Rate cannot be negative.").max(100, "Rate cannot exceed 100."),
});

type GeneralSettingsForm = z.infer<typeof generalSettingsSchema>;

const departmentSchema = z.object({
  name: z.string().min(1, "Department name is required."),
  description: z.string().optional(),
});

const jobTitleSchema = z.object({
  title: z.string().min(1, "Job title is required."),
  description: z.string().optional(),
});

const salaryGradeSchema = z.object({
  grade: z.coerce.number().min(1, "Grade must be at least 1."),
  step: z.coerce.number().min(1, "Step must be at least 1."),
  amount: z.coerce.number().positive("Amount must be a positive number."),
});

const roleSchema = z.object({
  name: z.string().min(1, "Role name is required."),
  permissions: z.array(z.string()).refine(value => value.length > 0, {
    message: "You must select at least one permission.",
  }),
});

const payrollComponentSchema = z.object({
  name: z.string().min(1, "Component name is required."),
  type: z.enum(["Earning", "Deduction"]),
  calculationType: z.enum(["Fixed Amount", "Percentage of Basic"]),
  value: z.coerce.number().min(0, "Value cannot be negative."),
  jobTitleId: z.string().optional(),
  departmentId: z.string().optional(),
});

export default function SettingsPage() {
  const params = useParams();
  const lang = params.lang as Locale;
  const dict = useDictionary();
  const firestore = useFirestore();
  const { toast } = useToast();

  const availablePermissions = Object.entries(dict.settings.permissions).map(([id, label]) => ({ id, label }));

  const [dialogs, setDialogs] = React.useState({
    addDept: false,
    editDept: false,
    addJobTitle: false,
    editJobTitle: false,
    addSalaryGrade: false,
    editSalaryGrade: false,
    addRole: false,
    editRole: false,
    addPayrollComponent: false,
    editPayrollComponent: false,
    deleteConfirmation: false,
  });
  
  const [selectedItems, setSelectedItems] = React.useState({
    department: null as any | null,
    jobTitle: null as any | null,
    salaryGrade: null as any | null,
    role: null as any | null,
    payrollComponent: null as any | null,
    itemToDelete: null as {id: string, name: string, type: 'department' | 'jobTitle' | 'salaryGrade' | 'role' | 'payrollComponent'} | null
  });

  const salaryGradesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'salary_grades');
  }, [firestore]);
  const { data: salaryGradesData, isLoading: salaryGradesLoading } = useCollection<any>(salaryGradesQuery);
  
  const rolesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'roles');
  }, [firestore]);
  const { data: rolesData, isLoading: rolesLoading } = useCollection<any>(rolesQuery);

  const departmentsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'departments');
  }, [firestore]);
  const { data: departmentsData, isLoading: departmentsLoading } = useCollection<any>(departmentsQuery);

  const jobTitlesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'job_titles');
  }, [firestore]);
  const { data: jobTitlesData, isLoading: jobTitlesLoading } = useCollection<any>(jobTitlesQuery);

  const settingsDocRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'settings', 'general');
  }, [firestore]);
  const { data: settingsData, isLoading: settingsLoading } = useDoc<GeneralSettingsForm>(settingsDocRef);
  
  const backupLogsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'backup_logs');
  }, [firestore]);
  const { data: backupLogsData, isLoading: backupLogsLoading } = useCollection<any>(backupLogsQuery);

  const payrollComponentsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'payroll_components');
  }, [firestore]);
  const { data: payrollComponentsData, isLoading: payrollComponentsLoading } = useCollection<any>(payrollComponentsQuery);

  const isLoading = salaryGradesLoading || rolesLoading || settingsLoading || departmentsLoading || jobTitlesLoading || backupLogsLoading || payrollComponentsLoading;

  const generalSettingsForm = useForm<GeneralSettingsForm>({
    resolver: zodResolver(generalSettingsSchema),
    defaultValues: {
        universityName: 'Jamiati University',
        logoUrl: '',
        currentFiscalYear: new Date().getFullYear(),
        costOfLivingRate: 0,
        transportationAllowance: 0,
        housingAllowance: 0,
        socialSecurityRate: 0,
        taxRate: 0,
    }
  });
  
  React.useEffect(() => {
    if (settingsData) generalSettingsForm.reset(settingsData);
  }, [settingsData, generalSettingsForm]);

  const onSaveGeneralSettings = (data: GeneralSettingsForm) => {
    if(!settingsDocRef) return;
    setDocumentNonBlocking(settingsDocRef, data, { merge: true });
    toast({ title: dict.settings.general.toastSaved, description: dict.settings.general.toastDescription });
  };

  // Generic Form Hook
  const useGenericForm = (schema: any, defaultValues: any) => useForm({ resolver: zodResolver(schema), defaultValues });

  const departmentForm = useGenericForm(departmentSchema, { name: "", description: "" });
  const jobTitleForm = useGenericForm(jobTitleSchema, { title: "", description: "" });
  const salaryGradeForm = useGenericForm(salaryGradeSchema, { grade: undefined, step: undefined, amount: undefined });
  const roleForm = useGenericForm(roleSchema, { name: "", permissions: [] });
  const payrollComponentForm = useGenericForm(payrollComponentSchema, { name: "", value: undefined, jobTitleId: undefined, departmentId: undefined });

  const editDepartmentForm = useGenericForm(departmentSchema, {});
  const editJobTitleForm = useGenericForm(jobTitleSchema, {});
  const editSalaryGradeForm = useGenericForm(salaryGradeSchema, {});
  const editRoleForm = useGenericForm(roleSchema, {});
  const editPayrollComponentForm = useGenericForm(payrollComponentSchema, {});

  const openDialog = (dialog: keyof typeof dialogs, state = true) => setDialogs(prev => ({...prev, [dialog]: state}));
  const closeDialog = (dialog: keyof typeof dialogs) => setDialogs(prev => ({...prev, [dialog]: false}));
  
  // Handlers
  const handleEditRequest = (item: any, type: 'department' | 'jobTitle' | 'salaryGrade' | 'role' | 'payrollComponent') => {
    setSelectedItems(prev => ({ ...prev, [type]: item }));
    const form = { department: editDepartmentForm, jobTitle: editJobTitleForm, salaryGrade: editSalaryGradeForm, role: editRoleForm, payrollComponent: editPayrollComponentForm }[type];
    form.reset(item);
    openDialog(`edit${type.charAt(0).toUpperCase() + type.slice(1)}` as any);
  };
  
  const handleDeleteRequest = (id: string, name: string, type: 'department' | 'jobTitle' | 'salaryGrade' | 'role' | 'payrollComponent') => {
    setSelectedItems(prev => ({...prev, itemToDelete: { id, name, type }}));
    openDialog('deleteConfirmation');
  };

  const handleConfirmDelete = () => {
    const { itemToDelete } = selectedItems;
    if (!itemToDelete || !firestore) return;
    const collectionMap = { department: 'departments', jobTitle: 'job_titles', salaryGrade: 'salary_grades', role: 'roles', payrollComponent: 'payroll_components' };
    const docRef = doc(firestore, collectionMap[itemToDelete.type], itemToDelete.id);
    deleteDocumentNonBlocking(docRef);
    const toastTitle = dict.settings.toasts[`${itemToDelete.type}Deleted` as keyof typeof dict.settings.toasts];
    toast({ variant: "destructive", title: toastTitle, description: dict.settings.toasts.deleted.replace('{name}', itemToDelete.name) });
    closeDialog('deleteConfirmation');
  };

  const handleAddOrUpdate = (action: 'add' | 'update', type: 'department' | 'jobTitle' | 'salaryGrade' | 'role' | 'payrollComponent') => (values: any) => {
    const collectionMap = { department: 'departments', jobTitle: 'job_titles', salaryGrade: 'salary_grades', role: 'roles', payrollComponent: 'payroll_components' };
    const collectionName = collectionMap[type];
    const form = { department: departmentForm, jobTitle: jobTitleForm, salaryGrade: salaryGradeForm, role: roleForm, payrollComponent: payrollComponentForm }[type];
    
    if (action === 'add') {
      if (!firestore) return;
      addDocumentNonBlocking(collection(firestore, collectionName), values);
      toast({ title: dict.settings.toasts[`${type}Added` as keyof typeof dict.settings.toasts] });
      closeDialog(`add${type.charAt(0).toUpperCase() + type.slice(1)}` as any);
      form.reset();
    } else {
      const selected = selectedItems[type];
      if (!selected || !firestore) return;
      updateDocumentNonBlocking(doc(firestore, collectionName, selected.id), values);
      toast({ title: dict.settings.toasts[`${type}Updated` as keyof typeof dict.settings.toasts] });
      closeDialog(`edit${type.charAt(0).toUpperCase() + type.slice(1)}` as any);
    }
  };

  const handleBackupNow = () => {
      if (!firestore) return;
      addDocumentNonBlocking(collection(firestore, 'backup_logs'), { backupTime: new Date(), status: "Success", message: "Manual backup completed successfully." });
      toast({ title: dict.settings.backup.toastInitiated, description: dict.settings.backup.toastDescription });
  };
  
   const sortedGrades = React.useMemo(() => {
    if (!salaryGradesData) return [];
    const gradesMap = new Map<number, any[]>();
    salaryGradesData.forEach(grade => {
        if (!gradesMap.has(grade.grade)) {
            gradesMap.set(grade.grade, []);
        }
        gradesMap.get(grade.grade)?.push(grade);
    });
    gradesMap.forEach((steps) => steps.sort((a, b) => a.step - b.step));
    return Array.from(gradesMap.entries()).sort((a, b) => a[0] - b[0]).map(([grade, steps]) => ({ grade, steps }));
  }, [salaryGradesData]);

  // Form Components
  const DepartmentForm = ({ form, onSubmit }: {form: any, onSubmit: any}) => (
    <Form {...form}><form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <FormField control={form.control} name="name" render={({ field }) => (<FormItem><FormLabel>{dict.settings.dialogs.deptName}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)}/>
      <FormField control={form.control} name="description" render={({ field }) => (<FormItem><FormLabel>{dict.settings.dialogs.deptDescription}</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)}/>
      <Button type="submit">{dict.common.save}</Button>
    </form></Form>
  );

  const JobTitleForm = ({ form, onSubmit }: { form: any, onSubmit: any }) => (
    <Form {...form}><form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField control={form.control} name="title" render={({ field }) => (<FormItem><FormLabel>{dict.settings.dialogs.jobTitle}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
        <FormField control={form.control} name="description" render={({ field }) => (<FormItem><FormLabel>{dict.settings.dialogs.deptDescription}</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
        <Button type="submit">{dict.common.save}</Button>
    </form></Form>
  );
  
  const SalaryGradeForm = ({ form, onSubmit }: {form: any, onSubmit: any}) => (
    <Form {...form}><form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField control={form.control} name="grade" render={({ field }) => (<FormItem><FormLabel>{dict.settings.dialogs.grade}</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)}/>
        <FormField control={form.control} name="step" render={({ field }) => (<FormItem><FormLabel>{dict.settings.dialogs.step}</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)}/>
        <FormField control={form.control} name="amount" render={({ field }) => (<FormItem><FormLabel>{dict.settings.dialogs.amount}</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)}/>
        <Button type="submit">{dict.common.save}</Button>
    </form></Form>
  );
  
  const RoleForm = ({ form, onSubmit }: { form: any, onSubmit: any }) => (
    <Form {...form}><form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <FormField control={form.control} name="name" render={({ field }) => (<FormItem><FormLabel>{dict.settings.dialogs.roleName}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)}/>
      <FormField control={form.control} name="permissions" render={() => (
        <FormItem>
          <div className="mb-4"><FormLabel>{dict.settings.dialogs.permissions}</FormLabel><FormDescription>{dict.settings.dialogs.selectPermissions}</FormDescription></div>
          <div className="space-y-2">{availablePermissions.map((p) => (
            <FormField key={p.id} control={form.control} name="permissions" render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                <FormControl><Checkbox checked={field.value?.includes(p.id)} onCheckedChange={(checked) => checked ? field.onChange([...(field.value || []), p.id]) : field.onChange(field.value?.filter(v => v !== p.id))}/></FormControl>
                <FormLabel className="font-normal text-sm">{p.label}</FormLabel>
              </FormItem>
            )}/>
          ))}</div><FormMessage />
        </FormItem>
      )}/>
      <Button type="submit">{dict.common.save}</Button>
    </form></Form>
  );

  const PayrollComponentForm = ({ form, onSubmit, departments, jobTitles }: { form: any, onSubmit: any, departments: any[], jobTitles: any[] }) => (
    <Form {...form}><form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <FormField control={form.control} name="name" render={({ field }) => (<FormItem><FormLabel>{dict.settings.dialogs.componentName}</FormLabel><FormControl><Input placeholder="e.g., Holiday Bonus" {...field} /></FormControl><FormMessage /></FormItem>)}/>
      <FormField control={form.control} name="type" render={({ field }) => (<FormItem><FormLabel>{dict.settings.dialogs.componentType}</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder={dict.settings.dialogs.selectType} /></SelectTrigger></FormControl><SelectContent><SelectItem value="Earning">{dict.settings.dialogs.earning}</SelectItem><SelectItem value="Deduction">{dict.settings.dialogs.deduction}</SelectItem></SelectContent></Select><FormMessage /></FormItem>)}/>
      <FormField control={form.control} name="calculationType" render={({ field }) => (<FormItem><FormLabel>{dict.settings.dialogs.calculationType}</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder={dict.settings.dialogs.selectCalcType} /></SelectTrigger></FormControl><SelectContent><SelectItem value="Fixed Amount">{dict.settings.dialogs.fixedAmount}</SelectItem><SelectItem value="Percentage of Basic">{dict.settings.dialogs.percentageOfBasic}</SelectItem></SelectContent></Select><FormMessage /></FormItem>)}/>
      <FormField control={form.control} name="value" render={({ field }) => (<FormItem><FormLabel>{dict.settings.dialogs.value}</FormLabel><FormControl><Input type="number" placeholder="e.g., 500 or 5 for 5%" {...field} /></FormControl><FormDescription>{dict.settings.dialogs.valueDescription}</FormDescription><FormMessage /></FormItem>)}/>
      <Separator />
      <p className="text-sm text-muted-foreground pt-2">{dict.settings.dialogs.optionalTargeting}</p>
      <FormField control={form.control} name="departmentId" render={({ field }) => (<FormItem><FormLabel>{dict.settings.dialogs.department}</FormLabel><Select onValueChange={(value) => field.onChange(value === 'none' ? undefined : value)} value={field.value || 'none'}><FormControl><SelectTrigger><SelectValue placeholder={dict.settings.dialogs.selectDepartment} /></SelectTrigger></FormControl><SelectContent><SelectItem value="none">{dict.settings.dialogs.allDepartments}</SelectItem>{departments.map(d => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent></Select></FormItem>)}/>
      <FormField control={form.control} name="jobTitleId" render={({ field }) => (<FormItem><FormLabel>{dict.settings.dialogs.jobTitle}</FormLabel><Select onValueChange={(value) => field.onChange(value === 'none' ? undefined : value)} value={field.value || 'none'}><FormControl><SelectTrigger><SelectValue placeholder={dict.settings.dialogs.selectJobTitle} /></SelectTrigger></FormControl><SelectContent><SelectItem value="none">{dict.settings.dialogs.allJobTitles}</SelectItem>{jobTitles.map(j => <SelectItem key={j.id} value={j.id}>{j.title}</SelectItem>)}</SelectContent></Select></FormItem>)}/>
      <Button type="submit">{dict.common.save}</Button>
    </form></Form>
  );


  return (
    <>
      <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <PageHeader title={dict.settings.title} />
        <Tabs defaultValue="general">
          <TabsList className="flex h-auto w-full flex-wrap sm:w-auto">
            <TabsTrigger value="general">{dict.settings.tabs.general}</TabsTrigger>
            <TabsTrigger value="organization">{dict.settings.tabs.organization}</TabsTrigger>
            <TabsTrigger value="salary">{dict.settings.tabs.salary}</TabsTrigger>
            <TabsTrigger value="components">{dict.settings.tabs.components}</TabsTrigger>
            <TabsTrigger value="roles">{dict.settings.tabs.roles}</TabsTrigger>
            <TabsTrigger value="backup">{dict.settings.tabs.backup}</TabsTrigger>
          </TabsList>
          
          <TabsContent value="general">
            <Card>
              <CardHeader><CardTitle>{dict.settings.general.title}</CardTitle><CardDescription>{dict.settings.general.description}</CardDescription></CardHeader>
              <CardContent>
                {settingsLoading ? <Skeleton className="h-48 w-full" /> : (
                  <Form {...generalSettingsForm}>
                    <form onSubmit={generalSettingsForm.handleSubmit(onSaveGeneralSettings)} className="space-y-6">
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <FormField control={generalSettingsForm.control} name="universityName" render={({ field }) => (
                            <FormItem><FormLabel>{dict.settings.general.universityName}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                          )}/>
                          <FormField control={generalSettingsForm.control} name="logoUrl" render={({ field }) => (
                              <FormItem>
                                  <FormLabel>{dict.settings.general.universityLogo}</FormLabel>
                                  <FormControl><Input {...field} placeholder="https://example.com/logo.png" /></FormControl>
                                  <FormDescription>{dict.settings.general.logoDescription}</FormDescription>
                                  <FormMessage />
                              </FormItem>
                          )}/>
                       </div>
                       <Separator />
                       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                           <FormField control={generalSettingsForm.control} name="currentFiscalYear" render={({ field }) => (<FormItem><FormLabel>{dict.settings.general.currentFiscalYear}</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)}/>
                           <FormField control={generalSettingsForm.control} name="costOfLivingRate" render={({ field }) => (<FormItem><FormLabel>{dict.settings.general.costOfLivingRate}</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)}/>
                           <FormField control={generalSettingsForm.control} name="transportationAllowance" render={({ field }) => (<FormItem><FormLabel>{dict.settings.general.transportationAllowance}</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)}/>
                           <FormField control={generalSettingsForm.control} name="housingAllowance" render={({ field }) => (<FormItem><FormLabel>{dict.settings.general.housingAllowance}</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)}/>
                           <FormField control={generalSettingsForm.control} name="socialSecurityRate" render={({ field }) => (<FormItem><FormLabel>{dict.settings.general.socialSecurityRate}</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)}/>
                           <FormField control={generalSettingsForm.control} name="taxRate" render={({ field }) => (<FormItem><FormLabel>{dict.settings.general.taxRate}</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)}/>
                       </div>
                      <Button type="submit">{dict.settings.general.save}</Button>
                    </form>
                  </Form>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="organization">
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader className="flex flex-row items-start justify-between"><div className="space-y-1.5"><CardTitle>{dict.settings.organization.departmentsTitle}</CardTitle><CardDescription>{dict.settings.organization.departmentsDescription}</CardDescription></div><Button size="sm" onClick={() => openDialog('addDept')}>{dict.common.add}</Button></CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {departmentsLoading ? [...Array(3)].map((_,i) => <Skeleton key={i} className="h-12 w-full" />) :
                     departmentsData?.length ? departmentsData.map(dept => (
                        <div key={dept.id} className="flex items-center justify-between rounded-md border p-2">
                          <div><p className="font-medium">{dept.name}</p>{dept.description && <p className="text-sm text-muted-foreground">{dept.description}</p>}</div>
                          <div className="flex"><Button variant="ghost" size="icon" onClick={() => handleEditRequest(dept, 'department')}><FilePenLine className="h-4 w-4" /></Button><Button variant="ghost" size="icon" onClick={() => handleDeleteRequest(dept.id, dept.name, 'department')}><Trash2 className="h-4 w-4 text-destructive" /></Button></div>
                        </div>
                     )) : <p className="text-sm text-muted-foreground text-center py-4">{dict.settings.organization.noDepartments}</p>}
                  </div>
                </CardContent>
              </Card>

              <Card>
                 <CardHeader className="flex flex-row items-start justify-between"><div className="space-y-1.5"><CardTitle>{dict.settings.organization.jobTitlesTitle}</CardTitle><CardDescription>{dict.settings.organization.jobTitlesDescription}</CardDescription></div><Button size="sm" onClick={() => openDialog('addJobTitle')}>{dict.common.add}</Button></CardHeader>
                <CardContent>
                   <div className="space-y-2">
                    {jobTitlesLoading ? [...Array(3)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />) :
                     jobTitlesData?.length ? jobTitlesData.map(job => (
                        <div key={job.id} className="flex items-center justify-between rounded-md border p-2">
                           <div><p className="font-medium">{job.title}</p>{job.description && <p className="text-sm text-muted-foreground">{job.description}</p>}</div>
                           <div className="flex"><Button variant="ghost" size="icon" onClick={() => handleEditRequest(job, 'jobTitle')}><FilePenLine className="h-4 w-4" /></Button><Button variant="ghost" size="icon" onClick={() => handleDeleteRequest(job.id, job.title, 'jobTitle')}><Trash2 className="h-4 w-4 text-destructive" /></Button></div>
                        </div>
                     )) : <p className="text-sm text-muted-foreground text-center py-4">{dict.settings.organization.noJobTitles}</p>}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="salary">
            <Card>
              <CardHeader className="flex flex-row items-start justify-between"><div className="space-y-1.5"><CardTitle>{dict.settings.salary.title}</CardTitle><CardDescription>{dict.settings.salary.description}</CardDescription></div><Button size="sm" onClick={() => openDialog('addSalaryGrade')}>{dict.settings.salary.addGradeStep}</Button></CardHeader>
              <CardContent>
                {salaryGradesLoading ? <div className="space-y-2">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div> :
                  <Accordion type="single" collapsible className="w-full">{sortedGrades.map(({ grade, steps }) => (
                      <AccordionItem value={`item-grade-${grade}`} key={grade}><AccordionTrigger>{dict.settings.salary.grade} {grade}</AccordionTrigger><AccordionContent>{steps.map(stepInfo => (
                            <div key={stepInfo.id} className="flex items-center justify-between py-1 pl-4 pr-2 hover:bg-muted/50 rounded-md">
                                <span className="flex-1">{dict.settings.salary.step} {stepInfo.step}</span><span className="flex-1">{dict.common.sdg} {stepInfo.amount.toLocaleString()}</span>
                                <div className="flex"><Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEditRequest(stepInfo, 'salaryGrade')}><FilePenLine className="h-4 w-4" /></Button><Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDeleteRequest(stepInfo.id, `${dict.settings.salary.grade} ${stepInfo.grade} ${dict.settings.salary.step} ${stepInfo.step}`, 'salaryGrade')}><Trash2 className="h-4 w-4 text-destructive" /></Button></div>
                            </div>))}
                      </AccordionContent></AccordionItem>
                  ))}</Accordion>}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="components">
            <Card>
              <CardHeader className="flex flex-row items-start justify-between">
                <div className="space-y-1.5"><CardTitle>{dict.settings.components.title}</CardTitle><CardDescription>{dict.settings.components.description}</CardDescription></div>
                <Button size="sm" onClick={() => openDialog('addPayrollComponent')}>{dict.settings.components.addItem}</Button>
              </CardHeader>
              <CardContent>
                 <Table>
                    <TableHeader><TableRow><TableHead>{dict.settings.components.name}</TableHead><TableHead>{dict.settings.components.type}</TableHead><TableHead>{dict.settings.components.calculation}</TableHead><TableHead>{dict.settings.components.value}</TableHead><TableHead>{dict.settings.components.appliesTo}</TableHead><TableHead><span className="sr-only">{dict.common.actions}</span></TableHead></TableRow></TableHeader>
                    <TableBody>
                      {payrollComponentsLoading ? [...Array(3)].map((_,i) => <TableRow key={i}><TableCell><Skeleton className="h-4 w-24" /></TableCell><TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell><TableCell><Skeleton className="h-4 w-32" /></TableCell><TableCell><Skeleton className="h-4 w-20" /></TableCell><TableCell><Skeleton className="h-4 w-24" /></TableCell><TableCell><Skeleton className="h-8 w-8" /></TableCell></TableRow>) :
                       payrollComponentsData?.length ? payrollComponentsData.map(item => {
                        const department = departmentsData?.find(d => d.id === item.departmentId);
                        const jobTitle = jobTitlesData?.find(j => j.id === item.jobTitleId);
                        let appliesTo = dict.settings.components.allEmployees;
                        if (department) appliesTo = department.name;
                        if (jobTitle) appliesTo = jobTitle.title;

                        return (
                          <TableRow key={item.id}>
                            <TableCell className="font-medium">{item.name}</TableCell>
                            <TableCell><Badge variant={item.type === 'Earning' ? 'secondary' : 'outline'}>{dict.settings.dialogs[item.type.toLowerCase() as keyof typeof dict.settings.dialogs]}</Badge></TableCell>
                            <TableCell>{dict.settings.dialogs[item.calculationType.toLowerCase().replace(' ', '') as keyof typeof dict.settings.dialogs]}</TableCell>
                            <TableCell>{item.value}{item.calculationType.includes('Percentage') ? '%' : ` ${dict.common.sdg}`}</TableCell>
                            <TableCell>{appliesTo}</TableCell>
                            <TableCell className="text-right"><div className="flex justify-end"><Button variant="ghost" size="icon" onClick={() => handleEditRequest(item, 'payrollComponent')}><FilePenLine className="h-4 w-4" /></Button><Button variant="ghost" size="icon" onClick={() => handleDeleteRequest(item.id, item.name, 'payrollComponent')}><Trash2 className="h-4 w-4 text-destructive" /></Button></div></TableCell>
                          </TableRow>
                       )}) : <TableRow><TableCell colSpan={6} className="text-center h-24">{dict.settings.components.noItems}</TableCell></TableRow>}
                    </TableBody>
                 </Table>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="roles">
            <Card>
              <CardHeader className="flex flex-row items-start justify-between"><div className="space-y-1.5"><CardTitle>{dict.settings.roles.title}</CardTitle><CardDescription>{dict.settings.roles.description}</CardDescription></div><Button size="sm" onClick={() => openDialog('addRole')}>{dict.settings.roles.addRole}</Button></CardHeader>
              <CardContent className="space-y-4">
                {rolesLoading ? [...Array(3)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />) :
                  rolesData?.map(role => (
                    <div key={role.id} className="rounded-lg border p-4">
                        <div className="flex items-start justify-between"><h3 className="font-semibold text-lg">{role.name}</h3><div className="flex items-center -mt-2 -mr-2"><Button variant="ghost" size="icon" onClick={() => handleEditRequest(role, 'role')}><FilePenLine className="h-4 w-4" /></Button><Button variant="ghost" size="icon" onClick={() => handleDeleteRequest(role.id, role.name, 'role')}><Trash2 className="h-4 w-4 text-destructive" /></Button></div></div>
                      <div className="mt-2 flex flex-wrap gap-2">{role.permissions.map((p: string) => (<Badge key={p} variant="secondary">{availablePermissions.find(ap => ap.id === p)?.label || p}</Badge>))}</div>
                    </div>))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="backup">
            <Card>
              <CardHeader><CardTitle>{dict.settings.backup.title}</CardTitle><CardDescription>{dict.settings.backup.description}</CardDescription></CardHeader>
              <CardContent className="space-y-6">
                <div><h3 className="font-medium">{dict.settings.backup.manualBackup}</h3><p className="text-sm text-muted-foreground">{dict.settings.backup.manualDescription}</p><Button className="mt-2" onClick={handleBackupNow}>{dict.settings.backup.backupNow}</Button></div>
                <div><h3 className="font-medium">{dict.settings.backup.history}</h3><Card className="mt-2"><CardContent className="p-0"><Table><TableHeader><TableRow><TableHead>{dict.settings.backup.time}</TableHead><TableHead>{dict.settings.backup.status}</TableHead><TableHead>{dict.settings.backup.message}</TableHead></TableRow></TableHeader><TableBody>
                  {backupLogsLoading ? [...Array(3)].map((_, i) => (<TableRow key={i}><TableCell><Skeleton className="h-4 w-40" /></TableCell><TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell><TableCell><Skeleton className="h-4 w-64" /></TableCell></TableRow>)) :
                   backupLogsData && backupLogsData.length > 0 ? [...backupLogsData].sort((a, b) => (b.backupTime?.toDate()?.getTime() || 0) - (a.backupTime?.toDate()?.getTime() || 0)).map(log => (
                    <TableRow key={log.id}><TableCell>{log.backupTime?.toDate ? format(log.backupTime.toDate(), "yyyy-MM-dd 'at' hh:mm a") : 'Invalid Date'}</TableCell><TableCell><Badge variant={log.status === "Success" ? "secondary" : "destructive"}>{dict.common[log.status.toLowerCase() as keyof typeof dict.common]}</Badge></TableCell><TableCell>{log.message}</TableCell></TableRow>
                   )) : <TableRow><TableCell colSpan={3} className="text-center h-24">{dict.settings.backup.noLogs}</TableCell></TableRow>}
                </TableBody></Table></CardContent></Card></div>
              </CardContent>
            </Card>
          </TabsContent>

        </Tabs>
      </div>

      {/* Dialogs */}
      <Dialog open={dialogs.addDept} onOpenChange={(isOpen) => !isOpen && closeDialog('addDept')}><DialogContent><DialogHeader><DialogTitle>{dict.settings.dialogs.addDeptTitle}</DialogTitle></DialogHeader><DepartmentForm form={departmentForm} onSubmit={handleAddOrUpdate('add', 'department')} /></DialogContent></Dialog>
      <Dialog open={dialogs.editDept} onOpenChange={(isOpen) => !isOpen && closeDialog('editDept')}><DialogContent><DialogHeader><DialogTitle>{dict.settings.dialogs.editDeptTitle}</DialogTitle></DialogHeader><DepartmentForm form={editDepartmentForm} onSubmit={handleAddOrUpdate('update', 'department')} /></DialogContent></Dialog>
      <Dialog open={dialogs.addJobTitle} onOpenChange={(isOpen) => !isOpen && closeDialog('addJobTitle')}><DialogContent><DialogHeader><DialogTitle>{dict.settings.dialogs.addJobTitleTitle}</DialogTitle></DialogHeader><JobTitleForm form={jobTitleForm} onSubmit={handleAddOrUpdate('add', 'jobTitle')} /></DialogContent></Dialog>
      <Dialog open={dialogs.editJobTitle} onOpenChange={(isOpen) => !isOpen && closeDialog('editJobTitle')}><DialogContent><DialogHeader><DialogTitle>{dict.settings.dialogs.editJobTitleTitle}</DialogTitle></DialogHeader><JobTitleForm form={editJobTitleForm} onSubmit={handleAddOrUpdate('update', 'jobTitle')} /></DialogContent></Dialog>
      <Dialog open={dialogs.addSalaryGrade} onOpenChange={(isOpen) => !isOpen && closeDialog('addSalaryGrade')}><DialogContent><DialogHeader><DialogTitle>{dict.settings.dialogs.addSalaryGradeTitle}</DialogTitle></DialogHeader><SalaryGradeForm form={salaryGradeForm} onSubmit={handleAddOrUpdate('add', 'salaryGrade')} /></DialogContent></Dialog>
      <Dialog open={dialogs.editSalaryGrade} onOpenChange={(isOpen) => !isOpen && closeDialog('editSalaryGrade')}><DialogContent><DialogHeader><DialogTitle>{dict.settings.dialogs.editSalaryGradeTitle}</DialogTitle></DialogHeader><SalaryGradeForm form={editSalaryGradeForm} onSubmit={handleAddOrUpdate('update', 'salaryGrade')} /></DialogContent></Dialog>
      <Dialog open={dialogs.addRole} onOpenChange={(isOpen) => !isOpen && closeDialog('addRole')}><DialogContent className="sm:max-w-md"><DialogHeader><DialogTitle>{dict.settings.dialogs.addRoleTitle}</DialogTitle></DialogHeader><RoleForm form={roleForm} onSubmit={handleAddOrUpdate('add', 'role')} /></DialogContent></Dialog>
      <Dialog open={dialogs.editRole} onOpenChange={(isOpen) => !isOpen && closeDialog('editRole')}><DialogContent className="sm:max-w-md"><DialogHeader><DialogTitle>{dict.settings.dialogs.editRoleTitle}</DialogTitle></DialogHeader><RoleForm form={editRoleForm} onSubmit={handleAddOrUpdate('update', 'role')} /></DialogContent></Dialog>
      <Dialog open={dialogs.addPayrollComponent} onOpenChange={(isOpen) => !isOpen && closeDialog('addPayrollComponent')}><DialogContent className="sm:max-w-lg"><DialogHeader><DialogTitle>{dict.settings.dialogs.addPayrollItemTitle}</DialogTitle></DialogHeader><PayrollComponentForm form={payrollComponentForm} onSubmit={handleAddOrUpdate('add', 'payrollComponent')} departments={departmentsData || []} jobTitles={jobTitlesData || []} /></DialogContent></Dialog>
      <Dialog open={dialogs.editPayrollComponent} onOpenChange={(isOpen) => !isOpen && closeDialog('editPayrollComponent')}><DialogContent className="sm:max-w-lg"><DialogHeader><DialogTitle>{dict.settings.dialogs.editPayrollItemTitle}</DialogTitle></DialogHeader><PayrollComponentForm form={editPayrollComponentForm} onSubmit={handleAddOrUpdate('update', 'payrollComponent')} departments={departmentsData || []} jobTitles={jobTitlesData || []} /></DialogContent></Dialog>

      <AlertDialog open={dialogs.deleteConfirmation} onOpenChange={(isOpen) => !isOpen && closeDialog('deleteConfirmation')}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>{dict.common.areYouSure}</AlertDialogTitle><AlertDialogDescription>{dict.settings.dialogs.deleteDescription.replace('{name}', selectedItems.itemToDelete?.name || '')}</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel onClick={() => closeDialog('deleteConfirmation')}>{dict.common.cancel}</AlertDialogCancel><AlertDialogAction variant="destructive" onClick={handleConfirmDelete}>{dict.common.delete}</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

    
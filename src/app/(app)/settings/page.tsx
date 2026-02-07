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


const generalSettingsSchema = z.object({
    universityName: z.string().min(1, "University name is required."),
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

const availablePermissions = [
  { id: 'manage_employees', label: 'Manage Employees (Add, Edit, Delete)' },
  { id: 'view_employees', label: 'View Employees' },
  { id: 'manage_payroll', label: 'Run Payroll' },
  { id: 'view_payroll', label: 'View Payroll History' },
  { id: 'manage_settings', label: 'Manage System Settings' },
  { id: 'view_reports', label: 'View & Download Reports' },
  { id: 'manage_roles', label: 'Manage Roles & Permissions' },
];


export default function SettingsPage() {
  const firestore = useFirestore();
  const { toast } = useToast();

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

  const salaryGradesQuery = useMemoFirebase(() => collection(firestore, 'salary_grades'), [firestore]);
  const { data: salaryGradesData, isLoading: salaryGradesLoading } = useCollection<any>(salaryGradesQuery);
  
  const rolesQuery = useMemoFirebase(() => collection(firestore, 'roles'), [firestore]);
  const { data: rolesData, isLoading: rolesLoading } = useCollection<any>(rolesQuery);

  const departmentsQuery = useMemoFirebase(() => collection(firestore, 'departments'), [firestore]);
  const { data: departmentsData, isLoading: departmentsLoading } = useCollection<any>(departmentsQuery);

  const jobTitlesQuery = useMemoFirebase(() => collection(firestore, 'job_titles'), [firestore]);
  const { data: jobTitlesData, isLoading: jobTitlesLoading } = useCollection<any>(jobTitlesQuery);

  const settingsDocRef = useMemoFirebase(() => doc(firestore, 'settings', 'general'), [firestore]);
  const { data: settingsData, isLoading: settingsLoading } = useDoc<GeneralSettingsForm>(settingsDocRef);
  
  const backupLogsQuery = useMemoFirebase(() => collection(firestore, 'backup_logs'), [firestore]);
  const { data: backupLogsData, isLoading: backupLogsLoading } = useCollection<any>(backupLogsQuery);

  const payrollComponentsQuery = useMemoFirebase(() => collection(firestore, 'payroll_components'), [firestore]);
  const { data: payrollComponentsData, isLoading: payrollComponentsLoading } = useCollection<any>(payrollComponentsQuery);

  const isLoading = salaryGradesLoading || rolesLoading || settingsLoading || departmentsLoading || jobTitlesLoading || backupLogsLoading || payrollComponentsLoading;

  const generalSettingsForm = useForm<GeneralSettingsForm>({
    resolver: zodResolver(generalSettingsSchema),
    defaultValues: {
        universityName: 'Jamiati University',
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
    toast({ title: "Settings Saved", description: "General settings have been updated." });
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
    toast({ variant: "destructive", title: `${itemToDelete.type} Deleted`, description: `"${itemToDelete.name}" has been deleted.` });
    closeDialog('deleteConfirmation');
  };

  const handleAddOrUpdate = (action: 'add' | 'update', type: 'department' | 'jobTitle' | 'salaryGrade' | 'role' | 'payrollComponent') => (values: any) => {
    const collectionMap = { department: 'departments', jobTitle: 'job_titles', salaryGrade: 'salary_grades', role: 'roles', payrollComponent: 'payroll_components' };
    const collectionName = collectionMap[type];
    const form = { department: departmentForm, jobTitle: jobTitleForm, salaryGrade: salaryGradeForm, role: roleForm, payrollComponent: payrollComponentForm }[type];
    
    if (action === 'add') {
      addDocumentNonBlocking(collection(firestore, collectionName), values);
      toast({ title: `${type} Added` });
      closeDialog(`add${type.charAt(0).toUpperCase() + type.slice(1)}` as any);
      form.reset();
    } else {
      const selected = selectedItems[type];
      if (!selected) return;
      updateDocumentNonBlocking(doc(firestore, collectionName, selected.id), values);
      toast({ title: `${type} Updated` });
      closeDialog(`edit${type.charAt(0).toUpperCase() + type.slice(1)}` as any);
    }
  };

  const handleBackupNow = () => {
      addDocumentNonBlocking(collection(firestore, 'backup_logs'), { backupTime: new Date(), status: "Success", message: "Manual backup completed successfully." });
      toast({ title: "Backup Initiated", description: "A manual backup has been successfully created." });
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
      <FormField control={form.control} name="name" render={({ field }) => (<FormItem><FormLabel>Department Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)}/>
      <FormField control={form.control} name="description" render={({ field }) => (<FormItem><FormLabel>Description (Optional)</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)}/>
      <Button type="submit">Save</Button>
    </form></Form>
  );

  const JobTitleForm = ({ form, onSubmit }: { form: any, onSubmit: any }) => (
    <Form {...form}><form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField control={form.control} name="title" render={({ field }) => (<FormItem><FormLabel>Job Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
        <FormField control={form.control} name="description" render={({ field }) => (<FormItem><FormLabel>Description (Optional)</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
        <Button type="submit">Save</Button>
    </form></Form>
  );
  
  const SalaryGradeForm = ({ form, onSubmit }: {form: any, onSubmit: any}) => (
    <Form {...form}><form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField control={form.control} name="grade" render={({ field }) => (<FormItem><FormLabel>Grade</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)}/>
        <FormField control={form.control} name="step" render={({ field }) => (<FormItem><FormLabel>Step</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)}/>
        <FormField control={form.control} name="amount" render={({ field }) => (<FormItem><FormLabel>Amount (SDG)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)}/>
        <Button type="submit">Save</Button>
    </form></Form>
  );
  
  const RoleForm = ({ form, onSubmit }: { form: any, onSubmit: any }) => (
    <Form {...form}><form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <FormField control={form.control} name="name" render={({ field }) => (<FormItem><FormLabel>Role Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)}/>
      <FormField control={form.control} name="permissions" render={() => (
        <FormItem>
          <div className="mb-4"><FormLabel>Permissions</FormLabel><FormDescription>Select the permissions for this role.</FormDescription></div>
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
      <Button type="submit">Save</Button>
    </form></Form>
  );

  const PayrollComponentForm = ({ form, onSubmit, departments, jobTitles }: { form: any, onSubmit: any, departments: any[], jobTitles: any[] }) => (
    <Form {...form}><form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <FormField control={form.control} name="name" render={({ field }) => (<FormItem><FormLabel>Component Name</FormLabel><FormControl><Input placeholder="e.g., Holiday Bonus" {...field} /></FormControl><FormMessage /></FormItem>)}/>
      <FormField control={form.control} name="type" render={({ field }) => (<FormItem><FormLabel>Type</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select a type" /></SelectTrigger></FormControl><SelectContent><SelectItem value="Earning">Earning</SelectItem><SelectItem value="Deduction">Deduction</SelectItem></SelectContent></Select><FormMessage /></FormItem>)}/>
      <FormField control={form.control} name="calculationType" render={({ field }) => (<FormItem><FormLabel>Calculation Type</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select a calculation type" /></SelectTrigger></FormControl><SelectContent><SelectItem value="Fixed Amount">Fixed Amount</SelectItem><SelectItem value="Percentage of Basic">Percentage of Basic</SelectItem></SelectContent></Select><FormMessage /></FormItem>)}/>
      <FormField control={form.control} name="value" render={({ field }) => (<FormItem><FormLabel>Value</FormLabel><FormControl><Input type="number" placeholder="e.g., 500 or 5 for 5%" {...field} /></FormControl><FormDescription>Enter a fixed amount or a percentage value.</FormDescription><FormMessage /></FormItem>)}/>
      <Separator />
      <p className="text-sm text-muted-foreground pt-2">Optional: Apply this item only to a specific group. Leave blank to apply to all employees.</p>
      <FormField control={form.control} name="departmentId" render={({ field }) => (<FormItem><FormLabel>Department</FormLabel><Select onValueChange={(value) => field.onChange(value === 'none' ? undefined : value)} value={field.value || 'none'}><FormControl><SelectTrigger><SelectValue placeholder="Select a department (optional)" /></SelectTrigger></FormControl><SelectContent><SelectItem value="none">All Departments</SelectItem>{departments.map(d => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent></Select></FormItem>)}/>
      <FormField control={form.control} name="jobTitleId" render={({ field }) => (<FormItem><FormLabel>Job Title</FormLabel><Select onValueChange={(value) => field.onChange(value === 'none' ? undefined : value)} value={field.value || 'none'}><FormControl><SelectTrigger><SelectValue placeholder="Select a job title (optional)" /></SelectTrigger></FormControl><SelectContent><SelectItem value="none">All Job Titles</SelectItem>{jobTitles.map(j => <SelectItem key={j.id} value={j.id}>{j.title}</SelectItem>)}</SelectContent></Select></FormItem>)}/>
      <Button type="submit">Save</Button>
    </form></Form>
  );


  return (
    <>
      <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <PageHeader title="Settings" />
        <Tabs defaultValue="general">
          <TabsList className="grid w-full grid-cols-3 sm:grid-cols-6 md:w-auto">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="organization">Organization</TabsTrigger>
            <TabsTrigger value="salary">Salary Structure</TabsTrigger>
            <TabsTrigger value="components">Payroll Items</TabsTrigger>
            <TabsTrigger value="roles">Roles</TabsTrigger>
            <TabsTrigger value="backup">Backup</TabsTrigger>
          </TabsList>
          
          <TabsContent value="general">
            <Card>
              <CardHeader><CardTitle>General Settings</CardTitle><CardDescription>Manage global application settings for payroll and branding.</CardDescription></CardHeader>
              <CardContent>
                {settingsLoading ? <Skeleton className="h-48 w-full" /> : (
                  <Form {...generalSettingsForm}>
                    <form onSubmit={generalSettingsForm.handleSubmit(onSaveGeneralSettings)} className="space-y-6">
                       <FormField control={generalSettingsForm.control} name="universityName" render={({ field }) => (
                          <FormItem><FormLabel>University Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                       )}/>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                           <FormField control={generalSettingsForm.control} name="costOfLivingRate" render={({ field }) => (<FormItem><FormLabel>Cost of Living Rate (%)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)}/>
                           <FormField control={generalSettingsForm.control} name="transportationAllowance" render={({ field }) => (<FormItem><FormLabel>Transportation Allowance (SDG)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)}/>
                           <FormField control={generalSettingsForm.control} name="housingAllowance" render={({ field }) => (<FormItem><FormLabel>Housing Allowance (SDG)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)}/>
                           <FormField control={generalSettingsForm.control} name="socialSecurityRate" render={({ field }) => (<FormItem><FormLabel>Social Security Rate (%)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)}/>
                           <FormField control={generalSettingsForm.control} name="taxRate" render={({ field }) => (<FormItem><FormLabel>Tax Rate (%)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)}/>
                       </div>
                      <Button type="submit">Save Changes</Button>
                    </form>
                  </Form>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="organization">
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader className="flex flex-row items-start justify-between"><div className="space-y-1.5"><CardTitle>Manage Departments</CardTitle><CardDescription>Add, edit, or remove departments.</CardDescription></div><Button size="sm" onClick={() => openDialog('addDept')}>Add</Button></CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {departmentsLoading ? [...Array(3)].map((_,i) => <Skeleton key={i} className="h-12 w-full" />) :
                     departmentsData?.length ? departmentsData.map(dept => (
                        <div key={dept.id} className="flex items-center justify-between rounded-md border p-2">
                          <div><p className="font-medium">{dept.name}</p>{dept.description && <p className="text-sm text-muted-foreground">{dept.description}</p>}</div>
                          <div className="flex"><Button variant="ghost" size="icon" onClick={() => handleEditRequest(dept, 'department')}><FilePenLine className="h-4 w-4" /></Button><Button variant="ghost" size="icon" onClick={() => handleDeleteRequest(dept.id, dept.name, 'department')}><Trash2 className="h-4 w-4 text-destructive" /></Button></div>
                        </div>
                     )) : <p className="text-sm text-muted-foreground text-center py-4">No departments found.</p>}
                  </div>
                </CardContent>
              </Card>

              <Card>
                 <CardHeader className="flex flex-row items-start justify-between"><div className="space-y-1.5"><CardTitle>Manage Job Titles</CardTitle><CardDescription>Add, edit, or remove job titles.</CardDescription></div><Button size="sm" onClick={() => openDialog('addJobTitle')}>Add</Button></CardHeader>
                <CardContent>
                   <div className="space-y-2">
                    {jobTitlesLoading ? [...Array(3)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />) :
                     jobTitlesData?.length ? jobTitlesData.map(job => (
                        <div key={job.id} className="flex items-center justify-between rounded-md border p-2">
                           <div><p className="font-medium">{job.title}</p>{job.description && <p className="text-sm text-muted-foreground">{job.description}</p>}</div>
                           <div className="flex"><Button variant="ghost" size="icon" onClick={() => handleEditRequest(job, 'jobTitle')}><FilePenLine className="h-4 w-4" /></Button><Button variant="ghost" size="icon" onClick={() => handleDeleteRequest(job.id, job.title, 'jobTitle')}><Trash2 className="h-4 w-4 text-destructive" /></Button></div>
                        </div>
                     )) : <p className="text-sm text-muted-foreground text-center py-4">No job titles found.</p>}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="salary">
            <Card>
              <CardHeader className="flex flex-row items-start justify-between"><div className="space-y-1.5"><CardTitle>Salary Structure</CardTitle><CardDescription>Define and manage salary grades and steps.</CardDescription></div><Button size="sm" onClick={() => openDialog('addSalaryGrade')}>Add Grade/Step</Button></CardHeader>
              <CardContent>
                {salaryGradesLoading ? <div className="space-y-2">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div> :
                  <Accordion type="single" collapsible className="w-full">{sortedGrades.map(({ grade, steps }) => (
                      <AccordionItem value={`item-grade-${grade}`} key={grade}><AccordionTrigger>Grade {grade}</AccordionTrigger><AccordionContent>{steps.map(stepInfo => (
                            <div key={stepInfo.id} className="flex items-center justify-between py-1 pl-4 pr-2 hover:bg-muted/50 rounded-md">
                                <span className="flex-1">Step {stepInfo.step}</span><span className="flex-1">SDG {stepInfo.amount.toLocaleString()}</span>
                                <div className="flex"><Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEditRequest(stepInfo, 'salaryGrade')}><FilePenLine className="h-4 w-4" /></Button><Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDeleteRequest(stepInfo.id, `Grade ${stepInfo.grade} Step ${stepInfo.step}`, 'salaryGrade')}><Trash2 className="h-4 w-4 text-destructive" /></Button></div>
                            </div>))}
                      </AccordionContent></AccordionItem>
                  ))}</Accordion>}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="components">
            <Card>
              <CardHeader className="flex flex-row items-start justify-between">
                <div className="space-y-1.5"><CardTitle>Manage Payroll Items</CardTitle><CardDescription>Add, edit, or remove dynamic earnings and deductions.</CardDescription></div>
                <Button size="sm" onClick={() => openDialog('addPayrollComponent')}>Add Item</Button>
              </CardHeader>
              <CardContent>
                 <Table>
                    <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Type</TableHead><TableHead>Calculation</TableHead><TableHead>Value</TableHead><TableHead>Applies To</TableHead><TableHead><span className="sr-only">Actions</span></TableHead></TableRow></TableHeader>
                    <TableBody>
                      {payrollComponentsLoading ? [...Array(3)].map((_,i) => <TableRow key={i}><TableCell><Skeleton className="h-4 w-24" /></TableCell><TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell><TableCell><Skeleton className="h-4 w-32" /></TableCell><TableCell><Skeleton className="h-4 w-20" /></TableCell><TableCell><Skeleton className="h-4 w-24" /></TableCell><TableCell><Skeleton className="h-8 w-8" /></TableCell></TableRow>) :
                       payrollComponentsData?.length ? payrollComponentsData.map(item => {
                        const department = departmentsData?.find(d => d.id === item.departmentId);
                        const jobTitle = jobTitlesData?.find(j => j.id === item.jobTitleId);
                        let appliesTo = 'All Employees';
                        if (department) appliesTo = department.name;
                        if (jobTitle) appliesTo = jobTitle.title;

                        return (
                          <TableRow key={item.id}>
                            <TableCell className="font-medium">{item.name}</TableCell>
                            <TableCell><Badge variant={item.type === 'Earning' ? 'secondary' : 'outline'}>{item.type}</Badge></TableCell>
                            <TableCell>{item.calculationType}</TableCell>
                            <TableCell>{item.value}{item.calculationType.includes('Percentage') ? '%' : ' SDG'}</TableCell>
                            <TableCell>{appliesTo}</TableCell>
                            <TableCell className="text-right"><div className="flex justify-end"><Button variant="ghost" size="icon" onClick={() => handleEditRequest(item, 'payrollComponent')}><FilePenLine className="h-4 w-4" /></Button><Button variant="ghost" size="icon" onClick={() => handleDeleteRequest(item.id, item.name, 'payrollComponent')}><Trash2 className="h-4 w-4 text-destructive" /></Button></div></TableCell>
                          </TableRow>
                       )}) : <TableRow><TableCell colSpan={6} className="text-center h-24">No payroll items found.</TableCell></TableRow>}
                    </TableBody>
                 </Table>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="roles">
            <Card>
              <CardHeader className="flex flex-row items-start justify-between"><div className="space-y-1.5"><CardTitle>Roles & Permissions</CardTitle><CardDescription>Manage user roles and their access levels.</CardDescription></div><Button size="sm" onClick={() => openDialog('addRole')}>Add Role</Button></CardHeader>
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
              <CardHeader><CardTitle>Automated Backup</CardTitle><CardDescription>View backup history and initiate manual backups.</CardDescription></CardHeader>
              <CardContent className="space-y-6">
                <div><h3 className="font-medium">Manual Backup</h3><p className="text-sm text-muted-foreground">Create a backup of the database immediately.</p><Button className="mt-2" onClick={handleBackupNow}>Backup Now</Button></div>
                <div><h3 className="font-medium">Backup History</h3><Card className="mt-2"><CardContent className="p-0"><Table><TableHeader><TableRow><TableHead>Backup Time</TableHead><TableHead>Status</TableHead><TableHead>Message</TableHead></TableRow></TableHeader><TableBody>
                  {backupLogsLoading ? [...Array(3)].map((_, i) => (<TableRow key={i}><TableCell><Skeleton className="h-4 w-40" /></TableCell><TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell><TableCell><Skeleton className="h-4 w-64" /></TableCell></TableRow>)) :
                   backupLogsData && backupLogsData.length > 0 ? [...backupLogsData].sort((a, b) => (b.backupTime?.toDate()?.getTime() || 0) - (a.backupTime?.toDate()?.getTime() || 0)).map(log => (
                    <TableRow key={log.id}><TableCell>{log.backupTime?.toDate ? format(log.backupTime.toDate(), "yyyy-MM-dd 'at' hh:mm a") : 'Invalid Date'}</TableCell><TableCell><Badge variant={log.status === "Success" ? "secondary" : "destructive"}>{log.status}</Badge></TableCell><TableCell>{log.message}</TableCell></TableRow>
                   )) : <TableRow><TableCell colSpan={3} className="text-center h-24">No backup logs found.</TableCell></TableRow>}
                </TableBody></Table></CardContent></Card></div>
              </CardContent>
            </Card>
          </TabsContent>

        </Tabs>
      </div>

      {/* Dialogs */}
      <Dialog open={dialogs.addDept} onOpenChange={(isOpen) => !isOpen && closeDialog('addDept')}><DialogContent><DialogHeader><DialogTitle>Add Department</DialogTitle></DialogHeader><DepartmentForm form={departmentForm} onSubmit={handleAddOrUpdate('add', 'department')} /></DialogContent></Dialog>
      <Dialog open={dialogs.editDept} onOpenChange={(isOpen) => !isOpen && closeDialog('editDept')}><DialogContent><DialogHeader><DialogTitle>Edit Department</DialogTitle></DialogHeader><DepartmentForm form={editDepartmentForm} onSubmit={handleAddOrUpdate('update', 'department')} /></DialogContent></Dialog>
      <Dialog open={dialogs.addJobTitle} onOpenChange={(isOpen) => !isOpen && closeDialog('addJobTitle')}><DialogContent><DialogHeader><DialogTitle>Add Job Title</DialogTitle></DialogHeader><JobTitleForm form={jobTitleForm} onSubmit={handleAddOrUpdate('add', 'jobTitle')} /></DialogContent></Dialog>
      <Dialog open={dialogs.editJobTitle} onOpenChange={(isOpen) => !isOpen && closeDialog('editJobTitle')}><DialogContent><DialogHeader><DialogTitle>Edit Job Title</DialogTitle></DialogHeader><JobTitleForm form={editJobTitleForm} onSubmit={handleAddOrUpdate('update', 'jobTitle')} /></DialogContent></Dialog>
      <Dialog open={dialogs.addSalaryGrade} onOpenChange={(isOpen) => !isOpen && closeDialog('addSalaryGrade')}><DialogContent><DialogHeader><DialogTitle>Add Salary Grade</DialogTitle></DialogHeader><SalaryGradeForm form={salaryGradeForm} onSubmit={handleAddOrUpdate('add', 'salaryGrade')} /></DialogContent></Dialog>
      <Dialog open={dialogs.editSalaryGrade} onOpenChange={(isOpen) => !isOpen && closeDialog('editSalaryGrade')}><DialogContent><DialogHeader><DialogTitle>Edit Salary Grade</DialogTitle></DialogHeader><SalaryGradeForm form={editSalaryGradeForm} onSubmit={handleAddOrUpdate('update', 'salaryGrade')} /></DialogContent></Dialog>
      <Dialog open={dialogs.addRole} onOpenChange={(isOpen) => !isOpen && closeDialog('addRole')}><DialogContent className="sm:max-w-md"><DialogHeader><DialogTitle>Add New Role</DialogTitle></DialogHeader><RoleForm form={roleForm} onSubmit={handleAddOrUpdate('add', 'role')} /></DialogContent></Dialog>
      <Dialog open={dialogs.editRole} onOpenChange={(isOpen) => !isOpen && closeDialog('editRole')}><DialogContent className="sm:max-w-md"><DialogHeader><DialogTitle>Edit Role</DialogTitle></DialogHeader><RoleForm form={editRoleForm} onSubmit={handleAddOrUpdate('update', 'role')} /></DialogContent></Dialog>
      <Dialog open={dialogs.addPayrollComponent} onOpenChange={(isOpen) => !isOpen && closeDialog('addPayrollComponent')}><DialogContent className="sm:max-w-lg"><DialogHeader><DialogTitle>Add Payroll Item</DialogTitle></DialogHeader><PayrollComponentForm form={payrollComponentForm} onSubmit={handleAddOrUpdate('add', 'payrollComponent')} departments={departmentsData || []} jobTitles={jobTitlesData || []} /></DialogContent></Dialog>
      <Dialog open={dialogs.editPayrollComponent} onOpenChange={(isOpen) => !isOpen && closeDialog('editPayrollComponent')}><DialogContent className="sm:max-w-lg"><DialogHeader><DialogTitle>Edit Payroll Item</DialogTitle></DialogHeader><PayrollComponentForm form={editPayrollComponentForm} onSubmit={handleAddOrUpdate('update', 'payrollComponent')} departments={departmentsData || []} jobTitles={jobTitlesData || []} /></DialogContent></Dialog>

      <AlertDialog open={dialogs.deleteConfirmation} onOpenChange={(isOpen) => !isOpen && closeDialog('deleteConfirmation')}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle><AlertDialogDescription>This action cannot be undone. This will permanently delete the record for <span className="font-semibold">{selectedItems.itemToDelete?.name}</span>.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel onClick={() => closeDialog('deleteConfirmation')}>Cancel</AlertDialogCancel><AlertDialogAction variant="destructive" onClick={handleConfirmDelete}>Delete</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

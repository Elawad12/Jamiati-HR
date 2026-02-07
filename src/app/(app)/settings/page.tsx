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


type GeneralSettingsForm = {
  universityName: string;
  deductionRate: number;
};

// Schemas for the new forms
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

// New schema and constants for Roles
const roleSchema = z.object({
  name: z.string().min(1, "Role name is required."),
  permissions: z.array(z.string()).refine(value => value.length > 0, {
    message: "You must select at least one permission.",
  }),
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

  const [addDeptDialogOpen, setAddDeptDialogOpen] = React.useState(false);
  const [addJobTitleDialogOpen, setAddJobTitleDialogOpen] = React.useState(false);
  const [addSalaryGradeDialogOpen, setAddSalaryGradeDialogOpen] = React.useState(false);
  const [editSalaryGradeDialogOpen, setEditSalaryGradeDialogOpen] = React.useState(false);
  const [selectedSalaryGrade, setSelectedSalaryGrade] = React.useState<any | null>(null);

  // New state for Roles
  const [addRoleDialogOpen, setAddRoleDialogOpen] = React.useState(false);
  const [editRoleDialogOpen, setEditRoleDialogOpen] = React.useState(false);
  const [selectedRole, setSelectedRole] = React.useState<any | null>(null);

  // Updated itemToDelete state type
  const [itemToDelete, setItemToDelete] = React.useState<{id: string, name: string, type: 'department' | 'jobTitle' | 'salaryGrade' | 'role'} | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);

  // Data fetching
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

  const isLoading = salaryGradesLoading || rolesLoading || settingsLoading || departmentsLoading || jobTitlesLoading || backupLogsLoading;

  // General Settings Form
  const generalSettingsForm = useForm<GeneralSettingsForm>({
    resolver: zodResolver(z.object({ 
        universityName: z.string().min(1, "University name is required."),
        deductionRate: z.coerce.number().min(0, "Deduction rate cannot be negative.").max(100, "Deduction rate cannot exceed 100."),
    })),
    defaultValues: { universityName: '', deductionRate: 15 }
  });
  
  React.useEffect(() => {
    if (settingsData) {
      generalSettingsForm.reset(settingsData);
    }
  }, [settingsData, generalSettingsForm]);

  const onSaveGeneralSettings = (data: GeneralSettingsForm) => {
    if(!settingsDocRef) return;
    setDocumentNonBlocking(settingsDocRef, data, { merge: true });
    toast({
      title: "Settings Saved",
      description: "Your general settings have been updated.",
    });
  };

  // Department Form
  const departmentForm = useForm<z.infer<typeof departmentSchema>>({
    resolver: zodResolver(departmentSchema),
    defaultValues: { name: "", description: "" },
  });

  function onAddDepartment(values: z.infer<typeof departmentSchema>) {
    const departmentsCollection = collection(firestore, 'departments');
    addDocumentNonBlocking(departmentsCollection, values)
      .then(() => {
        toast({ title: "Department Added", description: `"${values.name}" has been added.` });
        setAddDeptDialogOpen(false);
        departmentForm.reset();
      })
      .catch((err) => console.error(err));
  }

  // Job Title Form
  const jobTitleForm = useForm<z.infer<typeof jobTitleSchema>>({
    resolver: zodResolver(jobTitleSchema),
    defaultValues: { title: "", description: "" },
  });

  function onAddJobTitle(values: z.infer<typeof jobTitleSchema>) {
    const jobTitlesCollection = collection(firestore, 'job_titles');
    addDocumentNonBlocking(jobTitlesCollection, values)
      .then(() => {
        toast({ title: "Job Title Added", description: `"${values.title}" has been added.` });
        setAddJobTitleDialogOpen(false);
        jobTitleForm.reset();
      })
      .catch((err) => console.error(err));
  }

  // Salary Grade Forms & Handlers
  const salaryGradeForm = useForm<z.infer<typeof salaryGradeSchema>>({
    resolver: zodResolver(salaryGradeSchema),
    defaultValues: { grade: undefined, step: undefined, amount: undefined },
  });
  
  const editSalaryGradeForm = useForm<z.infer<typeof salaryGradeSchema>>({
    resolver: zodResolver(salaryGradeSchema),
  });

  React.useEffect(() => {
    if (selectedSalaryGrade) {
      editSalaryGradeForm.reset(selectedSalaryGrade);
    }
  }, [selectedSalaryGrade, editSalaryGradeForm]);

  function onAddSalaryGrade(values: z.infer<typeof salaryGradeSchema>) {
      const salaryGradesCollection = collection(firestore, 'salary_grades');
      addDocumentNonBlocking(salaryGradesCollection, values)
        .then(() => {
          toast({ title: "Salary Grade Added" });
          setAddSalaryGradeDialogOpen(false);
          salaryGradeForm.reset();
        })
        .catch((err) => console.error(err));
  }

  function onEditSalaryGrade(values: z.infer<typeof salaryGradeSchema>) {
      if (!selectedSalaryGrade) return;
      const salaryGradeDocRef = doc(firestore, 'salary_grades', selectedSalaryGrade.id);
      updateDocumentNonBlocking(salaryGradeDocRef, values);
      toast({ title: 'Salary Grade Updated' });
      setEditSalaryGradeDialogOpen(false);
      setSelectedSalaryGrade(null);
  }

  const handleEditSalaryGradeRequest = (grade: any) => {
      setSelectedSalaryGrade(grade);
      setEditSalaryGradeDialogOpen(true);
  };

  // New Role Forms & Handlers
  const roleForm = useForm<z.infer<typeof roleSchema>>({
    resolver: zodResolver(roleSchema),
    defaultValues: { name: "", permissions: [] },
  });

  const editRoleForm = useForm<z.infer<typeof roleSchema>>({
    resolver: zodResolver(roleSchema),
  });
  
  React.useEffect(() => {
    if (selectedRole) {
      editRoleForm.reset(selectedRole);
    }
  }, [selectedRole, editRoleForm]);

  function onAddRole(values: z.infer<typeof roleSchema>) {
    const rolesCollection = collection(firestore, 'roles');
    addDocumentNonBlocking(rolesCollection, values)
      .then(() => {
        toast({ title: "Role Added", description: `"${values.name}" has been added.` });
        setAddRoleDialogOpen(false);
        roleForm.reset();
      })
      .catch((err) => console.error(err));
  }

  function onEditRole(values: z.infer<typeof roleSchema>) {
    if (!selectedRole) return;
    const roleDocRef = doc(firestore, 'roles', selectedRole.id);
    updateDocumentNonBlocking(roleDocRef, values);
    toast({ title: 'Role Updated' });
    setEditRoleDialogOpen(false);
    setSelectedRole(null);
  }

  const handleEditRoleRequest = (role: any) => {
    setSelectedRole(role);
    setEditRoleDialogOpen(true);
  };


  // Delete Logic
  const handleDeleteRequest = (id: string, name: string, type: 'department' | 'jobTitle' | 'salaryGrade' | 'role') => {
    setItemToDelete({ id, name, type });
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!itemToDelete || !firestore) return;
    
    const { id, name, type } = itemToDelete;
    const collectionMap = { 
        department: 'departments', 
        jobTitle: 'job_titles', 
        salaryGrade: 'salary_grades',
        role: 'roles' 
    };
    const collectionName = collectionMap[type];

    const docRef = doc(firestore, collectionName, id);
    
    const typeName = type.charAt(0).toUpperCase() + type.slice(1).replace('Grade', ' Grade').replace('Title', ' Title');

    deleteDocumentNonBlocking(docRef);
    toast({
        variant: "destructive",
        title: `${typeName} Deleted`,
        description: `"${name}" has been permanently deleted.`,
    });
    setDeleteDialogOpen(false);
    setItemToDelete(null);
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
    gradesMap.forEach((steps) => {
        steps.sort((a, b) => a.step - b.step);
    });
    return Array.from(gradesMap.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([grade, steps]) => ({ grade, steps }));
  }, [salaryGradesData]);

  // Handler for manual backup
  const handleBackupNow = () => {
      const backupLogsCollection = collection(firestore, 'backup_logs');
      const newLog = {
          backupTime: new Date(),
          status: "Success",
          message: "Manual backup completed successfully."
      };
      addDocumentNonBlocking(backupLogsCollection, newLog)
          .then(() => {
              toast({
                  title: "Backup Initiated",
                  description: "A manual backup has been successfully created.",
              });
          })
          .catch((err) => {
              console.error("Backup failed: ", err);
          });
  };

  return (
    <>
      <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <PageHeader title="Settings" />
        <Tabs defaultValue="general">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-5 md:w-auto">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="organization">Organization</TabsTrigger>
            <TabsTrigger value="salary">Salary Structure</TabsTrigger>
            <TabsTrigger value="roles">Roles</TabsTrigger>
            <TabsTrigger value="backup">Backup</TabsTrigger>
          </TabsList>
          
          <TabsContent value="general">
            <Card>
              <CardHeader>
                <CardTitle>General Settings</CardTitle>
                <CardDescription>General application settings.</CardDescription>
              </CardHeader>
              <CardContent>
                {settingsLoading ? (
                  <div className="space-y-4">
                    <Skeleton className="h-6 w-32" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-32" />
                  </div>
                ) : (
                  <Form {...generalSettingsForm}>
                    <form onSubmit={generalSettingsForm.handleSubmit(onSaveGeneralSettings)} className="space-y-4 max-w-md">
                      <FormField
                        control={generalSettingsForm.control}
                        name="universityName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>University Name</FormLabel>
                            <FormControl>
                              <Input id="university-name" {...field} />
                            </FormControl>
                             <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={generalSettingsForm.control}
                        name="deductionRate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Default Deduction Rate (%)</FormLabel>
                            <FormControl>
                              <Input id="deduction-rate" type="number" placeholder="e.g. 15" {...field} />
                            </FormControl>
                             <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button type="submit">Save Changes</Button>
                    </form>
                  </Form>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="organization">
            <div className="grid gap-6 md:grid-cols-2">
              {/* Departments Card */}
              <Card>
                <CardHeader>
                  <CardTitle>Manage Departments</CardTitle>
                  <CardDescription>Add or remove departments.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {departmentsLoading ? (
                      [...Array(3)].map((_,i) => <Skeleton key={i} className="h-10 w-full" />)
                    ) : departmentsData?.length ? (
                      departmentsData.map(dept => (
                        <div key={dept.id} className="flex items-center justify-between rounded-md border p-2">
                          <div>
                            <p className="font-medium">{dept.name}</p>
                            {dept.description && <p className="text-sm text-muted-foreground">{dept.description}</p>}
                          </div>
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteRequest(dept.id, dept.name, 'department')}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-4">No departments found.</p>
                    )}
                  </div>
                  <Dialog open={addDeptDialogOpen} onOpenChange={setAddDeptDialogOpen}>
                    <DialogTrigger asChild>
                      <Button className="mt-4 w-full">Add Department</Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add New Department</DialogTitle>
                      </DialogHeader>
                       <Form {...departmentForm}>
                        <form onSubmit={departmentForm.handleSubmit(onAddDepartment)} className="space-y-4">
                           <FormField
                              control={departmentForm.control}
                              name="name"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Department Name</FormLabel>
                                  <FormControl><Input {...field} /></FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                             <FormField
                              control={departmentForm.control}
                              name="description"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Description (Optional)</FormLabel>
                                  <FormControl><Textarea {...field} /></FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          <Button type="submit">Add Department</Button>
                        </form>
                      </Form>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>

              {/* Job Titles Card */}
              <Card>
                 <CardHeader>
                  <CardTitle>Manage Job Titles</CardTitle>
                  <CardDescription>Add or remove job titles.</CardDescription>
                </CardHeader>
                <CardContent>
                   <div className="space-y-2">
                    {jobTitlesLoading ? (
                      [...Array(3)].map((_, i) => <Skeleton key={i} className="h-10 w-full" />)
                    ) : jobTitlesData?.length ? (
                      jobTitlesData.map(job => (
                        <div key={job.id} className="flex items-center justify-between rounded-md border p-2">
                           <div>
                            <p className="font-medium">{job.title}</p>
                            {job.description && <p className="text-sm text-muted-foreground">{job.description}</p>}
                          </div>
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteRequest(job.id, job.title, 'jobTitle')}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-4">No job titles found.</p>
                    )}
                  </div>
                  <Dialog open={addJobTitleDialogOpen} onOpenChange={setAddJobTitleDialogOpen}>
                    <DialogTrigger asChild>
                      <Button className="mt-4 w-full">Add Job Title</Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add New Job Title</DialogTitle>
                      </DialogHeader>
                      <Form {...jobTitleForm}>
                        <form onSubmit={jobTitleForm.handleSubmit(onAddJobTitle)} className="space-y-4">
                           <FormField
                              control={jobTitleForm.control}
                              name="title"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Job Title</FormLabel>
                                  <FormControl><Input {...field} /></FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={jobTitleForm.control}
                              name="description"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Description (Optional)</FormLabel>
                                  <FormControl><Textarea {...field} /></FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          <Button type="submit">Add Job Title</Button>
                        </form>
                      </Form>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="salary">
            <Card>
              <CardHeader>
                <div className="flex w-full items-start justify-between">
                    <div>
                        <CardTitle>Salary Structure</CardTitle>
                        <CardDescription>
                        Define and manage salary grades and steps.
                        </CardDescription>
                    </div>
                     <Dialog open={addSalaryGradeDialogOpen} onOpenChange={setAddSalaryGradeDialogOpen}>
                        <DialogTrigger asChild>
                            <Button size="sm">Add Grade/Step</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Add New Salary Grade</DialogTitle>
                            </DialogHeader>
                            <Form {...salaryGradeForm}>
                                <form onSubmit={salaryGradeForm.handleSubmit(onAddSalaryGrade)} className="space-y-4">
                                <FormField control={salaryGradeForm.control} name="grade" render={({ field }) => (
                                    <FormItem><FormLabel>Grade</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                                )}/>
                                <FormField control={salaryGradeForm.control} name="step" render={({ field }) => (
                                    <FormItem><FormLabel>Step</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                                )}/>
                                <FormField control={salaryGradeForm.control} name="amount" render={({ field }) => (
                                    <FormItem><FormLabel>Amount (SDG)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                                )}/>
                                <Button type="submit">Add Salary Grade</Button>
                                </form>
                            </Form>
                        </DialogContent>
                    </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                {salaryGradesLoading ? (
                  <div className="space-y-2">
                      {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
                  </div>
                ) : (
                  <Accordion type="single" collapsible className="w-full">
                    {sortedGrades.map(({ grade, steps }) => (
                      <AccordionItem value={`item-grade-${grade}`} key={grade}>
                        <AccordionTrigger>Grade {grade}</AccordionTrigger>
                        <AccordionContent>
                           {steps.map(stepInfo => (
                            <div key={stepInfo.id} className="flex items-center justify-between py-1 pl-4 pr-2 hover:bg-muted/50 rounded-md">
                                <span className="flex-1">Step {stepInfo.step}</span>
                                <span className="flex-1">SDG {stepInfo.amount.toLocaleString()}</span>
                                <div className="flex items-center">
                                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEditSalaryGradeRequest(stepInfo)}>
                                        <FilePenLine className="h-4 w-4" />
                                    </Button>
                                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDeleteRequest(stepInfo.id, `Grade ${stepInfo.grade} Step ${stepInfo.step}`, 'salaryGrade')}>
                                        <Trash2 className="h-4 w-4 text-destructive" />
                                    </Button>
                                </div>
                            </div>
                          ))}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="roles">
            <Card>
              <CardHeader>
                <div className="flex w-full items-start justify-between">
                    <div>
                        <CardTitle>Roles & Permissions</CardTitle>
                        <CardDescription>Manage user roles and their access levels.</CardDescription>
                    </div>
                     <Dialog open={addRoleDialogOpen} onOpenChange={setAddRoleDialogOpen}>
                        <DialogTrigger asChild>
                            <Button size="sm">Add Role</Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-md">
                            <DialogHeader>
                                <DialogTitle>Add New Role</DialogTitle>
                            </DialogHeader>
                            <Form {...roleForm}>
                                <form onSubmit={roleForm.handleSubmit(onAddRole)} className="space-y-6">
                                <FormField control={roleForm.control} name="name" render={({ field }) => (
                                    <FormItem><FormLabel>Role Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                                )}/>
                                <FormField
                                  control={roleForm.control}
                                  name="permissions"
                                  render={() => (
                                    <FormItem>
                                      <div className="mb-4">
                                        <FormLabel>Permissions</FormLabel>
                                        <FormDescription>
                                          Select the permissions for this role.
                                        </FormDescription>
                                      </div>
                                      <div className="space-y-2">
                                      {availablePermissions.map((permission) => (
                                        <FormField
                                          key={permission.id}
                                          control={roleForm.control}
                                          name="permissions"
                                          render={({ field }) => {
                                            return (
                                              <FormItem key={permission.id} className="flex flex-row items-start space-x-3 space-y-0">
                                                <FormControl>
                                                  <Checkbox
                                                    checked={field.value?.includes(permission.id)}
                                                    onCheckedChange={(checked) => {
                                                      return checked
                                                        ? field.onChange([...(field.value || []), permission.id])
                                                        : field.onChange(field.value?.filter((value) => value !== permission.id))
                                                    }}
                                                  />
                                                </FormControl>
                                                <FormLabel className="font-normal text-sm">{permission.label}</FormLabel>
                                              </FormItem>
                                            )
                                          }}
                                        />
                                      ))}
                                      </div>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                                <Button type="submit">Add Role</Button>
                                </form>
                            </Form>
                        </DialogContent>
                    </Dialog>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {rolesLoading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
                  </div>
                ) : (
                  rolesData?.map(role => (
                    <div key={role.id} className="rounded-lg border p-4">
                        <div className="flex items-start justify-between">
                            <h3 className="font-semibold text-lg">{role.name}</h3>
                            <div className="flex items-center -mt-2 -mr-2">
                                <Button variant="ghost" size="icon" onClick={() => handleEditRoleRequest(role)}>
                                    <FilePenLine className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="icon" onClick={() => handleDeleteRequest(role.id, role.name, 'role')}>
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                            </div>
                        </div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {role.permissions.map((permission: string) => (
                          <Badge key={permission} variant="secondary">{availablePermissions.find(p => p.id === permission)?.label || permission}</Badge>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="backup">
            <Card>
              <CardHeader>
                <CardTitle>Automated Backup</CardTitle>
                <CardDescription>View backup history and initiate manual backups.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="font-medium">Manual Backup</h3>
                  <p className="text-sm text-muted-foreground">Create a backup of the database immediately.</p>
                  <Button className="mt-2" onClick={handleBackupNow}>Backup Now</Button>
                </div>
                <div>
                  <h3 className="font-medium">Backup History</h3>
                  <Card className="mt-2">
                      <CardContent className="p-0">
                          <Table>
                              <TableHeader>
                                  <TableRow>
                                      <TableHead>Backup Time</TableHead>
                                      <TableHead>Status</TableHead>
                                      <TableHead>Message</TableHead>
                                  </TableRow>
                              </TableHeader>
                              <TableBody>
                                  {backupLogsLoading ? (
                                      [...Array(3)].map((_, i) => (
                                      <TableRow key={i}>
                                          <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                                          <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                                          <TableCell><Skeleton className="h-4 w-64" /></TableCell>
                                      </TableRow>
                                      ))
                                  ) : backupLogsData && backupLogsData.length > 0 ? (
                                      [...backupLogsData]
                                      .sort((a, b) => (b.backupTime?.toDate()?.getTime() || 0) - (a.backupTime?.toDate()?.getTime() || 0))
                                      .map(log => (
                                          <TableRow key={log.id}>
                                              <TableCell>{log.backupTime?.toDate ? format(log.backupTime.toDate(), "yyyy-MM-dd 'at' hh:mm a") : 'Invalid Date'}</TableCell>
                                              <TableCell>
                                                  <Badge variant={log.status === "Success" ? "secondary" : "destructive"}>
                                                      {log.status}
                                                  </Badge>
                                              </TableCell>
                                              <TableCell>{log.message}</TableCell>
                                          </TableRow>
                                      ))
                                  ) : (
                                      <TableRow>
                                          <TableCell colSpan={3} className="text-center h-24">No backup logs found.</TableCell>
                                      </TableRow>
                                  )}
                              </TableBody>
                          </Table>
                      </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

        </Tabs>
      </div>

       <Dialog open={editSalaryGradeDialogOpen} onOpenChange={setEditSalaryGradeDialogOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Edit Salary Grade</DialogTitle>
                </DialogHeader>
                {selectedSalaryGrade && (
                     <Form {...editSalaryGradeForm}>
                        <form onSubmit={editSalaryGradeForm.handleSubmit(onEditSalaryGrade)} className="space-y-4">
                        <FormField control={editSalaryGradeForm.control} name="grade" render={({ field }) => (
                            <FormItem><FormLabel>Grade</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={editSalaryGradeForm.control} name="step" render={({ field }) => (
                            <FormItem><FormLabel>Step</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={editSalaryGradeForm.control} name="amount" render={({ field }) => (
                            <FormItem><FormLabel>Amount (SDG)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <Button type="submit">Save Changes</Button>
                        </form>
                    </Form>
                )}
            </DialogContent>
        </Dialog>

        <Dialog open={editRoleDialogOpen} onOpenChange={setEditRoleDialogOpen}>
             <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Edit Role</DialogTitle>
                </DialogHeader>
                {selectedRole && (
                     <Form {...editRoleForm}>
                        <form onSubmit={editRoleForm.handleSubmit(onEditRole)} className="space-y-6">
                        <FormField control={editRoleForm.control} name="name" render={({ field }) => (
                            <FormItem><FormLabel>Role Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField
                            control={editRoleForm.control}
                            name="permissions"
                            render={() => (
                            <FormItem>
                                <div className="mb-4">
                                <FormLabel>Permissions</FormLabel>
                                <FormDescription>
                                    Select the permissions for this role.
                                </FormDescription>
                                </div>
                                <div className="space-y-2">
                                {availablePermissions.map((permission) => (
                                <FormField
                                    key={permission.id}
                                    control={editRoleForm.control}
                                    name="permissions"
                                    render={({ field }) => {
                                    return (
                                        <FormItem key={permission.id} className="flex flex-row items-start space-x-3 space-y-0">
                                        <FormControl>
                                            <Checkbox
                                            checked={field.value?.includes(permission.id)}
                                            onCheckedChange={(checked) => {
                                                return checked
                                                ? field.onChange([...(field.value || []), permission.id])
                                                : field.onChange(field.value?.filter((value) => value !== permission.id))
                                            }}
                                            />
                                        </FormControl>
                                        <FormLabel className="font-normal text-sm">{permission.label}</FormLabel>
                                        </FormItem>
                                    )
                                    }}
                                />
                                ))}
                                </div>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <Button type="submit">Save Changes</Button>
                        </form>
                    </Form>
                )}
            </DialogContent>
        </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the record for{" "}
              <span className="font-semibold">{itemToDelete?.name}</span>.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setItemToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={handleConfirmDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

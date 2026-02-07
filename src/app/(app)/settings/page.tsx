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
import { useCollection, useDoc, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, doc } from "firebase/firestore";
import React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useForm, Controller } from 'react-hook-form';
import { setDocumentNonBlocking, addDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';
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
import { Trash2 } from "lucide-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import * as z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Textarea } from "@/components/ui/textarea";


type GeneralSettingsForm = {
  universityName: string;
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


export default function SettingsPage() {
  const firestore = useFirestore();
  const { toast } = useToast();

  const [addDeptDialogOpen, setAddDeptDialogOpen] = React.useState(false);
  const [addJobTitleDialogOpen, setAddJobTitleDialogOpen] = React.useState(false);
  const [itemToDelete, setItemToDelete] = React.useState<{id: string, name: string, type: 'department' | 'jobTitle'} | null>(null);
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
  
  const isLoading = salaryGradesLoading || rolesLoading || settingsLoading || departmentsLoading || jobTitlesLoading;

  // General Settings Form
  const generalSettingsForm = useForm<GeneralSettingsForm>({
    resolver: zodResolver(z.object({ universityName: z.string().min(1, "University name is required.") })),
    defaultValues: { universityName: '' }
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


  // Delete Logic
  const handleDeleteRequest = (id: string, name: string, type: 'department' | 'jobTitle') => {
    setItemToDelete({ id, name, type });
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!itemToDelete || !firestore) return;
    
    const { id, name, type } = itemToDelete;
    const docRef = doc(firestore, type === 'department' ? 'departments' : 'job_titles', id);
    
    deleteDocumentNonBlocking(docRef);
    toast({
        variant: "destructive",
        title: `${type === 'department' ? 'Department' : 'Job Title'} Deleted`,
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
                    <form onSubmit={generalSettingsForm.handleSubmit(onSaveGeneralSettings)} className="space-y-4">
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
                <CardTitle>Salary Structure</CardTitle>
                <CardDescription>
                  Define and manage salary grades and steps according to the Sudanese system.
                </CardDescription>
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
                            <div key={stepInfo.id} className="flex justify-between py-1">
                              <span>Step {stepInfo.step}</span>
                              <span>SDG {stepInfo.amount.toLocaleString()}</span>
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
                <CardTitle>Roles & Permissions</CardTitle>
                <CardDescription>Manage user roles and their access levels.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {rolesLoading ? (
                  <div className="space-y-4">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                ) : (
                  rolesData?.map(role => (
                    <div key={role.id} className="rounded-lg border p-4">
                      <h3 className="font-semibold">{role.name}</h3>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {role.permissions.map((permission: string) => (
                          <Badge key={permission} variant="secondary">{permission}</Badge>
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
                <CardDescription>Configure the automated backup system.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-medium">Backup Schedule</h3>
                  <p className="text-sm text-muted-foreground">The system is configured to create backups automatically.</p>
                  <p className="mt-2 text-lg font-semibold">Every day at 12:00 AM & 12:00 PM</p>
                </div>
                <div>
                  <h3 className="font-medium">Manual Backup</h3>
                  <p className="text-sm text-muted-foreground">Create a backup of the database immediately.</p>
                  <Button className="mt-2">Backup Now</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

        </Tabs>
      </div>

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

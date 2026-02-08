"use client";

import {
  MoreHorizontal,
  PlusCircle,
  Search,
  Trash2,
} from "lucide-react";
import React from "react";
import * as z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/page-header";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { useCollection, useFirestore, useMemoFirebase, updateDocumentNonBlocking, deleteDocumentNonBlocking, useUser } from "@/firebase";
import { collection, doc } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AddEmployeeForm } from "@/components/add-employee-form";
import { EditEmployeeForm } from "@/components/edit-employee-form";
import { useRouter, useParams } from "next/navigation";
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
import { useToast } from "@/hooks/use-toast";
import { useDictionary, useLang } from "@/components/dictionary-provider";
import { Locale } from "@/i18n-config";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";


const deactivateSchema = z.object({
  terminationDate: z.date({ required_error: 'Termination date is required.' }),
  terminationReason: z.string().min(1, 'Termination reason is required.'),
});


export default function EmployeesPage() {
  const params = useParams();
  const lang = params.lang as Locale;
  const dict = useDictionary();
  const langHook = useLang();
  const [addDialogOpen, setAddDialogOpen] = React.useState(false);
  const [editDialogOpen, setEditDialogOpen] = React.useState(false);
  const [activationDialogOpen, setActivationDialogOpen] = React.useState(false);
  const [deactivateDialogOpen, setDeactivateDialogOpen] = React.useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [selectedEmployee, setSelectedEmployee] = React.useState<any | null>(null);
  const [employeeToActivate, setEmployeeToActivate] = React.useState<any | null>(null);
  const [employeeToDeactivate, setEmployeeToDeactivate] = React.useState<any | null>(null);
  const [employeeToDelete, setEmployeeToDelete] = React.useState<any | null>(null);
  const [searchTerm, setSearchTerm] = React.useState("");
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const { isUserLoading } = useUser();

  const employeesQuery = useMemoFirebase(() => isUserLoading ? null : collection(firestore, 'employees'), [firestore, isUserLoading]);
  const { data: employeesData, isLoading: employeesLoading } = useCollection<any>(employeesQuery);

  const departmentsQuery = useMemoFirebase(() => isUserLoading ? null : collection(firestore, 'departments'), [firestore, isUserLoading]);
  const { data: departmentsData, isLoading: departmentsLoading } = useCollection<any>(departmentsQuery);

  const jobTitlesQuery = useMemoFirebase(() => isUserLoading ? null : collection(firestore, 'job_titles'), [firestore, isUserLoading]);
  const { data: jobTitlesData, isLoading: jobTitlesLoading } = useCollection<any>(jobTitlesQuery);

  const salaryGradesQuery = useMemoFirebase(() => isUserLoading ? null : collection(firestore, 'salary_grades'), [firestore, isUserLoading]);
  const { data: salaryGradesData, isLoading: salaryGradesLoading } = useCollection<any>(salaryGradesQuery);

  const isLoading = isUserLoading || employeesLoading || departmentsLoading || jobTitlesLoading || salaryGradesLoading;
  
  const handleActivationRequest = (employee: any) => {
    setEmployeeToActivate(employee);
    setActivationDialogOpen(true);
  };
  
  const handleDeactivationRequest = (employee: any) => {
    setEmployeeToDeactivate(employee);
    setDeactivateDialogOpen(true);
  };

  const handleConfirmActivate = () => {
    if (!employeeToActivate || !firestore) return;
    const employeeDocRef = doc(firestore, 'employees', employeeToActivate.id);
    updateDocumentNonBlocking(employeeDocRef, { status: 'Active' });
    toast({
        title: dict.employees.toasts.statusActivated,
        description: dict.employees.toasts.statusActivatedDescription.replace('{employeeName}', employeeToActivate.name),
    });
    setActivationDialogOpen(false);
    setEmployeeToActivate(null);
  };

  const deactivateForm = useForm<z.infer<typeof deactivateSchema>>({
    resolver: zodResolver(deactivateSchema),
    defaultValues: { terminationReason: '' }
  });

  function handleConfirmDeactivate(values: z.infer<typeof deactivateSchema>) {
    if (!employeeToDeactivate || !firestore) return;
    const employeeDocRef = doc(firestore, 'employees', employeeToDeactivate.id);
    updateDocumentNonBlocking(employeeDocRef, { 
      status: 'Inactive',
      terminationDate: values.terminationDate,
      terminationReason: values.terminationReason,
    });
    toast({
        title: dict.employees.toasts.statusDeactivated,
        description: dict.employees.toasts.statusDeactivatedDescription.replace('{employeeName}', employeeToDeactivate.name),
    });
    setDeactivateDialogOpen(false);
    setEmployeeToDeactivate(null);
    deactivateForm.reset();
  }


  const handleEdit = (employee: any) => {
    setSelectedEmployee(employee);
    setEditDialogOpen(true);
  };
  
  const handleDeleteRequest = (employee: any) => {
    setEmployeeToDelete(employee);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!employeeToDelete || !firestore) return;
    const employeeDocRef = doc(firestore, 'employees', employeeToDelete.id);
    deleteDocumentNonBlocking(employeeDocRef);
    toast({
        variant: "destructive",
        title: dict.employees.toasts.employeeDeleted,
        description: dict.employees.toasts.employeeDeletedDescription.replace('{employeeName}', employeeToDelete.name),
    });
    setDeleteDialogOpen(false);
    setEmployeeToDelete(null);
  };

  const handleViewProfile = (employeeId: string) => {
    router.push(`/${lang}/employees/${employeeId}`);
  };

  const employees = React.useMemo(() => {
    if (!employeesData || !departmentsData || !jobTitlesData) {
        return [];
    }
    const allEmployees = employeesData.map(emp => {
        const department = departmentsData.find(d => d.id === emp.departmentId);
        const jobTitle = jobTitlesData.find(j => j.id === emp.jobTitleId);

        const avatarIndex = emp.id ? (emp.id.charCodeAt(emp.id.length - 1) % 5) + 1 : 1;
        const avatarId = `emp-avatar-${avatarIndex}`;
        const avatarPlaceholder = PlaceHolderImages.find(p => p.id === avatarId);

        return {
            ...emp,
            name: [emp.firstName, emp.middleName, emp.thirdName, emp.lastName].filter(Boolean).join(' '),
            department: department?.name || emp.departmentId,
            title: jobTitle?.title || emp.jobTitleId,
            status: emp.status || 'Active',
            avatarUrl: avatarPlaceholder?.imageUrl,
            avatarHint: avatarPlaceholder?.imageHint,
        };
    });

    if (!searchTerm) {
        return allEmployees;
    }

    return allEmployees.filter(employee => 
        employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        employee.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

  }, [employeesData, departmentsData, jobTitlesData, searchTerm]);

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <PageHeader title={dict.employees.title}>
        <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" /> {dict.employees.addEmployee}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-4xl">
            <DialogHeader>
              <DialogTitle>{dict.employees.dialogs.addTitle}</DialogTitle>
              <DialogDescription>
                  {dict.employees.dialogs.addDescription}
              </DialogDescription>
            </DialogHeader>
            <AddEmployeeForm 
              departments={departmentsData || []}
              jobTitles={jobTitlesData || []}
              salaryGrades={salaryGradesData || []}
              onSuccess={() => setAddDialogOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </PageHeader>
      <Card>
        <CardHeader>
          <CardTitle>{dict.employees.manageTitle}</CardTitle>
          <CardDescription>
            {dict.employees.manageDescription}
          </CardDescription>
          <div className="relative mt-4">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder={dict.employees.searchPlaceholder}
              className="w-full rounded-lg bg-background pl-8 md:w-1/3"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{dict.employees.table.name}</TableHead>
                <TableHead className="hidden md:table-cell">{dict.employees.table.department}</TableHead>
                <TableHead className="hidden md:table-cell">{dict.employees.table.jobTitle}</TableHead>
                <TableHead>{dict.employees.table.status}</TableHead>
                <TableHead>
                  <span className="sr-only">{dict.common.actions}</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Skeleton className="h-9 w-9 rounded-full" />
                        <div className="grid gap-1">
                          <Skeleton className="h-4 w-24" />
                          <Skeleton className="h-3 w-32" />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-20" /></TableCell>
                    <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-16 rounded-full" /></TableCell>
                    <TableCell>
                      <div className="flex justify-end">
                        <Skeleton className="h-8 w-8" />
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : employees.length > 0 ? (
                employees.map((employee) => (
                  <TableRow key={employee.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9">
                          <AvatarImage src={employee.avatarUrl} alt={employee.name} data-ai-hint={employee.avatarHint} />
                          <AvatarFallback>{employee.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="grid gap-0.5">
                          <p className="font-medium">{employee.name}</p>
                          <p className="text-sm text-muted-foreground">{employee.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">{employee.department}</TableCell>
                    <TableCell className="hidden md:table-cell">{employee.title}</TableCell>
                    <TableCell>
                      <Badge variant={employee.status === "Active" ? "secondary" : "outline"}>
                        {employee.status === "Active" ? dict.dashboard.active : dict.dashboard.inactive}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button aria-haspopup="true" size="icon" variant="ghost">
                              <MoreHorizontal className="h-4 w-4" />
                              <span className="sr-only">Toggle menu</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>{dict.employees.actions.label}</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => handleViewProfile(employee.id)}>{dict.employees.actions.viewProfile}</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleEdit(employee)}>{dict.common.edit}</DropdownMenuItem>
                            <DropdownMenuItem 
                                onClick={() => employee.status === 'Active' ? handleDeactivationRequest(employee) : handleActivationRequest(employee)}>
                              {employee.status === 'Active' ? dict.employees.actions.deactivate : dict.employees.actions.activate}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                             <DropdownMenuItem className="text-destructive" onClick={() => handleDeleteRequest(employee)}>
                                <Trash2 className="mr-2 h-4 w-4" />
                                {dict.common.delete}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center">
                    {dict.employees.manageDescription}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <DialogContent className="sm:max-w-4xl">
            <DialogHeader>
              <DialogTitle>{dict.employees.dialogs.editTitle}</DialogTitle>
              <DialogDescription>
                  {dict.employees.dialogs.editDescription}
              </DialogDescription>
            </DialogHeader>
            {selectedEmployee && (
              <EditEmployeeForm 
                employee={selectedEmployee}
                departments={departmentsData || []}
                jobTitles={jobTitlesData || []}
                salaryGrades={salaryGradesData || []}
                onSuccess={() => setEditDialogOpen(false)}
              />
            )}
          </DialogContent>
        </Dialog>

        <AlertDialog open={activationDialogOpen} onOpenChange={setActivationDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{dict.employees.dialogs.activationTitle}</AlertDialogTitle>
              <AlertDialogDescription>
                {dict.employees.dialogs.activationDescription.replace('{employeeName}', employeeToActivate?.name)}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setEmployeeToActivate(null)}>{dict.common.cancel}</AlertDialogCancel>
              <AlertDialogAction onClick={handleConfirmActivate}>{dict.common.confirm}</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Dialog open={deactivateDialogOpen} onOpenChange={setDeactivateDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{dict.employees.dialogs.deactivateTitle.replace('{employeeName}', employeeToDeactivate?.name || '')}</DialogTitle>
              <DialogDescription>{dict.employees.dialogs.deactivateDescription}</DialogDescription>
            </DialogHeader>
            <Form {...deactivateForm}>
              <form onSubmit={deactivateForm.handleSubmit(handleConfirmDeactivate)} className="space-y-4">
                <FormField
                    control={deactivateForm.control}
                    name="terminationDate"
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
                        
                        const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);
                        const months = Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1), label: new Date(2000, i).toLocaleString(langHook, { month: 'long' }) }));
                        const days = Array.from({ length: 31 }, (_, i) => String(i + 1));

                        return (
                            <FormItem className="flex flex-col">
                                <FormLabel>{dict.employees.dialogs.terminationDate}</FormLabel>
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
                <FormField control={deactivateForm.control} name="terminationReason" render={({ field }) => (
                    <FormItem>
                        <FormLabel>{dict.employees.dialogs.terminationReason}</FormLabel>
                        <FormControl><Textarea {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )} />
                <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setDeactivateDialogOpen(false)}>{dict.common.cancel}</Button>
                    <Button type="submit">{dict.common.confirm}</Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{dict.employees.dialogs.deleteTitle}</AlertDialogTitle>
              <AlertDialogDescription>
               {dict.employees.dialogs.deleteDescription.replace('{employeeName}', employeeToDelete?.name)}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setEmployeeToDelete(null)}>{dict.common.cancel}</AlertDialogCancel>
              <AlertDialogAction variant="destructive" onClick={handleConfirmDelete}>{dict.common.delete}</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
    </div>
  );
}

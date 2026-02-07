"use client";

import { PlusCircle } from "lucide-react";
import React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/page-header";
import { useCollection, useFirestore, useMemoFirebase, useDoc, errorEmitter, FirestorePermissionError } from "@/firebase";
import { collection, doc, getDocs, query, where } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from 'date-fns';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";


export default function PayrollPage() {
  const firestore = useFirestore();
  const { toast } = useToast();

  const payrollsQuery = useMemoFirebase(() => collection(firestore, 'payrolls'), [firestore]);
  const { data: payrollsData, isLoading: payrollsLoading } = useCollection<any>(payrollsQuery);

  const employeesQuery = useMemoFirebase(() => collection(firestore, 'employees'), [firestore]);
  const { data: employeesData, isLoading: employeesLoading } = useCollection<any>(employeesQuery);

  const salaryGradesQuery = useMemoFirebase(() => collection(firestore, 'salary_grades'), [firestore]);
  const { data: salaryGradesData, isLoading: salaryGradesLoading } = useCollection<any>(salaryGradesQuery);
  
  const settingsDocRef = useMemoFirebase(() => doc(firestore, 'settings', 'general'), [firestore]);
  const { data: settingsData, isLoading: settingsLoading } = useDoc<any>(settingsDocRef);

  const isLoading = payrollsLoading || employeesLoading || salaryGradesLoading || settingsLoading;

  const { lastPayroll, nextPayrollDate, payrollHistory } = React.useMemo(() => {
    if (!payrollsData) {
      return { lastPayroll: null, nextPayrollDate: "N/A", payrollHistory: [] };
    }

    const sortedPayrolls = [...payrollsData]
      .sort((a, b) => {
        const dateA = a.paymentDate?.toDate ? a.paymentDate.toDate() : new Date(a.paymentDate);
        const dateB = b.paymentDate?.toDate ? b.paymentDate.toDate() : new Date(b.paymentDate);
        return dateB.getTime() - dateA.getTime();
      });

    const lastPayroll = sortedPayrolls[0] || null;
    
    let nextPayrollDate = "N/A";
    if(lastPayroll) {
        const lastDate = lastPayroll.paymentDate.toDate ? lastPayroll.paymentDate.toDate() : new Date(lastPayroll.paymentDate);
        const nextDate = new Date(lastDate.setMonth(lastDate.getMonth() + 1));
        nextPayrollDate = format(nextDate, "MMMM dd, yyyy");
    }

    const payrollHistory = sortedPayrolls.map(run => ({
      ...run,
      id: run.id,
      period: format(run.paymentDate.toDate ? run.paymentDate.toDate() : new Date(run.paymentDate), "MMMM yyyy"),
      runDate: format(run.paymentDate.toDate ? run.paymentDate.toDate() : new Date(run.paymentDate), "yyyy-MM-dd"),
      grossSalary: run.grossSalary.toLocaleString(),
      deductions: run.deductions.toLocaleString(),
      netSalary: run.netSalary.toLocaleString(),
      status: "Paid" // Assuming all historical records are 'Paid'
    }));

    return { lastPayroll, nextPayrollDate, payrollHistory };

  }, [payrollsData]);

  const lastPayrollPeriod = lastPayroll ? format(lastPayroll.paymentDate.toDate ? lastPayroll.paymentDate.toDate() : new Date(lastPayroll.paymentDate), "MMMM yyyy") : "N/A";

  const handleRunPayroll = async () => {
    if (!employeesData || !salaryGradesData || !settingsData || !firestore) {
      toast({
        variant: "destructive",
        title: "Error running payroll",
        description: "Could not load required application data.",
      });
      return;
    }

    try {
        const currentDate = new Date();
        const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
        const lastDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

        const attendanceQuery = query(collection(firestore, 'attendances'),
            where('date', '>=', format(firstDayOfMonth, 'yyyy-MM-dd')),
            where('date', '<=', format(lastDayOfMonth, 'yyyy-MM-dd')),
        );
        
        const attendanceSnapshot = await getDocs(attendanceQuery);
        const monthAttendances = attendanceSnapshot.docs.map(d => d.data());

        let totalBaseSalary = 0;
        let totalAbsenceDeductions = 0;
        const activeEmployees = employeesData.filter(e => e.status === 'Active');

        for (const emp of activeEmployees) {
            const grade = salaryGradesData.find(g => g.id === emp.salaryGradeId);
            if (!grade) continue;

            const monthlySalary = grade.amount;
            totalBaseSalary += monthlySalary;
            const dailySalary = monthlySalary / 30; // Simplified daily rate

            const employeeAbsences = monthAttendances.filter(
                att => att.employeeId === emp.id && att.status === 'Absent'
            ).length;
            
            totalAbsenceDeductions += (employeeAbsences * dailySalary);
        }
        
        const grossSalary = totalBaseSalary;
        const standardDeductionRate = settingsData.deductionRate || 0;
        const standardDeductions = grossSalary * (standardDeductionRate / 100);

        const totalDeductions = standardDeductions + totalAbsenceDeductions;
        const netSalary = grossSalary - totalDeductions;
        const employeeCount = activeEmployees.length;

        const newPayrollRun = {
          paymentDate: new Date(),
          grossSalary: grossSalary,
          deductions: totalDeductions,
          netSalary: netSalary,
          employeeCount: employeeCount,
        };

        const payrollsCollection = collection(firestore, 'payrolls');
        await addDocumentNonBlocking(payrollsCollection, newPayrollRun);

        toast({
          title: "Payroll Run Successful",
          description: `Payroll has been processed for ${employeeCount} employees.`,
        });
    } catch (error: any) {
         console.error("Error running payroll during attendance read: ", error);
         const contextualError = new FirestorePermissionError({
            operation: 'list',
            path: 'attendances',
         });
         errorEmitter.emit('permission-error', contextualError);
         toast({
             variant: "destructive",
             title: "Payroll Run Failed",
             description: "Could not read attendance data. Please check permissions.",
         });
    }
  };


  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <PageHeader title="Payroll">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" /> Run New Payroll
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure you want to run payroll?</AlertDialogTitle>
              <AlertDialogDescription>
                This will calculate and finalize the payroll for all active employees for the current period, automatically accounting for any recorded absences. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleRunPayroll}>Continue</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </PageHeader>
       <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Last Gross Salary</CardDescription>
            {isLoading ? <Skeleton className="mt-1 h-8 w-3/4" /> : <CardTitle className="text-3xl">SDG {(lastPayroll?.grossSalary || 0).toLocaleString()}</CardTitle>}
          </CardHeader>
          <CardContent>
             {isLoading ? <Skeleton className="h-4 w-1/2" /> : <div className="text-xs text-muted-foreground">For {lastPayrollPeriod}</div>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Last Deductions</CardDescription>
            {isLoading ? <Skeleton className="mt-1 h-8 w-3/4" /> : <CardTitle className="text-3xl">SDG {(lastPayroll?.deductions || 0).toLocaleString()}</CardTitle>}
          </CardHeader>
          <CardContent>
             {isLoading ? <Skeleton className="h-4 w-1/2" /> : <div className="text-xs text-muted-foreground">For {lastPayrollPeriod}</div>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Last Net Salary</CardDescription>
            {isLoading ? <Skeleton className="mt-1 h-8 w-3/4" /> : <CardTitle className="text-3xl">SDG {(lastPayroll?.netSalary || 0).toLocaleString()}</CardTitle>}
          </CardHeader>
          <CardContent>
             {isLoading ? <Skeleton className="h-4 w-1/2" /> : <div className="text-xs text-muted-foreground">For {lastPayrollPeriod}</div>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Next Payroll Date</CardDescription>
             {isLoading ? <Skeleton className="mt-1 h-8 w-3/4" /> : <CardTitle className="text-3xl">{nextPayrollDate}</CardTitle>}
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">Scheduled run</div>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Payroll History</CardTitle>
          <CardDescription>Review past payroll runs.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Period</TableHead>
                <TableHead>Run Date</TableHead>
                <TableHead>Gross Salary (SDG)</TableHead>
                <TableHead>Deductions (SDG)</TableHead>
                <TableHead>Net Salary (SDG)</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                 [...Array(5)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-16 rounded-full" /></TableCell>
                  </TableRow>
                ))
              ) : payrollHistory.length > 0 ? (
                payrollHistory.map((run) => (
                <TableRow key={run.id}>
                  <TableCell className="font-medium">{run.period}</TableCell>
                  <TableCell>{run.runDate}</TableCell>
                  <TableCell>{run.grossSalary}</TableCell>
                  <TableCell>{run.deductions}</TableCell>
                  <TableCell>{run.netSalary}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{run.status}</Badge>
                  </TableCell>
                </TableRow>
              ))) : (
                 <TableRow>
                  <TableCell colSpan={6} className="text-center">
                    No payroll history found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

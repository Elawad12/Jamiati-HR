"use client";

import { PlusCircle, Eye } from "lucide-react";
import React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/page-header";
import { useCollection, useDoc, useFirestore, useMemoFirebase, errorEmitter, FirestorePermissionError } from "@/firebase";
import { collection, doc, getDocs, query, where, writeBatch } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from 'date-fns';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";


const SummaryRow = ({ label, value, isTotal = false }: { label: string; value: number | undefined; isTotal?: boolean }) => (
    <div className={`flex justify-between items-center py-1.5 ${isTotal ? 'text-base font-semibold border-t mt-2 pt-2' : 'text-sm'}`}>
        <span className="text-muted-foreground">{label.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</span>
        <span>{(value || 0).toLocaleString()} SDG</span>
    </div>
);


export default function PayrollPage() {
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [isPayrollRunning, setIsPayrollRunning] = React.useState(false);


  const payrollRunsQuery = useMemoFirebase(() => collection(firestore, 'payroll_runs'), [firestore]);
  const { data: payrollRunsData, isLoading: payrollRunsLoading } = useCollection<any>(payrollRunsQuery);

  const employeesQuery = useMemoFirebase(() => collection(firestore, 'employees'), [firestore]);
  const { data: employeesData, isLoading: employeesLoading } = useCollection<any>(employeesQuery);
  
  const jobTitlesQuery = useMemoFirebase(() => collection(firestore, 'job_titles'), [firestore]);
  const { data: jobTitlesData, isLoading: jobTitlesLoading } = useCollection<any>(jobTitlesQuery);

  const salaryGradesQuery = useMemoFirebase(() => collection(firestore, 'salary_grades'), [firestore]);
  const { data: salaryGradesData, isLoading: salaryGradesLoading } = useCollection<any>(salaryGradesQuery);
  
  const settingsDocRef = useMemoFirebase(() => doc(firestore, 'settings', 'general'), [firestore]);
  const { data: settingsData, isLoading: settingsLoading } = useDoc<any>(settingsDocRef);
  
  const advancesQuery = useMemoFirebase(() => query(collection(firestore, 'advances'), where('status', '==', 'Pending')), [firestore]);
  const { data: advancesData, isLoading: advancesLoading } = useCollection<any>(advancesQuery);
  
  const payrollComponentsQuery = useMemoFirebase(() => collection(firestore, 'payroll_components'), [firestore]);
  const { data: payrollComponentsData, isLoading: payrollComponentsLoading } = useCollection<any>(payrollComponentsQuery);


  const isLoading = payrollRunsLoading || employeesLoading || salaryGradesLoading || settingsLoading || jobTitlesLoading || advancesLoading || payrollComponentsLoading;

  const { lastPayrollRun, nextPayrollDate, payrollHistory } = React.useMemo(() => {
    if (!payrollRunsData) {
      return { lastPayrollRun: null, nextPayrollDate: "N/A", payrollHistory: [] };
    }

    const sortedPayrolls = [...payrollRunsData]
      .sort((a, b) => {
        const dateA = a.paymentDate?.toDate ? a.paymentDate.toDate() : new Date(a.paymentDate);
        const dateB = b.paymentDate?.toDate ? b.paymentDate.toDate() : new Date(b.paymentDate);
        return dateB.getTime() - dateA.getTime();
      });

    const lastPayrollRun = sortedPayrolls[0] || null;
    
    let nextPayrollDate = "N/A";
    if(lastPayrollRun) {
        const lastDate = lastPayrollRun.paymentDate.toDate ? lastPayrollRun.paymentDate.toDate() : new Date(lastPayrollRun.paymentDate);
        const nextDate = new Date(lastDate.getFullYear(), lastDate.getMonth() + 1, 28);
        nextPayrollDate = format(nextDate, "MMMM dd, yyyy");
    } else {
        const today = new Date();
        nextPayrollDate = format(new Date(today.getFullYear(), today.getMonth(), 28), "MMMM dd, yyyy");
    }

    const payrollHistory = sortedPayrolls.map(run => ({
      ...run,
      id: run.id,
      period: format(run.paymentDate.toDate ? run.paymentDate.toDate() : new Date(run.paymentDate), "MMMM yyyy"),
      runDate: format(run.paymentDate.toDate ? run.paymentDate.toDate() : new Date(run.paymentDate), "yyyy-MM-dd"),
      grossSalary: (run.totalGrossSalary || 0).toLocaleString(),
      deductions: (Object.values(run.totalDeductions || {}).reduce((a: number, b: any) => a + b, 0)).toLocaleString(),
      netSalary: (run.totalNetSalary || 0).toLocaleString(),
      status: "Paid"
    }));

    return { lastPayrollRun, nextPayrollDate, payrollHistory };

  }, [payrollRunsData]);

  const lastPayrollPeriod = lastPayrollRun ? format(lastPayrollRun.paymentDate.toDate ? lastPayrollRun.paymentDate.toDate() : new Date(lastPayrollRun.paymentDate), "MMMM yyyy") : "N/A";

  const handleRunPayroll = async () => {
    setIsPayrollRunning(true);
    if (!employeesData || !salaryGradesData || !firestore || !jobTitlesData) {
      toast({ variant: "destructive", title: "Error running payroll", description: "Could not load required application data." });
      setIsPayrollRunning(false);
      return;
    }

    const effectiveSettings = settingsData || {
        costOfLivingRate: 0,
        transportationAllowance: 0,
        housingAllowance: 0,
        socialSecurityRate: 0,
        taxRate: 0,
    };
    const payrollComponents = payrollComponentsData || [];

    try {
        const newRunRef = doc(collection(firestore, 'payroll_runs'));
        const payrollRunId = newRunRef.id;
        const paymentDate = new Date();

        const currentDate = new Date();
        const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
        const lastDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

        const attendanceQuery = query(collection(firestore, 'attendances'),
            where('date', '>=', format(firstDayOfMonth, 'yyyy-MM-dd')),
            where('date', '<=', format(lastDayOfMonth, 'yyyy-MM-dd')),
        );
        
        const attendanceSnapshot = await getDocs(attendanceQuery);
        const monthAttendances = attendanceSnapshot.docs.map(d => d.data());

        let totalRunBasicSalary = 0;
        const totalRunEarnings: { [key: string]: number } = {};
        const totalRunDeductions: { [key: string]: number } = {};
        let totalRunGrossSalary = 0;
        let totalRunNetSalary = 0;

        const activeEmployees = employeesData.filter(e => e.status === 'Active');
        const batch = writeBatch(firestore);

        for (const emp of activeEmployees) {
            let basicSalary = 0;
            if (emp.basicSalary && emp.basicSalary > 0) {
                basicSalary = emp.basicSalary;
            } else {
                const salaryGrade = salaryGradesData.find(g => g.id === emp.salaryGradeId);
                if (!salaryGrade) {
                    console.warn(`Employee ${emp.id} has no custom salary and no valid salary grade. Skipping.`);
                    continue;
                }
                basicSalary = salaryGrade.amount;
            }
            
            const jobTitle = jobTitlesData.find(j => j.id === emp.jobTitleId);
            const jobAllowances = jobTitle?.allowances || {};
            
            const earnings: { [key: string]: number } = {
                costOfLiving: basicSalary * ((effectiveSettings.costOfLivingRate || 0) / 100),
                transportation: effectiveSettings.transportationAllowance || 0,
                housing: effectiveSettings.housingAllowance || 0,
                natureOfWork: jobAllowances.natureOfWork || 0,
                clothing: jobAllowances.clothing || 0,
                books: jobAllowances.books || 0,
                infection: jobAllowances.infection || 0,
                special: jobAllowances.special || 0
            };
            
            const dailySalary = basicSalary / 30;
            const absencesCount = monthAttendances.filter(att => att.employeeId === emp.id && att.status === 'Absent').length;
            const employeeAdvances = (advancesData || []).filter(adv => adv.employeeId === emp.id);
            const advancesTotal = employeeAdvances.reduce((sum, adv) => sum + adv.amount, 0);
            
            const deductions: { [key: string]: number } = {
                socialSecurity: 0,
                tax: 0,
                advances: advancesTotal,
                absences: absencesCount * dailySalary,
            };

            // Apply dynamic components
            for (const component of payrollComponents) {
                let amount = 0;
                if (component.calculationType === 'Fixed Amount') {
                    amount = component.value || 0;
                } else if (component.calculationType === 'Percentage of Basic') {
                    amount = basicSalary * ((component.value || 0) / 100);
                }

                if (component.type === 'Earning') {
                    earnings[component.name] = (earnings[component.name] || 0) + amount;
                } else {
                    deductions[component.name] = (deductions[component.name] || 0) + amount;
                }
            }
            
            const totalEarnings = Object.values(earnings).reduce((sum, val) => sum + (val || 0), 0);
            const grossSalary = basicSalary + totalEarnings;
            
            deductions.socialSecurity = grossSalary * ((effectiveSettings.socialSecurityRate || 0) / 100);
            deductions.tax = grossSalary * ((effectiveSettings.taxRate || 0) / 100);
            
            const totalDeductions = Object.values(deductions).reduce((sum, val) => sum + (val || 0), 0);
            const netSalary = grossSalary - totalDeductions;
            
            const slipRef = doc(collection(firestore, "payroll_slips"));
            batch.set(slipRef, {
                id: slipRef.id,
                payrollRunId,
                employeeId: emp.id,
                employeeName: [emp.firstName, emp.middleName, emp.thirdName, emp.lastName].filter(Boolean).join(' '),
                paymentDate,
                basicSalary,
                earnings,
                grossSalary,
                deductions,
                totalDeductions,
                netSalary,
            });

            totalRunBasicSalary += basicSalary;
            Object.keys(earnings).forEach(key => { totalRunEarnings[key] = (totalRunEarnings[key] || 0) + (earnings[key] || 0) });
            Object.keys(deductions).forEach(key => { totalRunDeductions[key] = (totalRunDeductions[key] || 0) + (deductions[key] || 0) });
            totalRunGrossSalary += grossSalary;
            totalRunNetSalary += netSalary;

            employeeAdvances.forEach(adv => {
                const advRef = doc(firestore, 'advances', adv.id);
                batch.update(advRef, { status: 'Repaid' });
            });
        }
        
        batch.set(newRunRef, {
            id: payrollRunId,
            paymentDate,
            employeeCount: activeEmployees.length,
            totalBasicSalary,
            totalEarnings,
            totalGrossSalary,
            totalDeductions,
            totalNetSalary,
        });

        await batch.commit();

        toast({
          title: "Payroll Run Successful",
          description: `Payroll has been processed for ${activeEmployees.length} employees.`,
        });

    } catch (error: any) {
         console.error("Error running payroll: ", error);
         const contextualError = new FirestorePermissionError({ operation: 'write', path: 'payroll_runs/payroll_slips/advances' });
         errorEmitter.emit('permission-error', contextualError);
         toast({ variant: "destructive", title: "Payroll Run Failed", description: error.message || "An unknown error occurred." });
    } finally {
        setIsPayrollRunning(false);
    }
  };
  
  const lastRunTotalDeductions = lastPayrollRun ? Object.values(lastPayrollRun.totalDeductions || {}).reduce((a: number, b: any) => a + b, 0) : 0;
  const lastRunTotalEarnings = lastPayrollRun ? Object.values(lastPayrollRun.totalEarnings || {}).reduce((a: number, b: any) => a + b, 0) : 0;


  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <PageHeader title="Payroll">
        <div className="flex items-center gap-4">
            <div className="text-sm text-muted-foreground">Next Run: {isLoading ? <Skeleton className="h-4 w-24 inline-block"/> : nextPayrollDate}</div>
            <AlertDialog>
            <AlertDialogTrigger asChild>
                <Button disabled={isLoading || isPayrollRunning}>
                {isPayrollRunning ? <><Skeleton className="h-4 w-4 mr-2 animate-spin rounded-full" /> Running...</> : <><PlusCircle className="mr-2 h-4 w-4" /> Run New Payroll</>}
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                <AlertDialogTitle>Are you sure you want to run payroll?</AlertDialogTitle>
                <AlertDialogDescription>
                    This will calculate and finalize the payroll for all active employees for the current period, automatically accounting for allowances, deductions, absences, and advances. This action cannot be undone.
                </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleRunPayroll}>Continue</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
            </AlertDialog>
        </div>
      </PageHeader>

       {isLoading ? <Skeleton className="h-64 w-full" /> : lastPayrollRun ? (
            <Card>
                <CardHeader>
                    <CardTitle>Summary for {lastPayrollPeriod}</CardTitle>
                    <CardDescription>Detailed breakdown of the last completed payroll run for {lastPayrollRun.employeeCount} employees.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-4">
                        <div className="space-y-1">
                            <h4 className="font-semibold text-lg mb-2">Earnings</h4>
                            <SummaryRow label="Basic Salary" value={lastPayrollRun.totalBasicSalary} />
                            {Object.entries(lastPayrollRun.totalEarnings || {}).map(([key, value]) => (
                               <SummaryRow key={key} label={key} value={value as number} />
                            ))}
                             <SummaryRow label="Total Gross Salary" value={lastPayrollRun.totalGrossSalary} isTotal />
                        </div>
                        <div className="space-y-1">
                            <h4 className="font-semibold text-lg mb-2">Deductions</h4>
                             {Object.entries(lastPayrollRun.totalDeductions || {}).map(([key, value]) => (
                               <SummaryRow key={key} label={key} value={value as number} />
                            ))}
                            <SummaryRow label="Total Deductions" value={lastRunTotalDeductions} isTotal />
                        </div>
                        <div className="space-y-1 md:pl-4">
                             <h4 className="font-semibold text-lg mb-2">Final Summary</h4>
                             <SummaryRow label="Total Gross Salary" value={lastPayrollRun.totalGrossSalary} />
                             <SummaryRow label="Total Deductions" value={lastRunTotalDeductions} />
                             <div className="!mt-4">
                                <SummaryRow label="Total Net Salary" value={lastPayrollRun.totalNetSalary} isTotal />
                             </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
       ) : (
            <Card className="flex items-center justify-center h-48">
                <CardContent className="pt-6 text-center">
                    <p className="text-muted-foreground">No payroll has been run yet.</p>
                    <p className="text-sm text-muted-foreground">Click "Run New Payroll" to start.</p>
                </CardContent>
            </Card>
       )}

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
                 <TableHead><span className="sr-only">Actions</span></TableHead>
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
                    <TableCell><Skeleton className="h-8 w-8" /></TableCell>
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
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm" onClick={() => router.push(`/payroll/${run.id}`)}>
                        <Eye className="mr-2 h-4 w-4" />
                        View Details
                    </Button>
                  </TableCell>
                </TableRow>
              ))) : (
                 <TableRow>
                  <TableCell colSpan={7} className="text-center">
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

    
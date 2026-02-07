"use client";

import { Download } from "lucide-react";
import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/page-header";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";

export default function ReportsPage() {
    const firestore = useFirestore();

    const employeesQuery = useMemoFirebase(() => collection(firestore, 'employees'), [firestore]);
    const { data: employeesData, isLoading: employeesLoading } = useCollection<any>(employeesQuery);

    const departmentsQuery = useMemoFirebase(() => collection(firestore, 'departments'), [firestore]);
    const { data: departmentsData, isLoading: departmentsLoading } = useCollection<any>(departmentsQuery);

    const salaryGradesQuery = useMemoFirebase(() => collection(firestore, 'salary_grades'), [firestore]);
    const { data: salaryGradesData, isLoading: salaryGradesLoading } = useCollection<any>(salaryGradesQuery);

    const isLoading = employeesLoading || departmentsLoading || salaryGradesLoading;

    const salaryReport = React.useMemo(() => {
        if (!employeesData || !departmentsData || !salaryGradesData) {
            return [];
        }

        return departmentsData.map(dept => {
            const deptEmployees = employeesData.filter(emp => emp.departmentId === dept.id);
            const employeeCount = deptEmployees.length;
            
            const totalSalary = deptEmployees.reduce((acc, emp) => {
                const grade = salaryGradesData.find(g => g.id === emp.salaryGradeId);
                return acc + (grade?.amount || 0);
            }, 0);

            return {
                department: dept.name,
                totalSalary: totalSalary.toLocaleString(),
                employeeCount: employeeCount
            };
        }).filter(r => r.employeeCount > 0);

    }, [employeesData, departmentsData, salaryGradesData]);

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <PageHeader title="Reports" />
      <Tabs defaultValue="salary">
        <TabsList className="grid w-full grid-cols-3 md:w-auto md:grid-cols-3">
          <TabsTrigger value="salary">Salary Reports</TabsTrigger>
          <TabsTrigger value="employee">Employee Data</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
        </TabsList>
        <TabsContent value="salary">
          <Card>
            <CardHeader className="flex flex-row items-center">
              <div className="grid gap-2">
                <CardTitle>Department Salary Overview</CardTitle>
                <CardDescription>
                  Summary of salary distribution across departments.
                </CardDescription>
              </div>
              <Button size="sm" className="ml-auto gap-1">
                <Download className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                  Download
                </span>
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Department</TableHead>
                    <TableHead>Total Salary (SDG)</TableHead>
                    <TableHead>No. of Employees</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    [...Array(3)].map((_, i) => (
                      <TableRow key={i}>
                        <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                      </TableRow>
                    ))
                  ) : salaryReport.length > 0 ? (
                    salaryReport.map((row) => (
                      <TableRow key={row.department}>
                        <TableCell className="font-medium">{row.department}</TableCell>
                        <TableCell>{row.totalSalary}</TableCell>
                        <TableCell>{row.employeeCount}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                     <TableRow>
                      <TableCell colSpan={3} className="text-center">
                        No salary data to report.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="employee">
           <Card>
            <CardHeader className="flex flex-row items-center">
              <div className="grid gap-2">
                <CardTitle>Employee Demographics</CardTitle>
                <CardDescription>
                  Generate and download reports on employee data.
                </CardDescription>
              </div>
              <Button size="sm" className="ml-auto gap-1">
                <Download className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                  Generate Report
                </span>
              </Button>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Employee data report generation options will be available here.</p>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="attendance">
           <Card>
            <CardHeader className="flex flex-row items-center">
              <div className="grid gap-2">
                <CardTitle>Attendance Report</CardTitle>
                <CardDescription>
                  Monthly attendance and leave reports.
                </CardDescription>
              </div>
              <Button size="sm" className="ml-auto gap-1">
                <Download className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                  Generate Report
                </span>
              </Button>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Attendance report generation options will be available here.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

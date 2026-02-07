"use client";

import { Download } from "lucide-react";
import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/page-header";
import { useCollection, useDoc, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, doc } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PrintableContent } from "@/components/PrintableContent";
import { SalaryCertificate } from "@/components/certificates/SalaryCertificate";
import { ExperienceCertificate } from "@/components/certificates/ExperienceCertificate";
import { ToWhomItMayConcernCertificate } from "@/components/certificates/ToWhomItMayConcernCertificate";

export default function ReportsPage() {
    const firestore = useFirestore();
    const [selectedEmployeeId, setSelectedEmployeeId] = React.useState<string | null>(null);
    const [selectedCertificate, setSelectedCertificate] = React.useState<string | null>(null);
    const [isPreviewOpen, setIsPreviewOpen] = React.useState(false);

    const employeesQuery = useMemoFirebase(() => collection(firestore, 'employees'), [firestore]);
    const { data: employeesData, isLoading: employeesLoading } = useCollection<any>(employeesQuery);

    const departmentsQuery = useMemoFirebase(() => collection(firestore, 'departments'), [firestore]);
    const { data: departmentsData, isLoading: departmentsLoading } = useCollection<any>(departmentsQuery);

    const jobTitlesQuery = useMemoFirebase(() => collection(firestore, 'job_titles'), [firestore]);
    const { data: jobTitlesData, isLoading: jobTitlesLoading } = useCollection<any>(jobTitlesQuery);

    const salaryGradesQuery = useMemoFirebase(() => collection(firestore, 'salary_grades'), [firestore]);
    const { data: salaryGradesData, isLoading: salaryGradesLoading } = useCollection<any>(salaryGradesQuery);

    const attendancesQuery = useMemoFirebase(() => collection(firestore, 'attendances'), [firestore]);
    const { data: attendancesData, isLoading: attendancesLoading } = useCollection<any>(attendancesQuery);
    
    const settingsDocRef = useMemoFirebase(() => doc(firestore, 'settings', 'general'), [firestore]);
    const { data: settingsData, isLoading: settingsLoading } = useDoc<any>(settingsDocRef);

    const isLoading = employeesLoading || departmentsLoading || salaryGradesLoading || jobTitlesLoading || attendancesLoading || settingsLoading;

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
                totalSalary: totalSalary,
                employeeCount: employeeCount
            };
        }).filter(r => r.employeeCount > 0);

    }, [employeesData, departmentsData, salaryGradesData]);
    
    const employeeReport = React.useMemo(() => {
        if (!employeesData || !departmentsData || !jobTitlesData) {
            return [];
        }
        return employeesData.map(emp => {
            const department = departmentsData.find(d => d.id === emp.departmentId);
            const jobTitle = jobTitlesData.find(j => j.id === emp.jobTitleId);
            return {
                ...emp,
                name: [emp.firstName, emp.middleName, emp.thirdName, emp.lastName].filter(Boolean).join(' '),
                department: department?.name || 'N/A',
                jobTitle: jobTitle?.title || 'N/A',
                hireDate: emp.hireDate?.toDate ? format(emp.hireDate.toDate(), "PPP") : "N/A",
            }
        });
    }, [employeesData, departmentsData, jobTitlesData]);

    const attendanceReport = React.useMemo(() => {
        if (!attendancesData || !employeesData) {
            return [];
        }
        return attendancesData.map(att => {
            const employee = employeesData.find(emp => emp.id === att.employeeId);
            return {
                id: att.id,
                employeeName: employee ? [employee.firstName, employee.middleName, employee.thirdName, employee.lastName].filter(Boolean).join(' ') : 'Unknown Employee',
                date: att.date, // It's a string 'yyyy-MM-dd'
                status: att.status,
            }
        }).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [attendancesData, employeesData]);

     const fullEmployeeDetails = React.useMemo(() => {
        if (!employeesData || !departmentsData || !jobTitlesData || !salaryGradesData) {
            return [];
        }
        return employeesData.map(emp => {
            const department = departmentsData.find(d => d.id === emp.departmentId);
            const jobTitle = jobTitlesData.find(j => j.id === emp.jobTitleId);
            const salaryGrade = salaryGradesData.find(sg => sg.id === emp.salaryGradeId);
            return {
                ...emp,
                name: [emp.firstName, emp.middleName, emp.thirdName, emp.lastName].filter(Boolean).join(' '),
                department: department?.name || 'N/A',
                jobTitle: jobTitle?.title || 'N/A',
                hireDate: emp.hireDate?.toDate ? emp.hireDate.toDate() : new Date(),
                salaryGrade: salaryGrade,
            }
        });
    }, [employeesData, departmentsData, jobTitlesData, salaryGradesData]);

    const selectedEmployeeData = fullEmployeeDetails.find(emp => emp.id === selectedEmployeeId);

    const certificateTypes = [
        { value: 'salary', label: 'شهادة مرتب' },
        { value: 'experience', label: 'شهادة خبرة' },
        { value: 'to-whom-it-may-concern', label: 'شهادة لمن يهمه الأمر' },
    ];

    const renderCertificate = () => {
        if (!selectedEmployeeData || !selectedCertificate) return null;
        switch(selectedCertificate) {
            case 'salary':
                return <SalaryCertificate employee={selectedEmployeeData} settings={settingsData} />;
            case 'experience':
                return <ExperienceCertificate employee={selectedEmployeeData} settings={settingsData} />;
            case 'to-whom-it-may-concern':
                return <ToWhomItMayConcernCertificate employee={selectedEmployeeData} settings={settingsData} />;
            default:
                return null;
        }
    }

    const createCsv = (headers: string[], data: string[][], filename: string) => {
        const csvContent = [
            headers.join(","),
            ...data.map(row => row.map(field => `"${field.replace(/"/g, '""')}"`).join(","))
        ].join("\n");

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.href = url;
        link.setAttribute("download", filename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleDownloadSalaryReport = () => {
        if (salaryReport.length === 0) return;
        const headers = ["Department", "Total Salary (SDG)", "No. of Employees"];
        const data = salaryReport.map(row => [row.department, row.totalSalary.toString(), row.employeeCount.toString()]);
        createCsv(headers, data, 'department_salary_report.csv');
    };

    const handleDownloadEmployeeData = () => {
        if (employeeReport.length === 0) return;
        const headers = ["ID", "Name", "Email", "Department", "Job Title", "Hire Date", "Status"];
        const data = employeeReport.map(emp => [
            emp.id,
            emp.name,
            emp.email,
            emp.department,
            emp.jobTitle,
            emp.hireDate,
            emp.status || 'Active'
        ]);
        createCsv(headers, data, 'employee_data_report.csv');
    };

    const handleDownloadAttendanceReport = () => {
        if (attendanceReport.length === 0) return;
        const headers = ["Employee Name", "Date", "Status"];
        const data = attendanceReport.map(row => [
            row.employeeName,
            row.date,
            row.status,
        ]);
        createCsv(headers, data, 'attendance_report.csv');
    };

  return (
    <>
      <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <PageHeader title="Reports" />
        <Tabs defaultValue="salary">
          <TabsList className="grid w-full grid-cols-4 md:w-auto md:grid-cols-4">
            <TabsTrigger value="salary">Salary Reports</TabsTrigger>
            <TabsTrigger value="employee">Employee Data</TabsTrigger>
            <TabsTrigger value="attendance">Attendance</TabsTrigger>
            <TabsTrigger value="certificates">Certificates</TabsTrigger>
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
                <Button size="sm" className="ml-auto gap-1" onClick={handleDownloadSalaryReport}>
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
                          <TableCell>{row.totalSalary.toLocaleString()}</TableCell>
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
                  <CardTitle>Employee Data Report</CardTitle>
                  <CardDescription>
                    A complete list of all employees in the system.
                  </CardDescription>
                </div>
                <Button size="sm" className="ml-auto gap-1" onClick={handleDownloadEmployeeData}>
                  <Download className="h-3.5 w-3.5" />
                  <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                    Download Report
                  </span>
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Department</TableHead>
                            <TableHead>Job Title</TableHead>
                            <TableHead>Hire Date</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            [...Array(5)].map((_, i) => (
                                <TableRow key={i}>
                                    <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                                </TableRow>
                            ))
                        ) : employeeReport.length > 0 ? (
                            employeeReport.map(emp => (
                                <TableRow key={emp.id}>
                                    <TableCell>
                                        <div className="font-medium">{emp.name}</div>
                                        <div className="text-sm text-muted-foreground">{emp.email}</div>
                                    </TableCell>
                                    <TableCell>{emp.department}</TableCell>
                                    <TableCell>{emp.jobTitle}</TableCell>
                                    <TableCell>{emp.hireDate}</TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={4} className="text-center">
                                    No employees found.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="attendance">
            <Card>
              <CardHeader className="flex flex-row items-center">
                <div className="grid gap-2">
                  <CardTitle>Attendance Report</CardTitle>
                  <CardDescription>
                    View and download daily attendance records for all employees.
                  </CardDescription>
                </div>
                <Button size="sm" className="ml-auto gap-1" onClick={handleDownloadAttendanceReport} disabled={attendanceReport.length === 0}>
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
                              <TableHead>Employee</TableHead>
                              <TableHead>Date</TableHead>
                              <TableHead>Status</TableHead>
                          </TableRow>
                      </TableHeader>
                      <TableBody>
                          {isLoading ? (
                              [...Array(5)].map((_, i) => (
                                  <TableRow key={i}>
                                      <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                                      <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                                  </TableRow>
                              ))
                          ) : attendanceReport.length > 0 ? (
                              attendanceReport.map(att => (
                                  <TableRow key={att.id}>
                                      <TableCell className="font-medium">{att.employeeName}</TableCell>
                                      <TableCell>{format(new Date(att.date.replace(/-/g, '/')), "PPP")}</TableCell>
                                      <TableCell><Badge variant={att.status === "Present" ? "secondary" : att.status === "Absent" ? "destructive" : "outline"}>{att.status}</Badge></TableCell>
                                  </TableRow>
                              ))
                          ) : (
                              <TableRow>
                                  <TableCell colSpan={3} className="text-center">
                                      No attendance records found.
                                  </TableCell>
                              </TableRow>
                          )}
                      </TableBody>
                  </Table>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="certificates">
            <Card>
                <CardHeader>
                    <CardTitle>Generate Certificates</CardTitle>
                    <CardDescription>
                        Select an employee and a certificate type to generate a printable document.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                        <Select onValueChange={setSelectedEmployeeId} value={selectedEmployeeId || ''}>
                            <SelectTrigger><SelectValue placeholder="Select Employee..." /></SelectTrigger>
                            <SelectContent>
                                {fullEmployeeDetails.map(emp => (
                                    <SelectItem key={emp.id} value={emp.id}>{emp.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Select onValueChange={setSelectedCertificate} value={selectedCertificate || ''}>
                            <SelectTrigger><SelectValue placeholder="Select Certificate Type..." /></SelectTrigger>
                            <SelectContent>
                                {certificateTypes.map(cert => (
                                    <SelectItem key={cert.value} value={cert.value}>{cert.label}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <Button onClick={() => setIsPreviewOpen(true)} disabled={!selectedEmployeeId || !selectedCertificate}>
                        Preview Certificate
                    </Button>
                </CardContent>
            </Card>
        </TabsContent>
        </Tabs>
      </div>

      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-4xl">
            <DialogHeader>
                <DialogTitle>Certificate Preview</DialogTitle>
            </DialogHeader>
            <PrintableContent>
                {renderCertificate()}
            </PrintableContent>
        </DialogContent>
      </Dialog>
    </>
  );
}

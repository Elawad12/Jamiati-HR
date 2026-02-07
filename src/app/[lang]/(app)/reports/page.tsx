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
import { useDictionary } from "@/components/dictionary-provider";
import { Locale } from "@/i18n-config";
import { useParams } from "next/navigation";

export default function ReportsPage() {
    const params = useParams();
    const lang = params.lang as Locale;
    const dict = useDictionary();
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
        { value: 'salary', label: dict.reports.certificates.types.salary },
        { value: 'experience', label: dict.reports.certificates.types.experience },
        { value: 'to-whom-it-may-concern', label: dict.reports.certificates.types.toWhom },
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
        const headers = [dict.reports.salaryReport.department, dict.reports.salaryReport.totalSalary, dict.reports.salaryReport.numEmployees];
        const data = salaryReport.map(row => [row.department, row.totalSalary.toString(), row.employeeCount.toString()]);
        createCsv(headers, data, 'department_salary_report.csv');
    };

    const handleDownloadEmployeeData = () => {
        if (employeeReport.length === 0) return;
        const headers = ["ID", dict.common.name, dict.common.email, dict.reports.employeeReport.department, dict.reports.employeeReport.jobTitle, dict.reports.employeeReport.hireDate, dict.common.status];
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
        const headers = [dict.reports.attendanceReport.employee, dict.reports.attendanceReport.date, dict.reports.attendanceReport.status];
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
        <PageHeader title={dict.reports.title} />
        <Tabs defaultValue="salary">
          <TabsList className="grid w-full grid-cols-4 md:w-auto md:grid-cols-4">
            <TabsTrigger value="salary">{dict.reports.tabs.salary}</TabsTrigger>
            <TabsTrigger value="employee">{dict.reports.tabs.employee}</TabsTrigger>
            <TabsTrigger value="attendance">{dict.reports.tabs.attendance}</TabsTrigger>
            <TabsTrigger value="certificates">{dict.reports.tabs.certificates}</TabsTrigger>
          </TabsList>
          <TabsContent value="salary">
            <Card>
              <CardHeader className="flex flex-row items-center">
                <div className="grid gap-2">
                  <CardTitle>{dict.reports.salaryReport.title}</CardTitle>
                  <CardDescription>
                    {dict.reports.salaryReport.description}
                  </CardDescription>
                </div>
                <Button size="sm" className="ml-auto gap-1" onClick={handleDownloadSalaryReport}>
                  <Download className="h-3.5 w-3.5" />
                  <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                    {dict.common.download}
                  </span>
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{dict.reports.salaryReport.department}</TableHead>
                      <TableHead>{dict.reports.salaryReport.totalSalary}</TableHead>
                      <TableHead>{dict.reports.salaryReport.numEmployees}</TableHead>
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
                          {dict.reports.salaryReport.noData}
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
                  <CardTitle>{dict.reports.employeeReport.title}</CardTitle>
                  <CardDescription>
                    {dict.reports.employeeReport.description}
                  </CardDescription>
                </div>
                <Button size="sm" className="ml-auto gap-1" onClick={handleDownloadEmployeeData}>
                  <Download className="h-3.5 w-3.5" />
                  <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                    {dict.reports.employeeReport.download}
                  </span>
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>{dict.reports.employeeReport.name}</TableHead>
                            <TableHead>{dict.reports.employeeReport.department}</TableHead>
                            <TableHead>{dict.reports.employeeReport.jobTitle}</TableHead>
                            <TableHead>{dict.reports.employeeReport.hireDate}</TableHead>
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
                                    {dict.reports.employeeReport.noEmployees}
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
                  <CardTitle>{dict.reports.attendanceReport.title}</CardTitle>
                  <CardDescription>
                    {dict.reports.attendanceReport.description}
                  </CardDescription>
                </div>
                <Button size="sm" className="ml-auto gap-1" onClick={handleDownloadAttendanceReport} disabled={attendanceReport.length === 0}>
                  <Download className="h-3.5 w-3.5" />
                  <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                    {dict.common.download}
                  </span>
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                      <TableHeader>
                          <TableRow>
                              <TableHead>{dict.reports.attendanceReport.employee}</TableHead>
                              <TableHead>{dict.reports.attendanceReport.date}</TableHead>
                              <TableHead>{dict.reports.attendanceReport.status}</TableHead>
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
                                      <TableCell><Badge variant={att.status === "Present" ? "secondary" : att.status === "Absent" ? "destructive" : "outline"}>{dict.attendance[att.status.toLowerCase().replace(' ', '') as keyof typeof dict.attendance]}</Badge></TableCell>
                                  </TableRow>
                              ))
                          ) : (
                              <TableRow>
                                  <TableCell colSpan={3} className="text-center">
                                      {dict.reports.attendanceReport.noRecords}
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
                    <CardTitle>{dict.reports.certificates.title}</CardTitle>
                    <CardDescription>
                        {dict.reports.certificates.description}
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                        <Select onValueChange={setSelectedEmployeeId} value={selectedEmployeeId || ''}>
                            <SelectTrigger><SelectValue placeholder={dict.reports.certificates.selectEmployee} /></SelectTrigger>
                            <SelectContent>
                                {fullEmployeeDetails.map(emp => (
                                    <SelectItem key={emp.id} value={emp.id}>{emp.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Select onValueChange={setSelectedCertificate} value={selectedCertificate || ''}>
                            <SelectTrigger><SelectValue placeholder={dict.reports.certificates.selectCertificate} /></SelectTrigger>
                            <SelectContent>
                                {certificateTypes.map(cert => (
                                    <SelectItem key={cert.value} value={cert.value}>{cert.label}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <Button onClick={() => setIsPreviewOpen(true)} disabled={!selectedEmployeeId || !selectedCertificate}>
                        {dict.reports.certificates.preview}
                    </Button>
                </CardContent>
            </Card>
        </TabsContent>
        </Tabs>
      </div>

      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-4xl">
            <DialogHeader>
                <DialogTitle>{dict.reports.certificates.previewTitle}</DialogTitle>
            </DialogHeader>
            <PrintableContent>
                {renderCertificate()}
            </PrintableContent>
        </DialogContent>
      </Dialog>
    </>
  );
}

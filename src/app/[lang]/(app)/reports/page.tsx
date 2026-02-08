"use client";

import { Download } from "lucide-react";
import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/page-header";
import { useCollection, useDoc, useFirestore, useMemoFirebase, useUser } from "@/firebase";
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
import { EndOfServiceCertificate } from "@/components/certificates/EndOfServiceCertificate";
import { useDictionary } from "@/components/dictionary-provider";
import { Locale } from "@/i18n-config";
import { useParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { LeaveCertificate } from "@/components/certificates/LeaveCertificate";
import { SickLeaveNote } from "@/components/certificates/SickLeaveNote";

export default function ReportsPage() {
    const params = useParams();
    const lang = params.lang as Locale;
    const dict = useDictionary();
    const firestore = useFirestore();
    const { isUserLoading } = useUser();

    // State for Certificate Generation
    const [selectedEmployeeId, setSelectedEmployeeId] = React.useState<string | null>(null);
    const [selectedCertificate, setSelectedCertificate] = React.useState<string | null>(null);
    const [selectedLeaveId, setSelectedLeaveId] = React.useState<string | null>(null);
    const [leaveCertificateType, setLeaveCertificateType] = React.useState<'internal' | 'external'>('internal');
    const [isPreviewOpen, setIsPreviewOpen] = React.useState(false);

    // State for Salary Report
    const [salaryReportGroupBy, setSalaryReportGroupBy] = React.useState('department');
    
    // State for Official Reports
    const [selectedRunId, setSelectedRunId] = React.useState<string | null>(null);

    // State for Employee Report Filters
    const [employeeFilters, setEmployeeFilters] = React.useState({
      departmentId: 'all',
      jobTypeId: 'all',
      gender: 'all',
    });
    const [nationalityFilter, setNationalityFilter] = React.useState('');
    const [specializationFilter, setSpecializationFilter] = React.useState('');

    // Firebase Data Hooks
    const employeesQuery = useMemoFirebase(() => isUserLoading ? null : collection(firestore, 'employees'), [firestore, isUserLoading]);
    const { data: employeesData, isLoading: employeesLoading } = useCollection<any>(employeesQuery);

    const departmentsQuery = useMemoFirebase(() => isUserLoading ? null : collection(firestore, 'departments'), [firestore, isUserLoading]);
    const { data: departmentsData, isLoading: departmentsLoading } = useCollection<any>(departmentsQuery);

    const jobTitlesQuery = useMemoFirebase(() => isUserLoading ? null : collection(firestore, 'job_titles'), [firestore, isUserLoading]);
    const { data: jobTitlesData, isLoading: jobTitlesLoading } = useCollection<any>(jobTitlesQuery);

    const salaryGradesQuery = useMemoFirebase(() => isUserLoading ? null : collection(firestore, 'salary_grades'), [firestore, isUserLoading]);
    const { data: salaryGradesData, isLoading: salaryGradesLoading } = useCollection<any>(salaryGradesQuery);

    const attendancesQuery = useMemoFirebase(() => isUserLoading ? null : collection(firestore, 'attendances'), [firestore, isUserLoading]);
    const { data: attendancesData, isLoading: attendancesLoading } = useCollection<any>(attendancesQuery);
    
    const settingsDocRef = useMemoFirebase(() => isUserLoading ? null : doc(firestore, 'settings', 'general'), [firestore, isUserLoading]);
    const { data: settingsData, isLoading: settingsLoading } = useDoc<any>(settingsDocRef);
    
    const payrollRunsQuery = useMemoFirebase(() => isUserLoading ? null : collection(firestore, 'payroll_runs'), [firestore, isUserLoading]);
    const { data: payrollRunsData, isLoading: payrollRunsLoading } = useCollection<any>(payrollRunsQuery);

    const allSlipsQuery = useMemoFirebase(() => isUserLoading ? null : collection(firestore, 'payroll_slips'), [firestore, isUserLoading]);
    const { data: allSlipsData, isLoading: slipsLoading } = useCollection<any>(allSlipsQuery);
    
    const leavesQuery = useMemoFirebase(() => isUserLoading ? null : collection(firestore, 'leaves'), [firestore, isUserLoading]);
    const { data: leavesData, isLoading: leavesLoading } = useCollection<any>(leavesQuery);

    const payrollSlipsData = React.useMemo(() => {
        if (!allSlipsData || !selectedRunId) return [];
        return allSlipsData.filter(slip => slip.payrollRunId === selectedRunId);
    }, [allSlipsData, selectedRunId]);

    const isLoading = isUserLoading || employeesLoading || departmentsLoading || salaryGradesLoading || jobTitlesLoading || attendancesLoading || settingsLoading || payrollRunsLoading || leavesLoading;

    // Memoized Reports Data
    const salaryReport = React.useMemo(() => {
        if (!employeesData || !salaryGradesData) return [];
        const getSalary = (emp: any) => {
            if (emp.basicSalary && emp.basicSalary > 0) return emp.basicSalary;
            const grade = salaryGradesData.find(g => g.id === emp.salaryGradeId);
            return grade?.amount || 0;
        };

        if (salaryReportGroupBy === 'department') {
            if (!departmentsData) return [];
            return departmentsData.map(dept => {
                const deptEmployees = employeesData.filter(emp => emp.departmentId === dept.id);
                const employeeCount = deptEmployees.length;
                const totalSalary = deptEmployees.reduce((acc, emp) => acc + getSalary(emp), 0);
                return { id: dept.id, groupName: dept.name, totalSalary, employeeCount };
            }).filter(r => r.employeeCount > 0);
        } else { // 'jobType'
            const jobTypeMap = new Map<string, { totalSalary: number; employeeCount: number }>();
            const jobTypes = (dict.employeeForm.jobTypes as Record<string, string>);
            
            employeesData.forEach(emp => {
                if (!emp.jobType) return;
                const group = jobTypeMap.get(emp.jobType) || { totalSalary: 0, employeeCount: 0 };
                group.totalSalary += getSalary(emp);
                group.employeeCount += 1;
                jobTypeMap.set(emp.jobType, group);
            });

            return Array.from(jobTypeMap.entries()).map(([name, data]) => ({
                id: name,
                groupName: jobTypes[name as keyof typeof jobTypes] || name,
                ...data
            }));
        }
    }, [employeesData, departmentsData, salaryGradesData, salaryReportGroupBy, dict]);
    
    const employeeReport = React.useMemo(() => {
        if (!employeesData || !departmentsData || !jobTitlesData) {
            return [];
        }
        const filtered = employeesData.filter(emp => {
            const departmentMatch = employeeFilters.departmentId === 'all' || emp.departmentId === employeeFilters.departmentId;
            const jobTypeMatch = employeeFilters.jobTypeId === 'all' || emp.jobType === employeeFilters.jobTypeId;
            const genderMatch = employeeFilters.gender === 'all' || emp.gender === employeeFilters.gender;
            const nationalityMatch = !nationalityFilter || (emp.nationality && emp.nationality.toLowerCase().includes(nationalityFilter.toLowerCase()));
            const specializationMatch = !specializationFilter || (emp.specialization && emp.specialization.toLowerCase().includes(specializationFilter.toLowerCase()));
            return departmentMatch && jobTypeMatch && genderMatch && nationalityMatch && specializationMatch;
        });

        return filtered.map(emp => {
            const department = departmentsData.find(d => d.id === emp.departmentId);
            const jobTitle = jobTitlesData.find(j => j.id === emp.jobTitleId);
            return {
                ...emp,
                name: [emp.firstName, emp.middleName, emp.thirdName, emp.lastName].filter(Boolean).join(' '),
                department: department?.name || 'N/A',
                jobTitle: jobTitle?.title || 'N/A',
                hireDate: emp.hireDate?.toDate ? format(emp.hireDate.toDate(), "PPP") : "N/A",
                genderLabel: emp.gender ? dict.employeeForm.genders[emp.gender as keyof typeof dict.employeeForm.genders] : 'N/A',
            }
        });
    }, [employeesData, departmentsData, jobTitlesData, employeeFilters, nationalityFilter, specializationFilter, dict]);

    const attendanceReport = React.useMemo(() => {
        if (!attendancesData || !employeesData) {
            return [];
        }
        return attendancesData.map(att => {
            const employee = employeesData.find(emp => emp.id === att.employeeId);
            return {
                id: att.id,
                employeeName: employee ? [employee.firstName, employee.middleName, employee.thirdName, emp.lastName].filter(Boolean).join(' ') : 'Unknown Employee',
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
                terminationDate: emp.terminationDate?.toDate ? emp.terminationDate.toDate() : null,
                salaryGrade: salaryGrade,
            }
        });
    }, [employeesData, departmentsData, jobTitlesData, salaryGradesData]);
    
    const officialReportData = React.useMemo(() => {
      if (!payrollSlipsData || !employeesData) return { tax: [], ss: [] };
      const taxData: any[] = [];
      const ssData: any[] = [];
      payrollSlipsData.forEach(slip => {
        const employee = employeesData.find(e => e.id === slip.employeeId);
        if (employee) {
          taxData.push({ id: slip.id, name: slip.employeeName, nationalId: employee.nationalId, gross: slip.grossSalary, amount: slip.deductions?.tax || 0 });
          ssData.push({ id: slip.id, name: slip.employeeName, nationalId: employee.nationalId, gross: slip.grossSalary, amount: slip.deductions?.socialSecurity || 0 });
        }
      });
      return { tax: taxData, ss: ssData };
    }, [payrollSlipsData, employeesData]);

    const selectedEmployeeData = fullEmployeeDetails.find(emp => emp.id === selectedEmployeeId);
    
    const employeeApprovedLeaves = React.useMemo(() => {
        if (!leavesData || !selectedEmployeeId) return [];
        let filteredLeaves = leavesData.filter(l => l.employeeId === selectedEmployeeId && l.status === 'Approved');
        if (selectedCertificate === 'sick-note') {
            filteredLeaves = filteredLeaves.filter(l => l.leaveType === 'Sick');
        }
        return filteredLeaves;
    }, [leavesData, selectedEmployeeId, selectedCertificate]);

    const selectedLeaveData = leavesData?.find(l => l.id === selectedLeaveId);


    const certificateTypes = [
        { value: 'salary', label: dict.reports.certificates.types.salary },
        { value: 'experience', label: dict.reports.certificates.types.experience },
        { value: 'to-whom-it-may-concern', label: dict.reports.certificates.types.toWhom },
        { value: 'end-of-service', label: dict.reports.certificates.types.endOfService },
        { value: 'leave', label: dict.reports.certificates.types.leave },
        { value: 'sick-note', label: dict.reports.certificates.types.sickNote },
    ];
    const jobTypes = Object.entries(dict.employeeForm.jobTypes).map(([value, label]) => ({ value, label }));

    const renderCertificate = () => {
        if (!selectedEmployeeData || !selectedCertificate) return null;
        switch(selectedCertificate) {
            case 'salary':
                return <SalaryCertificate employee={selectedEmployeeData} settings={settingsData} />;
            case 'experience':
                return <ExperienceCertificate employee={selectedEmployeeData} settings={settingsData} />;
            case 'to-whom-it-may-concern':
                return <ToWhomItMayConcernCertificate employee={selectedEmployeeData} settings={settingsData} />;
            case 'end-of-service':
                return <EndOfServiceCertificate employee={selectedEmployeeData} settings={settingsData} />;
            case 'leave':
                return <LeaveCertificate employee={selectedEmployeeData} leave={selectedLeaveData} settings={settingsData} type={leaveCertificateType} />;
            case 'sick-note':
                 return <SickLeaveNote employee={selectedEmployeeData} leave={selectedLeaveData} settings={settingsData} />;
            default:
                return null;
        }
    }

    const createCsv = (headers: string[], data: string[][], filename: string) => {
        const csvContent = [
            headers.join(","),
            ...data.map(row => row.map(field => `"${String(field || '').replace(/"/g, '""')}"`).join(","))
        ].join("\n");

        const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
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
        const headers = [salaryReportGroupBy === 'department' ? dict.reports.salaryReport.department : dict.reports.salaryReport.jobType, dict.reports.salaryReport.totalSalary, dict.reports.salaryReport.numEmployees];
        const data = salaryReport.map(row => [row.groupName, row.totalSalary.toString(), row.employeeCount.toString()]);
        createCsv(headers, data, 'salary_report.csv');
    };

    const handleDownloadEmployeeData = () => {
        if (employeeReport.length === 0) return;
        const headers = ["ID", dict.common.name, dict.common.email, dict.reports.employeeReport.department, dict.reports.employeeReport.jobTitle, dict.reports.employeeReport.hireDate, dict.reports.employeeReport.gender, dict.reports.employeeReport.nationality, dict.reports.employeeReport.specialization, dict.common.status];
        const data = employeeReport.map(emp => [
            emp.id,
            emp.name,
            emp.email,
            emp.department,
            emp.jobTitle,
            emp.hireDate,
            emp.genderLabel,
            emp.nationality,
            emp.specialization,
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
    
    const handleDownloadOfficialReport = (type: 'tax' | 'ss') => {
      const data = type === 'tax' ? officialReportData.tax : officialReportData.ss;
      if (data.length === 0) return;
      const headers = [dict.common.name, dict.employeeProfile.details.nationalId, dict.reports.taxReport.grossSalary, type === 'tax' ? dict.reports.taxReport.taxDeducted : dict.reports.socialSecurityReport.ssDeducted];
      const csvData = data.map(row => [row.name, row.nationalId, row.gross.toString(), row.amount.toString()]);
      createCsv(headers, csvData, `${type}_report.csv`);
    };

  return (
    <>
      <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <PageHeader title={dict.reports.title} />
        <Tabs defaultValue="salary">
          <TabsList className="grid w-full grid-cols-5 md:w-auto md:grid-cols-5">
            <TabsTrigger value="salary">{dict.reports.tabs.salary}</TabsTrigger>
            <TabsTrigger value="employee">{dict.reports.tabs.employee}</TabsTrigger>
            <TabsTrigger value="attendance">{dict.reports.tabs.attendance}</TabsTrigger>
            <TabsTrigger value="official">{dict.reports.tabs.official}</TabsTrigger>
            <TabsTrigger value="certificates">{dict.reports.tabs.certificates}</TabsTrigger>
          </TabsList>
          <TabsContent value="salary">
            <Card>
              <CardHeader className="flex flex-row items-start">
                <div className="grid gap-2">
                  <CardTitle>{dict.reports.salaryReport.title}</CardTitle>
                  <CardDescription>{dict.reports.salaryReport.description}</CardDescription>
                </div>
                <div className="ml-auto flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">{dict.reports.salaryReport.groupBy}</span>
                        <Select value={salaryReportGroupBy} onValueChange={setSalaryReportGroupBy}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder={dict.reports.salaryReport.groupBy} />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="department">{dict.reports.salaryReport.byDepartment}</SelectItem>
                                <SelectItem value="jobType">{dict.reports.salaryReport.byJobType}</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <Button size="sm" className="gap-1" onClick={handleDownloadSalaryReport}>
                        <Download className="h-3.5 w-3.5" />
                        <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">{dict.common.download}</span>
                    </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{salaryReportGroupBy === 'department' ? dict.reports.salaryReport.department : dict.reports.salaryReport.jobType}</TableHead>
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
                        <TableRow key={row.id}>
                          <TableCell className="font-medium">{row.groupName}</TableCell>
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
                <CardHeader>
                    <div className="flex flex-row items-start">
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
                    </div>
                </CardHeader>
                <CardContent>
                    <Card className="mb-6">
                        <CardHeader><CardTitle className="text-base">{dict.reports.filters.title}</CardTitle></CardHeader>
                        <CardContent className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                             <Select value={employeeFilters.departmentId} onValueChange={(value) => setEmployeeFilters(f => ({ ...f, departmentId: value }))}>
                                <SelectTrigger><SelectValue placeholder={dict.reports.filters.department} /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">{dict.reports.filters.allDepartments}</SelectItem>
                                    {departmentsData?.map(d => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
                                </SelectContent>
                            </Select>
                            <Select value={employeeFilters.jobTypeId} onValueChange={(value) => setEmployeeFilters(f => ({ ...f, jobTypeId: value }))}>
                                <SelectTrigger><SelectValue placeholder={dict.reports.filters.jobType} /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">{dict.reports.filters.allJobTypes}</SelectItem>
                                    {jobTypes.map(jt => <SelectItem key={jt.value} value={jt.value}>{jt.label}</SelectItem>)}
                                </SelectContent>
                            </Select>
                            <Select value={employeeFilters.gender} onValueChange={(value) => setEmployeeFilters(f => ({ ...f, gender: value }))}>
                                <SelectTrigger><SelectValue placeholder={dict.reports.filters.gender} /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">{dict.reports.filters.allGenders}</SelectItem>
                                    <SelectItem value="Male">{dict.employeeForm.genders.Male}</SelectItem>
                                    <SelectItem value="Female">{dict.employeeForm.genders.Female}</SelectItem>
                                </SelectContent>
                            </Select>
                             <Input placeholder={dict.reports.filters.nationality} value={nationalityFilter} onChange={e => setNationalityFilter(e.target.value)} />
                             <Input placeholder={dict.reports.filters.specialization} value={specializationFilter} onChange={e => setSpecializationFilter(e.target.value)} />
                        </CardContent>
                    </Card>

                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>{dict.reports.employeeReport.name}</TableHead>
                                <TableHead>{dict.reports.employeeReport.department}</TableHead>
                                <TableHead>{dict.reports.employeeReport.jobTitle}</TableHead>
                                <TableHead>{dict.reports.employeeReport.gender}</TableHead>
                                <TableHead>{dict.reports.employeeReport.nationality}</TableHead>
                                <TableHead>{dict.reports.employeeReport.specialization}</TableHead>
                                <TableHead>{dict.reports.employeeReport.hireDate}</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                [...Array(5)].map((_, i) => (
                                    <TableRow key={i}>
                                        <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                                        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                                        <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                                        <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                                        <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                                        <TableCell><Skeleton className="h-4 w-20" /></TableCell>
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
                                        <TableCell>{emp.genderLabel}</TableCell>
                                        <TableCell>{emp.nationality}</TableCell>
                                        <TableCell>{emp.specialization || '-'}</TableCell>
                                        <TableCell>{emp.hireDate}</TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={7} className="h-24 text-center">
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
          <TabsContent value="official">
            <div className="grid gap-6">
                <Card>
                    <CardHeader className="flex-row items-start">
                        <div className="grid gap-2 flex-1">
                            <CardTitle>{dict.reports.taxReport.title}</CardTitle>
                            <CardDescription>{dict.reports.taxReport.description}</CardDescription>
                        </div>
                        <div className="flex items-center gap-2">
                             <Select onValueChange={setSelectedRunId}>
                                <SelectTrigger className="w-[200px]">
                                    <SelectValue placeholder={dict.reports.selectPayrollRun} />
                                </SelectTrigger>
                                <SelectContent>
                                    {payrollRunsData?.map(run => (
                                        <SelectItem key={run.id} value={run.id}>
                                            {format(run.paymentDate.toDate(), "MMMM yyyy")}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Button size="sm" className="gap-1" onClick={() => handleDownloadOfficialReport('tax')} disabled={!selectedRunId || officialReportData.tax.length === 0}>
                                <Download className="h-3.5 w-3.5" />
                                <span>{dict.common.download}</span>
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent>
                         <Table>
                            <TableHeader><TableRow><TableHead>{dict.common.name}</TableHead><TableHead>{dict.employeeProfile.details.nationalId}</TableHead><TableHead>{dict.reports.taxReport.grossSalary}</TableHead><TableHead>{dict.reports.taxReport.taxDeducted}</TableHead></TableRow></TableHeader>
                            <TableBody>
                                {slipsLoading ? [...Array(3)].map((_,i) => <TableRow key={i}><TableCell colSpan={4}><Skeleton className="h-4 w-full"/></TableCell></TableRow>) 
                                : officialReportData.tax.length > 0 ? officialReportData.tax.map(item => (
                                    <TableRow key={item.id}><TableCell>{item.name}</TableCell><TableCell>{item.nationalId}</TableCell><TableCell>{item.gross.toLocaleString()}</TableCell><TableCell>{item.amount.toLocaleString()}</TableCell></TableRow>
                                )) : <TableRow><TableCell colSpan={4} className="text-center h-24">{dict.reports.selectPayrollRun}</TableCell></TableRow>}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex-row items-start">
                        <div className="grid gap-2 flex-1">
                            <CardTitle>{dict.reports.socialSecurityReport.title}</CardTitle>
                            <CardDescription>{dict.reports.socialSecurityReport.description}</CardDescription>
                        </div>
                        <div className="flex items-center gap-2">
                            <Button size="sm" className="gap-1" onClick={() => handleDownloadOfficialReport('ss')} disabled={!selectedRunId || officialReportData.ss.length === 0}>
                                <Download className="h-3.5 w-3.5" />
                                <span>{dict.common.download}</span>
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent>
                       <Table>
                            <TableHeader><TableRow><TableHead>{dict.common.name}</TableHead><TableHead>{dict.employeeProfile.details.nationalId}</TableHead><TableHead>{dict.reports.socialSecurityReport.grossSalary}</TableHead><TableHead>{dict.reports.socialSecurityReport.ssDeducted}</TableHead></TableRow></TableHeader>
                            <TableBody>
                                {slipsLoading ? [...Array(3)].map((_,i) => <TableRow key={i}><TableCell colSpan={4}><Skeleton className="h-4 w-full"/></TableCell></TableRow>) 
                                : officialReportData.ss.length > 0 ? officialReportData.ss.map(item => (
                                    <TableRow key={item.id}><TableCell>{item.name}</TableCell><TableCell>{item.nationalId}</TableCell><TableCell>{item.gross.toLocaleString()}</TableCell><TableCell>{item.amount.toLocaleString()}</TableCell></TableRow>
                                )) : <TableRow><TableCell colSpan={4} className="text-center h-24">{dict.reports.selectPayrollRun}</TableCell></TableRow>}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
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
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        <Select onValueChange={setSelectedEmployeeId} value={selectedEmployeeId || ''}>
                            <SelectTrigger><SelectValue placeholder={dict.reports.certificates.selectEmployee} /></SelectTrigger>
                            <SelectContent>
                                {fullEmployeeDetails.map(emp => (
                                    <SelectItem key={emp.id} value={emp.id}>{emp.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Select onValueChange={(value) => { setSelectedCertificate(value); setSelectedLeaveId(null); }} value={selectedCertificate || ''}>
                            <SelectTrigger><SelectValue placeholder={dict.reports.certificates.selectCertificate} /></SelectTrigger>
                            <SelectContent>
                                {certificateTypes.map(cert => (
                                    <SelectItem key={cert.value} value={cert.value} disabled={cert.value === 'end-of-service' && selectedEmployeeData?.status === 'Active'}>{cert.label}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {selectedCertificate === 'leave' && (
                             <Select onValueChange={(value) => setLeaveCertificateType(value as 'internal' | 'external')} value={leaveCertificateType}>
                                <SelectTrigger><SelectValue placeholder={dict.reports.certificates.leaveCertificateType} /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value='internal'>{dict.reports.certificates.internal}</SelectItem>
                                    <SelectItem value='external'>{dict.reports.certificates.external}</SelectItem>
                                </SelectContent>
                            </Select>
                        )}
                        {(selectedCertificate === 'leave' || selectedCertificate === 'sick-note') && (
                            <Select onValueChange={setSelectedLeaveId} value={selectedLeaveId || ''}>
                                <SelectTrigger><SelectValue placeholder={dict.reports.certificates.selectLeave} /></SelectTrigger>
                                <SelectContent>
                                    {employeeApprovedLeaves.map(leave => (
                                        <SelectItem key={leave.id} value={leave.id}>{dict.leaves.leaveTypes[leave.leaveType as keyof typeof dict.leaves.leaveTypes]} | {format(leave.startDate.toDate(), "PPP")} - {format(leave.endDate.toDate(), "PPP")}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        )}
                    </div>
                    <Button onClick={() => setIsPreviewOpen(true)} disabled={!selectedEmployeeId || !selectedCertificate || ((selectedCertificate === 'leave' || selectedCertificate === 'sick-note') && !selectedLeaveId)}>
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

"use client";

import { Users, Building, Wallet, Activity } from "lucide-react";
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { Bar, BarChart, Line, LineChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { useCollection, useFirestore, useMemoFirebase, useDoc } from "@/firebase";
import { collection, doc } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useDictionary } from "@/components/dictionary-provider";
import { Locale } from "@/i18n-config";
import { useParams } from "next/navigation";

const chartConfig = {
  count: {
    label: "Employees",
    color: "hsl(var(--primary))",
  },
  salary: {
    label: "Salary",
    color: "hsl(var(--accent))",
  },
  employees: {
    label: "Employees",
    color: "hsl(var(--chart-1))",
  },
};

export default function DashboardPage() {
  const params = useParams();
  const lang = params.lang as Locale;
  const dict = useDictionary();
  const firestore = useFirestore();

  const settingsDocRef = useMemoFirebase(() => doc(firestore, 'settings', 'general'), [firestore]);
  const { data: settingsData, isLoading: settingsLoading } = useDoc<any>(settingsDocRef);

  const currentYear = settingsData?.currentFiscalYear || new Date().getFullYear();
  const [selectedYear, setSelectedYear] = React.useState(currentYear);
  const years = Array.from({ length: 10 }, (_, i) => currentYear - i);

  React.useEffect(() => {
    setSelectedYear(currentYear);
  }, [currentYear]);

  const employeesQuery = useMemoFirebase(() => collection(firestore, 'employees'), [firestore]);
  const { data: employeesData, isLoading: employeesLoading } = useCollection<any>(employeesQuery);

  const departmentsQuery = useMemoFirebase(() => collection(firestore, 'departments'), [firestore]);
  const { data: departmentsData, isLoading: departmentsLoading } = useCollection<any>(departmentsQuery);

  const payrollRunsQuery = useMemoFirebase(() => collection(firestore, 'payroll_runs'), [firestore]);
  const { data: payrollRunsData, isLoading: payrollsLoading } = useCollection<any>(payrollRunsQuery);
  
  const isLoading = employeesLoading || departmentsLoading || payrollsLoading || settingsLoading;

  chartConfig.employees.label = dict.dashboard.employeesChartLabel;
  chartConfig.salary.label = dict.dashboard.salaryChartLabel;
  
  const { totalEmployees, activeEmployees, inactiveEmployees } = React.useMemo(() => {
    if (!employeesData) {
      return { totalEmployees: 0, activeEmployees: 0, inactiveEmployees: 0 };
    }
    const counts = employeesData.reduce(
      (acc, emp) => {
        if (emp.status === "Inactive") {
          acc.inactive++;
        } else {
          acc.active++;
        }
        return acc;
      },
      { active: 0, inactive: 0 }
    );
    return { 
        totalEmployees: employeesData.length,
        activeEmployees: counts.active, 
        inactiveEmployees: counts.inactive 
    };
  }, [employeesData]);

  const totalDepartments = React.useMemo(() => departmentsData?.length || 0, [departmentsData]);

  const { totalPayroll, salaryTrendData } = React.useMemo(() => {
    if (!payrollRunsData) {
      return { totalPayroll: 0, salaryTrendData: [] };
    }
    
    const latestOverallPayroll = payrollRunsData.length > 0 
      ? [...payrollRunsData].sort((a, b) => (b.paymentDate?.toDate ? b.paymentDate.toDate() : new Date(b.paymentDate)).getTime() - (a.paymentDate?.toDate ? a.paymentDate.toDate() : new Date(a.paymentDate)).getTime())[0]
      : null;
    const totalPayroll = latestOverallPayroll?.totalNetSalary || 0;

    const yearFilteredPayrolls = payrollRunsData.filter(p => {
        const pDate = p.paymentDate?.toDate ? p.paymentDate.toDate() : new Date(p.paymentDate);
        return pDate.getFullYear() === selectedYear;
    });

    const sortedPayrolls = [...yearFilteredPayrolls].sort((a, b) => {
        const dateA = a.paymentDate?.toDate ? a.paymentDate.toDate() : new Date(a.paymentDate);
        const dateB = b.paymentDate?.toDate ? b.paymentDate.toDate() : new Date(b.paymentDate);
        return dateA.getTime() - dateB.getTime();
    });

    const salaryTrendData = sortedPayrolls.slice(-12).map(p => ({
        month: (p.paymentDate?.toDate ? p.paymentDate.toDate() : new Date(p.paymentDate)).toLocaleString('default', { month: 'short' }),
        salary: p.totalNetSalary,
    }));
    
    return { totalPayroll, salaryTrendData };
  }, [payrollRunsData, selectedYear]);


  const employeeByDeptData = React.useMemo(() => {
    if (!employeesData || !departmentsData) {
      return [];
    }
    const deptCounts = departmentsData.map(dept => {
      const count = employeesData.filter(emp => emp.departmentId === dept.id).length;
      return { name: dept.name, count };
    });
    return deptCounts;
  }, [employeesData, departmentsData]);

  const newHiresInYear = React.useMemo(() => {
    if (!employeesData) return 0;

    return employeesData.filter(emp => {
        if (!emp.hireDate) return false;
        const hireDate = emp.hireDate.toDate ? emp.hireDate.toDate() : new Date(emp.hireDate);
        return hireDate.getFullYear() === selectedYear;
    }).length;
  }, [employeesData, selectedYear]);


  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <PageHeader title={dict.dashboard.title}>
        <Select value={selectedYear.toString()} onValueChange={(value) => setSelectedYear(Number(value))}>
          <SelectTrigger className="w-[120px]">
            <SelectValue placeholder={dict.dashboard.selectYear} />
          </SelectTrigger>
          <SelectContent>
            {years.map(year => (
              <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </PageHeader>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{dict.dashboard.totalEmployees}</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-8 w-1/2" /> : <div className="text-2xl font-bold">{totalEmployees}</div>}
            {isLoading ? <Skeleton className="mt-1 h-4 w-3/4" /> : <p className="text-xs text-muted-foreground">{activeEmployees} {dict.dashboard.active} / {inactiveEmployees} {dict.dashboard.inactive}</p>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{dict.dashboard.departments}</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-8 w-1/2" /> : <div className="text-2xl font-bold">{totalDepartments}</div>}
             <p className="text-xs text-muted-foreground">&nbsp;</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{dict.dashboard.totalPayrollLatest}</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
             {isLoading ? <Skeleton className="h-8 w-1/2" /> : <div className="text-2xl font-bold">{dict.common.sdg} {totalPayroll.toLocaleString()}</div>}
            <p className="text-xs text-muted-foreground">&nbsp;</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{dict.dashboard.newHires}</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-8 w-1/2" /> : <div className="text-2xl font-bold">{newHiresInYear}</div>}
            <p className="text-xs text-muted-foreground">{dict.dashboard.newHiresInYear.replace('{year}', selectedYear.toString())}</p>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{dict.dashboard.employeesByDepartment}</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-[300px] w-full" /> : (
              <ChartContainer config={chartConfig} className="min-h-[300px] w-full">
                <BarChart accessibilityLayer data={employeeByDeptData}>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="name" tickLine={false} tickMargin={10} axisLine={false} tick={false} />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="count" fill="var(--color-employees)" radius={4} />
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{dict.dashboard.salaryTrend.replace('{year}', selectedYear.toString())}</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-[300px] w-full" /> : (
              <ChartContainer config={chartConfig} className="min-h-[300px] w-full">
                <LineChart accessibilityLayer data={salaryTrendData}>
                  <CartesianGrid vertical={false} />
                   <XAxis dataKey="month" tickLine={false} tickMargin={10} axisLine={false} />
                  <YAxis domain={['dataMin - 100000', 'dataMax + 100000']} tickFormatter={(value) => `${Number(value) / 1000000}M`} />
                  <ChartTooltip content={<ChartTooltipContent formatter={(value) => `${dict.common.sdg} ${Number(value).toLocaleString()}`} />} />
                  <Line type="monotone" dataKey="salary" stroke="var(--color-salary)" strokeWidth={2} dot={false} />
                </LineChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

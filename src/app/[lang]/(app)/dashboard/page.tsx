"use client";

import { Users, Building, Wallet, Activity, Archive, Package, DollarSign } from "lucide-react";
import React from "react";
import { Bar, BarChart, Line, LineChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { useCollection, useFirestore, useMemoFirebase, useDoc, useUser } from "@/firebase";
import { collection, doc } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useDictionary } from "@/components/dictionary-provider";
import { cn } from "@/lib/utils";

const StatCard = ({ label, value, icon, color, isLoading }: { label: string, value: string, icon: React.ReactNode, color: string, isLoading?: boolean }) => {
  const colorClasses: {[key: string]: string} = {
    blue: 'bg-blue-100 text-blue-600',
    emerald: 'bg-emerald-100 text-emerald-600',
    purple: 'bg-purple-100 text-purple-600',
    orange: 'bg-orange-100 text-orange-600',
  }
  
  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 group flex items-center gap-6">
      <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform", colorClasses[color] || 'bg-slate-100')}>
        {icon}
      </div>
      <div>
        <p className="text-slate-500 font-bold text-xs uppercase tracking-widest">{label}</p>
        {isLoading ? <Skeleton className="h-8 w-24 mt-1" /> : <h3 className="text-2xl font-black text-slate-900 mt-1 tracking-tight">{value}</h3>}
      </div>
    </div>
  );
};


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
    color: "var(--color-chart-1)",
  },
};

export default function DashboardPage() {
  const dict = useDictionary();
  const firestore = useFirestore();
  const { isUserLoading } = useUser();

  const settingsDocRef = useMemoFirebase(() => isUserLoading ? null : doc(firestore, 'settings', 'general'), [firestore, isUserLoading]);
  const { data: settingsData, isLoading: settingsLoading } = useDoc<any>(settingsDocRef);

  const currentYear = settingsData?.currentFiscalYear || new Date().getFullYear();
  const [selectedYear, setSelectedYear] = React.useState(currentYear);
  const years = Array.from({ length: 10 }, (_, i) => currentYear - i);

  React.useEffect(() => {
    setSelectedYear(currentYear);
  }, [currentYear]);

  const employeesQuery = useMemoFirebase(() => isUserLoading ? null : collection(firestore, 'employees'), [firestore, isUserLoading]);
  const { data: employeesData, isLoading: employeesLoading } = useCollection<any>(employeesQuery);

  const departmentsQuery = useMemoFirebase(() => isUserLoading ? null : collection(firestore, 'departments'), [firestore, isUserLoading]);
  const { data: departmentsData, isLoading: departmentsLoading } = useCollection<any>(departmentsQuery);

  const payrollRunsQuery = useMemoFirebase(() => isUserLoading ? null : collection(firestore, 'payroll_runs'), [firestore, isUserLoading]);
  const { data: payrollRunsData, isLoading: payrollsLoading } = useCollection<any>(payrollRunsQuery);
  
  const isLoading = isUserLoading || employeesLoading || departmentsLoading || payrollsLoading || settingsLoading;

  chartConfig.employees.label = dict.dashboard.employeesChartLabel;
  chartConfig.salary.label = dict.dashboard.salaryChartLabel;
  
  const { totalEmployees } = React.useMemo(() => {
    if (!employeesData) return { totalEmployees: 0 };
    return { totalEmployees: employeesData.length };
  }, [employeesData]);

  const { totalPayroll } = React.useMemo(() => {
    if (!payrollRunsData) return { totalPayroll: 0 };
    const latestOverallPayroll = payrollRunsData.length > 0 
      ? [...payrollRunsData].sort((a, b) => (b.paymentDate?.toDate ? b.paymentDate.toDate() : new Date(b.paymentDate)).getTime() - (a.paymentDate?.toDate ? a.paymentDate.toDate() : new Date(a.paymentDate)).getTime())[0]
      : null;
    return { totalPayroll: latestOverallPayroll?.totalNetSalary || 0 };
  }, [payrollRunsData]);

  const salaryTrendData = React.useMemo(() => {
    if (!payrollRunsData) return [];
    const yearFilteredPayrolls = payrollRunsData.filter(p => {
        const pDate = p.paymentDate?.toDate ? p.paymentDate.toDate() : new Date(p.paymentDate);
        return pDate.getFullYear() === selectedYear;
    });
    const sortedPayrolls = [...yearFilteredPayrolls].sort((a, b) => {
        const dateA = a.paymentDate?.toDate ? a.paymentDate.toDate() : new Date(a.paymentDate);
        const dateB = b.paymentDate?.toDate ? b.paymentDate.toDate() : new Date(b.paymentDate);
        return dateA.getTime() - dateB.getTime();
    });
    return sortedPayrolls.slice(-12).map(p => ({
        month: (p.paymentDate?.toDate ? p.paymentDate.toDate() : new Date(p.paymentDate)).toLocaleString('default', { month: 'short' }),
        salary: p.totalNetSalary,
    }));
  }, [payrollRunsData, selectedYear]);

  const employeeByDeptData = React.useMemo(() => {
    if (!employeesData || !departmentsData) return [];
    const deptCounts = departmentsData.map(dept => {
      const count = employeesData.filter(emp => emp.departmentId === dept.id).length;
      return { name: dept.name, count };
    });
    return deptCounts;
  }, [employeesData, departmentsData]);


  return (
    <div className="space-y-10">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <StatCard isLoading={isLoading} label={dict.dashboard.totalEmployees} value={totalEmployees.toLocaleString()} icon={<Users size={28} />} color="blue" />
        <StatCard isLoading={isLoading} label={dict.dashboard.totalPayrollLatest} value={`${dict.common.sdg} ${totalPayroll > 1000000 ? `${(totalPayroll/1000000).toFixed(1)}M` : totalPayroll.toLocaleString()}`} icon={<DollarSign size={28} />} color="emerald" />
        <StatCard isLoading={true} label={dict.dashboard.archivedFiles} value={"-"} icon={<Archive size={28} />} color="purple" />
        <StatCard isLoading={true} label={dict.dashboard.purchaseOrders} value={"-"} icon={<Package size={28} />} color="orange" />
      </div>

       <div className="bg-white rounded-[40px] border border-slate-200 shadow-xl shadow-slate-200/40 p-10 min-h-[400px]">
         <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-black text-slate-900 tracking-tighter">
              {dict.dashboard.salaryTrend.replace('{year}', selectedYear.toString())}
            </h2>
             <Select value={selectedYear.toString()} onValueChange={(value) => setSelectedYear(Number(value))}>
                <SelectTrigger className="w-[180px] rounded-xl">
                  <SelectValue placeholder={dict.dashboard.selectYear} />
                </SelectTrigger>
                <SelectContent>
                  {years.map(year => (
                    <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
         </div>
          {isLoading ? <Skeleton className="h-[350px] w-full" /> : (
            <ChartContainer config={chartConfig} className="h-[350px] w-full">
              <LineChart accessibilityLayer data={salaryTrendData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                <CartesianGrid vertical={false} />
                  <XAxis dataKey="month" tickLine={false} tickMargin={10} axisLine={false} />
                <YAxis domain={['dataMin - 100000', 'dataMax + 100000']} tickFormatter={(value) => `${Number(value) / 1000000}M`} />
                <ChartTooltip content={<ChartTooltipContent formatter={(value) => `${dict.common.sdg} ${Number(value).toLocaleString()}`} />} />
                <Line type="monotone" dataKey="salary" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ r: 5, fill: 'hsl(var(--primary))', stroke: 'white', strokeWidth: 2 }} />
              </LineChart>
            </ChartContainer>
          )}
      </div>
      
       <div className="bg-white rounded-[40px] border border-slate-200 shadow-xl shadow-slate-200/40 p-10 min-h-[400px]">
         <div className="mb-8">
            <h2 className="text-2xl font-black text-slate-900 tracking-tighter">
              {dict.dashboard.employeesByDepartment}
            </h2>
         </div>
          {isLoading ? <Skeleton className="h-[350px] w-full" /> : (
            <ChartContainer config={chartConfig} className="h-[350px] w-full">
              <BarChart accessibilityLayer data={employeeByDeptData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="name" tickLine={false} tickMargin={10} axisLine={false} angle={-45} textAnchor="end" height={60} />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={8} />
              </BarChart>
            </ChartContainer>
          )}
      </div>

    </div>
  );
}

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/page-header";

const salaryReport = [
  { department: "Engineering", totalSalary: "1,200,000", employeeCount: 45 },
  { department: "Faculty of Arts", totalSalary: "1,800,000", employeeCount: 78 },
  { department: "Administration", totalSalary: "750,000", employeeCount: 32 },
];

export default function ReportsPage() {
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
                  Summary of salary distribution across departments for the current month.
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
                  {salaryReport.map((row) => (
                    <TableRow key={row.department}>
                      <TableCell className="font-medium">{row.department}</TableCell>
                      <TableCell>{row.totalSalary}</TableCell>
                      <TableCell>{row.employeeCount}</TableCell>
                    </TableRow>
                  ))}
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

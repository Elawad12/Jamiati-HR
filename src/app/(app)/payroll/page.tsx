import { PlusCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/page-header";

const payrollHistory = [
  { id: "PAY-0624", period: "June 2024", runDate: "2024-06-28", amount: "4,700,000", status: "Paid" },
  { id: "PAY-0524", period: "May 2024", runDate: "2024-05-29", amount: "4,400,000", status: "Paid" },
  { id: "PAY-0424", period: "April 2024", runDate: "2024-04-28", amount: "4,500,000", status: "Paid" },
  { id: "PAY-0324", period: "March 2024", runDate: "2024-03-29", amount: "4,100,000", status: "Paid" },
  { id: "PAY-0224", period: "February 2024", runDate: "2024-02-27", amount: "4,200,000", status: "Paid" },
];

export default function PayrollPage() {
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <PageHeader title="Payroll">
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Run New Payroll
        </Button>
      </PageHeader>
       <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Last Payroll Amount</CardDescription>
            <CardTitle className="text-3xl">SDG 4.7M</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">For June 2024</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Next Payroll Date</CardDescription>
            <CardTitle className="text-3xl">July 28, 2024</CardTitle>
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
                <TableHead>Total Amount (SDG)</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payrollHistory.map((run) => (
                <TableRow key={run.id}>
                  <TableCell className="font-medium">{run.period}</TableCell>
                  <TableCell>{run.runDate}</TableCell>
                  <TableCell>{run.amount}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{run.status}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

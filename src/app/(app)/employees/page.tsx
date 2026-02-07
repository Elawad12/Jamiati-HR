"use client";

import {
  MoreHorizontal,
  PlusCircle,
  Search
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/page-header";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PlaceHolderImages } from "@/lib/placeholder-images";


const rawEmployees = [
  { id: "EMP001", name: "Fatima Al-Sayed", email: "fatima.alsayed@example.com", department: "Faculty of Arts", title: "Professor", status: "Active", avatarId: "emp-avatar-1" },
  { id: "EMP002", name: "Ahmed Ibrahim", email: "ahmed.ibrahim@example.com", department: "Engineering", title: "Lecturer", status: "Active", avatarId: "emp-avatar-2" },
  { id: "EMP003", name: "Zainab Mahmoud", email: "zainab.mahmoud@example.com", department: "Administration", title: "HR Coordinator", status: "Active", avatarId: "emp-avatar-3" },
  { id: "EMP004", name: "Youssef Hassan", email: "youssef.hassan@example.com", department: "Faculty of Science", title: "Lab Technician", status: "On Leave", avatarId: "emp-avatar-4" },
  { id: "EMP005", name: "Nour Khalil", email: "nour.khalil@example.com", department: "Support Staff", title: "IT Support Specialist", status: "Active", avatarId: "emp-avatar-5" },
];

const employees = rawEmployees.map(emp => {
    const placeholder = PlaceHolderImages.find(p => p.id === emp.avatarId);
    return { ...emp, avatarUrl: placeholder?.imageUrl, avatarHint: placeholder?.imageHint };
});

export default function EmployeesPage() {
  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <PageHeader title="Employees">
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Employee
        </Button>
      </PageHeader>
      <Card>
        <CardHeader>
          <CardTitle>Employee Management</CardTitle>
          <CardDescription>
            View, search, and manage all university employees.
          </CardDescription>
          <div className="relative mt-4">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search employees..." className="w-full rounded-lg bg-background pl-8 md:w-1/3" />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead className="hidden md:table-cell">Department</TableHead>
                <TableHead className="hidden md:table-cell">Job Title</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {employees.map((employee) => (
                <TableRow key={employee.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarImage src={employee.avatarUrl} alt={employee.name} data-ai-hint={employee.avatarHint} />
                        <AvatarFallback>{employee.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="grid gap-0.5">
                        <p className="font-medium">{employee.name}</p>
                        <p className="text-sm text-muted-foreground">{employee.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">{employee.department}</TableCell>
                  <TableCell className="hidden md:table-cell">{employee.title}</TableCell>
                  <TableCell>
                    <Badge variant={employee.status === "Active" ? "secondary" : "outline"}>
                      {employee.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button aria-haspopup="true" size="icon" variant="ghost">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Toggle menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem>Edit</DropdownMenuItem>
                        <DropdownMenuItem>View Profile</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">Deactivate</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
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

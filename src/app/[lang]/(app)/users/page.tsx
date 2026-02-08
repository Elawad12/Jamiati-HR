"use client";

import {
  MoreHorizontal,
  Search,
  Trash2,
  UserCog,
  UserPlus,
} from "lucide-react";
import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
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
import { useCollection, useFirestore, useMemoFirebase, deleteDocumentNonBlocking, useUser } from "@/firebase";
import { collection, doc } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { EditUserForm } from "@/components/edit-user-form";
import { Badge } from "@/components/ui/badge";
import { AddUserForm } from "@/components/add-user-form";
import { useDictionary } from "@/components/dictionary-provider";
import { Locale } from "@/i18n-config";
import { useParams } from "next/navigation";

export default function UsersPage() {
  const params = useParams();
  const lang = params.lang as Locale;
  const dict = useDictionary();
  const [addDialogOpen, setAddDialogOpen] = React.useState(false);
  const [editDialogOpen, setEditDialogOpen] = React.useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [selectedUser, setSelectedUser] = React.useState<any | null>(null);
  const [userToDelete, setUserToDelete] = React.useState<any | null>(null);
  const [searchTerm, setSearchTerm] = React.useState("");
  const firestore = useFirestore();
  const { toast } = useToast();
  const { isUserLoading } = useUser();

  const usersQuery = useMemoFirebase(() => isUserLoading ? null : collection(firestore, 'users'), [firestore, isUserLoading]);
  const { data: usersData, isLoading: usersLoading } = useCollection<any>(usersQuery);

  const rolesQuery = useMemoFirebase(() => isUserLoading ? null : collection(firestore, 'roles'), [firestore, isUserLoading]);
  const { data: rolesData, isLoading: rolesLoading } = useCollection<any>(rolesQuery);

  const isLoading = isUserLoading || usersLoading || rolesLoading;
  
  const handleEdit = (user: any) => {
    setSelectedUser(user);
    setEditDialogOpen(true);
  };
  
  const handleDeleteRequest = (user: any) => {
    setUserToDelete(user);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!userToDelete || !firestore) return;
    const userDocRef = doc(firestore, 'users', userToDelete.id);
    deleteDocumentNonBlocking(userDocRef);
    toast({
        variant: "destructive",
        title: dict.users.toasts.userDeleted,
        description: dict.users.toasts.userDeletedDescription.replace('{username}', userToDelete.username),
    });
    setDeleteDialogOpen(false);
    setUserToDelete(null);
  };

  const users = React.useMemo(() => {
    if (!usersData || !rolesData) {
        return [];
    }
    const allUsers = usersData.map(usr => {
        const role = rolesData.find(r => r.id === usr.roleId);
        return {
            ...usr,
            roleName: role?.name || dict.users.noRole,
        };
    });

    if (!searchTerm) {
        return allUsers;
    }

    return allUsers.filter(user => 
        (user.username && user.username.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (user.email && user.email.toLowerCase().includes(searchTerm.toLowerCase()))
    );

  }, [usersData, rolesData, searchTerm, dict]);

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <PageHeader title={dict.users.title}>
         <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <UserPlus className="mr-2 h-4 w-4" /> {dict.users.addUser}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>{dict.users.dialogs.addTitle}</DialogTitle>
              <DialogDescription>
                  {dict.users.dialogs.addDescription}
              </DialogDescription>
            </DialogHeader>
            <AddUserForm roles={rolesData || []} onSuccess={() => setAddDialogOpen(false)} />
          </DialogContent>
        </Dialog>
      </PageHeader>
      <Card>
        <CardHeader>
          <CardTitle>{dict.users.manageTitle}</CardTitle>
          <CardDescription>
            {dict.users.manageDescription}
          </CardDescription>
          <div className="relative mt-4">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder={dict.users.searchPlaceholder}
              className="w-full rounded-lg bg-background pl-8 md:w-1/3"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{dict.users.table.username}</TableHead>
                <TableHead className="hidden md:table-cell">{dict.users.table.email}</TableHead>
                <TableHead>{dict.users.table.role}</TableHead>
                <TableHead>
                  <span className="sr-only">{dict.common.actions}</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                    <TableCell>
                      <div className="flex justify-end">
                        <Skeleton className="h-8 w-8" />
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : users.length > 0 ? (
                users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.username}</TableCell>
                    <TableCell className="hidden md:table-cell">{user.email}</TableCell>
                    <TableCell>
                      <Badge variant={user.roleName === dict.users.noRole ? "outline" : "secondary"}>{user.roleName}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button aria-haspopup="true" size="icon" variant="ghost">
                              <MoreHorizontal className="h-4 w-4" />
                              <span className="sr-only">Toggle menu</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>{dict.common.actions}</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => handleEdit(user)}>
                              <UserCog className="mr-2 h-4 w-4" />
                              <span>{dict.users.actions.assignRole}</span>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                             <DropdownMenuItem className="text-destructive" onClick={() => handleDeleteRequest(user)}>
                                <Trash2 className="mr-2 h-4 w-4" />
                                <span>{dict.users.actions.deleteUser}</span>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center">
                    {dict.users.noUsers}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>{dict.users.dialogs.editTitle}</DialogTitle>
              <DialogDescription>
                  {dict.users.dialogs.editDescription.replace('{username}', selectedUser?.username)}
              </DialogDescription>
            </DialogHeader>
            {selectedUser && (
              <EditUserForm 
                user={selectedUser}
                roles={rolesData || []}
                onSuccess={() => setEditDialogOpen(false)}
              />
            )}
          </DialogContent>
        </Dialog>

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{dict.users.dialogs.deleteTitle}</AlertDialogTitle>
              <AlertDialogDescription>
                {dict.users.dialogs.deleteDescription.replace('{username}', userToDelete?.username)}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setUserToDelete(null)}>{dict.common.cancel}</AlertDialogCancel>
              <AlertDialogAction variant="destructive" onClick={handleConfirmDelete}>{dict.common.delete}</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
    </div>
  );
}

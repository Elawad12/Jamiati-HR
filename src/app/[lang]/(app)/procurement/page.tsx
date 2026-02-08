"use client";

import { useDictionary } from "@/components/dictionary-provider";
import React from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { FilePlus } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const procurementFormSchema = z.object({
  itemName: z.string().min(1, { message: 'Item name is required.' }),
  quantity: z.coerce.number().positive({ message: 'Quantity must be a positive number.' }),
  department: z.string().min(1, { message: 'Department is required.' }),
  notes: z.string().optional(),
});

const ProcurementForm = () => {
    const dict = useDictionary();
    const form = useForm<z.infer<typeof procurementFormSchema>>({
        resolver: zodResolver(procurementFormSchema),
        defaultValues: {
            itemName: "",
            quantity: 1,
            department: "",
            notes: "",
        },
    });

    function onSubmit(values: z.infer<typeof procurementFormSchema>) {
        // This is a placeholder. In a real app, you'd save this to Firestore.
        console.log(values);
        alert(dict.procurement.form.submitSuccess);
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                <FormField control={form.control} name="itemName" render={({ field }) => (
                    <FormItem>
                        <FormLabel>{dict.procurement.form.itemName}</FormLabel>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )}/>
                <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="quantity" render={({ field }) => (
                        <FormItem>
                            <FormLabel>{dict.procurement.form.quantity}</FormLabel>
                            <FormControl><Input type="number" {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )}/>
                     <FormField control={form.control} name="department" render={({ field }) => (
                        <FormItem>
                            <FormLabel>{dict.procurement.form.department}</FormLabel>
                            <FormControl><Input {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )}/>
                </div>
                 <FormField control={form.control} name="notes" render={({ field }) => (
                    <FormItem>
                        <FormLabel>{dict.procurement.form.notes}</FormLabel>
                        <FormControl><Textarea {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )}/>
                <Button type="submit" className="w-full">{dict.procurement.form.save}</Button>
            </form>
        </Form>
    );
}

export default function ProcurementPage() {
    const dict = useDictionary();
    return (
        <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
            <PageHeader title={dict.nav.procurement}>
                 <Dialog>
                    <DialogTrigger asChild>
                        <Button>
                          <FilePlus size={20} />
                          <span>{dict.procurement.addRequest}</span>
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-lg">
                        <DialogHeader>
                            <DialogTitle>{dict.procurement.addTitle}</DialogTitle>
                            <DialogDescription>{dict.procurement.addDescription}</DialogDescription>
                        </DialogHeader>
                        <ProcurementForm />
                    </DialogContent>
                </Dialog>
            </PageHeader>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                 <Card>
                    <CardContent className="p-6">
                        <p className="text-emerald-700 font-bold">{dict.procurement?.pendingRequests || 'Pending Requests'}</p>
                        <h4 className="text-3xl font-black text-emerald-800 mt-2">12</h4>
                    </CardContent>
                </Card>
                 <Card>
                    <CardContent className="p-6">
                        <p className="text-blue-700 font-bold">{dict.procurement?.activeVendors || 'Active Vendors'}</p>
                        <h4 className="text-3xl font-black text-blue-800 mt-2">45</h4>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-6">
                        <p className="text-purple-700 font-bold">{dict.procurement?.totalInventoryValue || 'Total Inventory Value'}</p>
                        <h4 className="text-3xl font-black text-purple-800 mt-2">SDG 2.4M</h4>
                    </CardContent>
                </Card>
            </div>
             <Card className="mt-8">
                <CardHeader>
                    <CardTitle>{dict.procurement.addTitle}</CardTitle>
                    <CardDescription>{dict.procurement.addDescription}</CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-center min-h-[300px]">
                    <div className="text-center text-muted-foreground">
                        <p>{dict.common.loading}</p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

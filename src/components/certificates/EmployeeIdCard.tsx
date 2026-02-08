'use client';

import Image from 'next/image';
import { format } from 'date-fns';
import { useDictionary } from '@/components/dictionary-provider';
import { Phone, Home } from 'lucide-react';

export const EmployeeIdCard = ({ employee, settings }: { employee: any, settings: any }) => {
    const dict = useDictionary();
    if (!employee || !settings) return null;

    const expiryDate = new Date();
    expiryDate.setFullYear(expiryDate.getFullYear() + 2); // Valid for 2 years
    const formattedExpiryDate = format(expiryDate, "MM/yy");
    
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(employee.id)}&qzone=1`;

    return (
        <div className="p-4 bg-gray-100 font-sans" dir={dict.common.dir}>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Front of Card */}
                <div className="w-[3.375in] h-[2.125in] bg-white rounded-xl shadow-lg p-3 flex flex-col relative overflow-hidden">
                    <div className="absolute -top-10 -right-10 rtl:-left-10 rtl:right-auto w-32 h-32 bg-primary/10 rounded-full"></div>
                    <div className="absolute -bottom-12 -left-8 rtl:-right-8 rtl:left-auto w-32 h-32 bg-primary/5 rounded-full"></div>

                    <div className="flex items-center gap-2 border-b border-gray-200 pb-2">
                        {settings.logoUrl && (
                            <Image src={settings.logoUrl} alt="Logo" width={32} height={32} className="object-contain" />
                        )}
                        <h1 className="text-sm font-bold text-primary">{settings.universityName}</h1>
                    </div>

                    <div className="flex-grow flex items-center gap-4 pt-2">
                        <div className="w-24 h-24 rounded-md overflow-hidden border-2 border-primary/20 shrink-0">
                             <Image src={employee.avatarUrl} alt={employee.name} width={96} height={96} className="object-cover w-full h-full" />
                        </div>
                        <div className={`flex-1 ${dict.common.dir === 'rtl' ? 'text-right' : 'text-left'}`}>
                            <h2 className="text-xl font-bold text-gray-800">{employee.name}</h2>
                            <p className="text-sm font-medium text-gray-600">{employee.jobTitle}</p>
                            <p className="text-xs text-gray-500 mt-1">{employee.department}</p>
                        </div>
                    </div>
                </div>

                {/* Back of Card */}
                 <div className="w-[3.375in] h-[2.125in] bg-white rounded-xl shadow-lg p-3 flex flex-col relative overflow-hidden">
                    <div className="h-8 bg-gray-800 absolute top-4 left-0 right-0"></div>

                    <div className="flex-grow flex items-end justify-between pt-14">
                        <div className="flex flex-col justify-end">
                             <p className="text-xs text-gray-500">{dict.idCard.employeeId}: {employee.id}</p>
                             <div className="mt-2">
                                <Image src={qrCodeUrl} alt="QR Code" width={80} height={80} />
                             </div>
                        </div>

                        <div className={`text-xs ${dict.common.dir === 'rtl' ? 'text-left' : 'text-right'} text-gray-600 space-y-2`}>
                             <p className={`flex items-center ${dict.common.dir === 'rtl' ? 'justify-start' : 'justify-end'} gap-1.5`}>
                                <span>{employee.phoneNumber || 'N/A'}</span>
                                <Phone className="w-3 h-3 text-gray-400" />
                            </p>
                             <p className={`flex items-center ${dict.common.dir === 'rtl' ? 'justify-start' : 'justify-end'} gap-1.5`}>
                                <span>{employee.address || 'N/A'}</span>
                                <Home className="w-3 h-3 text-gray-400" />
                             </p>
                        </div>
                    </div>

                    <div className="border-t border-gray-200 mt-2 pt-2 text-xs">
                        <p className="text-gray-500 leading-tight">{dict.idCard.authorization}</p>
                        <p className="font-semibold mt-1">{dict.idCard.validThru}: {formattedExpiryDate}</p>
                    </div>
                 </div>

             </div>
        </div>
    );
};

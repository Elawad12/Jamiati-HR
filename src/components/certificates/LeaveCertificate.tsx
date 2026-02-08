'use client';

import { format } from 'date-fns';
import { useDictionary } from '@/components/dictionary-provider';

export const LeaveCertificate = ({ employee, leave, settings, type }: { employee: any, leave: any, settings: any, type: 'internal' | 'external' }) => {
    const dict = useDictionary();
    if (!employee || !settings || !leave) return (
        <div className="p-12 text-center text-red-500">
            {dict.certificates.leave.error}
        </div>
    );

    const today = format(new Date(), "MMMM dd, yyyy");
    const universityName = settings.universityName || `[${dict.settings.general.universityName}]`;
    const startDate = leave.startDate?.toDate ? format(leave.startDate.toDate(), "MMMM dd, yyyy") : `[${dict.leaves.form.startDate}]`;
    const endDate = leave.endDate?.toDate ? format(leave.endDate.toDate(), "MMMM dd, yyyy") : `[${dict.leaves.form.endDate}]`;
    const leaveType = dict.leaves.leaveTypes[leave.leaveType as keyof typeof dict.leaves.leaveTypes] || leave.leaveType;

    return (
        <div className="bg-white p-12 text-gray-800" dir={dict.common.dir}>
            <header className="mb-12" dir={dict.common.dir}>
                <div className={`flex items-center justify-between border-b-2 border-primary pb-4 ${dict.common.dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                    <div className={`${dict.common.dir === 'rtl' ? 'text-right' : 'text-left'}`}>
                        <h1 className="text-3xl font-bold text-primary">{universityName}</h1>
                        <h2 className="text-xl text-gray-600">{dict.certificates.hrManagement}</h2>
                    </div>
                    {settings.logoUrl && (
                        <img src={settings.logoUrl} alt="Logo" className="h-24 w-24 object-contain" />
                    )}
                </div>
            </header>

            <div className="text-center mb-12">
                <h3 className="text-2xl font-bold underline underline-offset-8">
                    {dict.certificates.leave.title}
                    <span className="text-base font-normal no-underline ml-2 rtl:mr-2">
                        {type === 'internal' ? `(${dict.reports.certificates.internal})` : `(${dict.reports.certificates.external})`}
                    </span>
                </h3>
            </div>
            
            <p className="text-lg leading-relaxed mb-6">{dict.certificates.date.replace('{date}', today)}</p>

            <main className="text-lg leading-loose">
                <p>
                    {dict.certificates.leave.body1
                        .replace('{universityName}', universityName)
                        .replace('{employeeName}', employee.name)
                        .replace('{jobTitle}', employee.jobTitle)
                    }
                </p>
                <p className="mt-4">
                    {dict.certificates.leave.body2
                        .replace('{leaveType}', leaveType)
                        .replace('{startDate}', startDate)
                        .replace('{endDate}', endDate)
                    }
                </p>
                <p className="mt-6">{dict.certificates.basedOnRequest}</p>
            </main>
            
            <footer className={`mt-24 ${dict.common.dir === 'rtl' ? 'text-left' : 'text-right'}`}>
                 <div className='inline-block text-center'>
                    <p className="text-lg font-semibold">{dict.certificates.signature}</p>
                    <p className="mt-2">{universityName}</p>
                    <div className="mt-8 border-t-2 border-gray-300 w-48"></div>
                    <p className="mt-2">{dict.certificates.signatureStamp}</p>
                </div>
            </footer>
        </div>
    );
}

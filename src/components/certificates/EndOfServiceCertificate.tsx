'use client';

import { format } from 'date-fns';
import { useDictionary } from '@/components/dictionary-provider';

export const EndOfServiceCertificate = ({ employee, settings }: { employee: any, settings: any }) => {
    const dict = useDictionary();
    if (!employee || !settings) return null;

    const today = format(new Date(), "MMMM dd, yyyy");
    const hireDate = employee.hireDate ? format(new Date(employee.hireDate), "MMMM dd, yyyy") : `[${dict.employeeProfile.details.hireDate}]`;
    const terminationDate = employee.terminationDate ? format(new Date(employee.terminationDate), "MMMM dd, yyyy") : today;
    const universityName = settings.universityName || `[${dict.settings.general.universityName}]`;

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

            <div className="mb-12">
                <h3 className="text-xl font-bold">{dict.certificates.endOfService.recipient}</h3>
                <p className="mt-2">{dict.certificates.endOfService.respected}</p>
            </div>
            
            <p className="text-lg leading-relaxed mb-6">{dict.certificates.date.replace('{date}', today)}</p>
            <p className="text-lg leading-relaxed mb-6 font-bold text-center">{dict.certificates.endOfService.subject}</p>


            <main className="text-lg leading-loose">
                <p>{dict.certificates.endOfService.body1}</p>
                <ul className="list-inside my-4 space-y-2">
                    <li><span className="font-bold">{dict.certificates.endOfService.employeeName.replace('{name}', '')}</span> {employee.name}</li>
                    <li><span className="font-bold">{dict.certificates.endOfService.employeeJob.replace('{job}', '')}</span> {employee.jobTitle}</li>
                </ul>
                <p>
                    {dict.certificates.endOfService.body2
                        .replace('{universityName}', universityName)
                        .replace('{terminationDate}', terminationDate)
                        .replace('{hireDate}', hireDate)
                    }
                </p>
                <p className="mt-4">
                    {dict.certificates.endOfService.body3}
                </p>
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

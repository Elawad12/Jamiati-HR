'use client';

import { format } from 'date-fns';
import { useDictionary, useLang } from '@/components/dictionary-provider';

export const ExperienceCertificate = ({ employee, settings }: { employee: any, settings: any }) => {
    const dict = useDictionary();
    const lang = useLang();
    if (!employee || !settings) return null;

    const today = format(new Date(), "MMMM dd, yyyy");
    const hireDate = employee.hireDate ? format(new Date(employee.hireDate), "MMMM dd, yyyy") : `[${dict.employeeProfile.details.hireDate}]`;
    const universityName = settings.universityName || `[${dict.settings.general.universityName}]`;

    const terminationDateText = employee.terminationDate
        ? (lang === 'ar' ? ` وحتى تاريخ ${format(new Date(employee.terminationDate), "MMMM dd, yyyy")}` : ` until ${format(new Date(employee.terminationDate), "MMMM dd, yyyy")}`)
        : (lang === 'ar' ? " وحتى تاريخه" : " and is currently employed with us");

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
                <h3 className="text-2xl font-bold underline underline-offset-8">{dict.certificates.experience.title}</h3>
            </div>
            
            <p className="text-lg leading-relaxed mb-6">{dict.certificates.date.replace('{date}', today)}</p>

            <main className="text-lg leading-loose">
                <p>
                    {dict.certificates.experience.body1
                        .replace('{universityName}', universityName)
                        .replace('{employeeName}', employee.name)
                    }
                </p>
                <p>
                    {dict.certificates.experience.body2
                        .replace('{jobTitle}', employee.jobTitle)
                        .replace('{hireDate}', hireDate)
                        .replace('{terminationDateText}', terminationDateText)
                    }
                </p>
                <p className="mt-4">{dict.certificates.experience.body3}</p>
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

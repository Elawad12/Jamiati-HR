import { format } from 'date-fns';

export const EndOfServiceCertificate = ({ employee, settings }: { employee: any, settings: any }) => {
    if (!employee || !settings) return null;

    const today = format(new Date(), "MMMM dd, yyyy");
    const hireDate = employee.hireDate ? format(new Date(employee.hireDate), "MMMM dd, yyyy") : "[Hire Date]";
    const terminationDate = employee.terminationDate ? format(new Date(employee.terminationDate), "MMMM dd, yyyy") : today;
    const universityName = settings.universityName || "[University Name]";

    return (
        <div className="bg-white p-12 text-gray-800" dir="rtl">
            <header className="text-center mb-12 flex flex-col items-center">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-16 w-16 text-gray-800">
                    <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
                    <path d="M2 17l10 5 10-5"></path>
                    <path d="M2 12l10 5 10-5"></path>
                </svg>
                <h1 className="text-3xl font-bold mt-4">{universityName}</h1>
                <h2 className="text-2xl mt-2">إدارة الموارد البشرية</h2>
            </header>

            <div className="mb-12">
                <h3 className="text-xl font-bold">السيد/ مدير الصندوق القومي للتأمينات الاجتماعية،،،</h3>
                <p className="mt-2">المحترم،</p>
            </div>
            
            <p className="text-lg leading-relaxed mb-6">التاريخ: {today}</p>
            <p className="text-lg leading-relaxed mb-6 font-bold text-center">الموضوع: إخلاء طرف</p>


            <main className="text-lg leading-loose">
                <p>بالإشارة إلى الموضوع أعلاه، نفيدكم بأن المذكور أدناه:</p>
                <ul className="list-inside my-4 space-y-2">
                    <li><span className="font-bold">الاسم:</span> {employee.name}</li>
                    <li><span className="font-bold">الوظيفة:</span> {employee.jobTitle}</li>
                </ul>
                <p>
                    قد انتهت خدمته بـ <span className="font-bold">{universityName}</span> اعتباراً من تاريخ <span className="font-bold">{terminationDate}</span>.
                    وكان قد التحق بالعمل لدينا بتاريخ <span className="font-bold">{hireDate}</span>.
                </p>
                <p className="mt-4">
                    نرجو التكرم بعمل اللازم من طرفكم لإكمال إجراءات تصفية مستحقاته التأمينية.
                </p>
            </main>
            
            <footer className="mt-24 text-left" dir="ltr">
                <p className="text-lg font-semibold">Human Resources Manager</p>
                <p className="mt-2">{universityName}</p>
                <div className="mt-8 border-t-2 border-gray-300 w-48"></div>
                <p className="mt-2">Signature & Stamp</p>
            </footer>
        </div>
    );
}

    
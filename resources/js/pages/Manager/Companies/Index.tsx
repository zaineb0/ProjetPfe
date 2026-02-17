import { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Building, Users, FileText, ArrowRight, X, PlusCircle } from 'lucide-react';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";

interface User {
    id: number;
    name: string;
    email: string;
}

interface Company {
    id: number;
    name: string;
    tickets_count: number;
    users_count: number;
    is_active: boolean;
    users?: User[];
}

interface Props {
    companies: Company[];
}

export default function CompaniesIndex({ companies }: Props) {
    const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
    const [isSheetOpen, setIsSheetOpen] = useState(false);

    const breadcrumbs = [
        { title: 'Manager Dashboard', href: '/manager/dashboard' },
        { title: 'Companies', href: '/manager/companies' },
    ];

    const openQuickView = (company: Company) => {
        setSelectedCompany(company);
        setIsSheetOpen(true);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Company Management" />

            <div className="p-6 space-y-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold">Company Management</h1>
                        <p className="text-muted-foreground">Manage client organizations and view their history.</p>
                    </div>
                    <Link href="/manager/companies/create">
                        <Button className="flex items-center gap-2">
                            <PlusCircle className="w-4 h-4" />
                            Add Organization
                        </Button>
                    </Link>
                </div>

                <div className="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-xl shadow-sm overflow-hidden">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-400 font-medium border-b dark:border-gray-700">
                            <tr>
                                <th className="px-6 py-4">Company Name</th>
                                <th className="px-6 py-4 text-center">Users</th>
                                <th className="px-6 py-4 text-center">Total Tickets</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y dark:divide-gray-700 text-gray-600 dark:text-gray-300">
                            {companies.map((company) => (
                                <tr key={company.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors group">
                                    <td className="px-6 py-4 font-bold text-gray-900 dark:text-white">
                                        <div
                                            className="flex items-center gap-2 cursor-pointer hover:text-blue-600 transition-colors"
                                            onClick={() => openQuickView(company)}
                                        >
                                            <Building className="w-4 h-4 text-gray-400 group-hover:text-blue-500" />
                                            {company.name}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <button
                                            onClick={() => openQuickView(company)}
                                            className="inline-flex items-center justify-center gap-1 hover:text-blue-600 transition-colors"
                                        >
                                            <Users className="w-3 h-3 text-gray-400" />
                                            {company.users_count}
                                        </button>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex items-center justify-center gap-1">
                                            <FileText className="w-3 h-3 text-gray-400" />
                                            {company.tickets_count}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${company.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                            {company.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => openQuickView(company)}
                                            >
                                                Quick View
                                            </Button>
                                            <Link href={`/manager/companies/${company.id}`}>
                                                <Button variant="outline" size="sm">Details</Button>
                                            </Link>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Quick View Sheet */}
            <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                <SheetContent side="right" className="w-[400px] sm:w-[540px]">
                    <SheetHeader className="border-b pb-4 mb-4">
                        <SheetTitle className="flex items-center gap-2 text-2xl">
                            <Building className="w-6 h-6 text-blue-500" />
                            {selectedCompany?.name}
                        </SheetTitle>
                        <SheetDescription>
                            Quick overview of associated clients.
                        </SheetDescription>
                    </SheetHeader>

                    <div className="space-y-6">
                        <div>
                            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">
                                Registered Users ({selectedCompany?.users?.length || 0})
                            </h3>
                            <div className="space-y-3">
                                {selectedCompany?.users && selectedCompany.users.length > 0 ? (
                                    selectedCompany.users.map((user) => (
                                        <div key={user.id} className="p-4 rounded-lg border bg-card text-card-foreground shadow-sm hover:border-blue-400 transition-all flex justify-between items-center group">
                                            <div>
                                                <div className="font-semibold">{user.name}</div>
                                                <div className="text-sm text-muted-foreground">{user.email}</div>
                                            </div>
                                            <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
                                        <Users className="w-8 h-8 mx-auto mb-2 opacity-20" />
                                        No users found for this company.
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="pt-6 border-t font-medium">
                            <Link
                                href={selectedCompany ? `/manager/companies/${selectedCompany.id}` : '#'}
                                className="w-full"
                            >
                                <Button className="w-full flex items-center justify-center gap-2">
                                    View Full Analytics & History
                                    <ArrowRight className="w-4 h-4" />
                                </Button>
                            </Link>
                        </div>
                    </div>
                </SheetContent>
            </Sheet>
        </AppLayout>
    );
}

import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { KeyRound, Search, Calendar, Mail, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

interface ManagerAccount {
    id: number;
    email: string;
    password: string;
    created_at: string;
    updated_at: string;
}

interface UserManagementProps {
    accounts: ManagerAccount[];
}

export default function UserManagement({ accounts }: UserManagementProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [visiblePasswords, setVisiblePasswords] = useState<Set<number>>(new Set());

    const breadcrumbs = [
        { title: 'Manager Dashboard', href: '/manager/dashboard' },
        { title: 'User Management', href: '/manager/users' },
    ];

    const filteredAccounts = accounts.filter(account =>
        account.email.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const togglePasswordVisibility = (id: number) => {
        setVisiblePasswords(prev => {
            const newSet = new Set(prev);
            if (newSet.has(id)) {
                newSet.delete(id);
            } else {
                newSet.add(id);
            }
            return newSet;
        });
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="User Management" />

            <div className="p-6 space-y-6 max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                            <KeyRound className="w-8 h-8 text-primary" />
                            User Management
                        </h1>
                        <p className="text-muted-foreground mt-1 text-lg">
                            View all user credentials saved in the system
                        </p>
                    </div>
                    <Badge variant="secondary" className="text-lg px-4 py-2">
                        Total: {accounts.length} account{accounts.length !== 1 ? 's' : ''}
                    </Badge>
                </div>

                {/* Search Bar */}
                <Card>
                    <CardContent className="pt-6">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                            <Input
                                type="text"
                                placeholder="Search by email..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Credentials Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Saved Credentials</CardTitle>
                        <CardDescription>
                            All user credentials are stored in plain text for manager access
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-muted/50">
                                    <tr>
                                        <th className="px-4 py-3 text-left font-semibold">ID</th>
                                        <th className="px-4 py-3 text-left font-semibold">Email</th>
                                        <th className="px-4 py-3 text-left font-semibold">Password</th>
                                        <th className="px-4 py-3 text-left font-semibold">Created</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {filteredAccounts.length > 0 ? (
                                        filteredAccounts.map((account) => (
                                            <tr key={account.id} className="hover:bg-muted/30 transition-colors">
                                                <td className="px-4 py-3 font-mono text-muted-foreground">
                                                    #{account.id}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-2">
                                                        <Mail className="w-4 h-4 text-muted-foreground" />
                                                        <span className="font-medium">{account.email}</span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-2">
                                                        <code className="bg-muted px-2 py-1 rounded font-mono text-sm">
                                                            {visiblePasswords.has(account.id)
                                                                ? account.password
                                                                : '••••••••'}
                                                        </code>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => togglePasswordVisibility(account.id)}
                                                            className="h-8 w-8 p-0"
                                                        >
                                                            {visiblePasswords.has(account.id) ? (
                                                                <EyeOff className="w-4 h-4" />
                                                            ) : (
                                                                <Eye className="w-4 h-4" />
                                                            )}
                                                        </Button>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-2 text-muted-foreground">
                                                        <Calendar className="w-4 h-4" />
                                                        <span className="text-sm">{formatDate(account.created_at)}</span>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={4} className="px-4 py-10 text-center text-muted-foreground">
                                                {searchQuery ? 'No accounts found matching your search.' : 'No accounts saved yet.'}
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>

                {/* Security Warning */}
                <Card className="border-yellow-200 bg-yellow-50/50">
                    <CardContent className="pt-6">
                        <div className="flex items-start gap-3">
                            <KeyRound className="w-5 h-5 text-yellow-600 mt-0.5" />
                            <div>
                                <h3 className="font-semibold text-yellow-900">Security Notice</h3>
                                <p className="text-sm text-yellow-800 mt-1">
                                    Passwords are stored in plain text for manager access. This information should be kept confidential and only accessed when necessary for legitimate support purposes.
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}

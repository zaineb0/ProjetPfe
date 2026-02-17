import { Head, useForm, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Users, ArrowLeft, Save, Loader2, ShieldAlert } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'react-hot-toast';

interface Company {
    id: number;
    name: string;
}

interface Client {
    id: number;
    name: string;
    email: string;
    phone?: string;
    company_id: number;
    is_active: boolean;
}

interface Props {
    client: Client;
    companies: Company[];
}

export default function ClientEdit({ client, companies }: Props) {
    const breadcrumbs = [
        { title: 'Manager Dashboard', href: '/manager/dashboard' },
        { title: 'Clients', href: '/manager/clients' },
        { title: `Edit ${client.name}`, href: `/manager/clients/${client.id}/edit` },
    ];

    const { data, setData, patch, processing, errors } = useForm({
        name: client.name,
        email: client.email,
        company_id: client.company_id.toString(),
        phone: client.phone || '',
        is_active: client.is_active,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        patch(`/manager/clients/${client.id}`, {
            onSuccess: () => toast.success('Client mis à jour avec succès.'),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit Client: ${client.name}`} />

            <div className="p-6 max-w-4xl mx-auto space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <Link href={`/manager/clients/${client.id}`} className="flex items-center text-muted-foreground hover:text-foreground mb-2 transition-colors">
                            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Client Profile
                        </Link>
                        <h1 className="text-3xl font-bold tracking-tight">Edit Client</h1>
                        <p className="text-muted-foreground mt-1">Update profile information for {client.name}.</p>
                    </div>
                </div>

                <form onSubmit={submit} className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Users className="w-5 h-5 text-blue-500" />
                                Personal Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Full Name</Label>
                                    <Input
                                        id="name"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        required
                                    />
                                    {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email address</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        required
                                    />
                                    {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="company_id">Associated Organization</Label>
                                    <Select
                                        value={data.company_id}
                                        onValueChange={(value) => setData('company_id', value)}
                                    >
                                        <SelectTrigger id="company_id">
                                            <SelectValue placeholder="Select a company" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {companies.map((company) => (
                                                <SelectItem key={company.id} value={company.id.toString()}>
                                                    {company.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.company_id && <p className="text-xs text-red-500">{errors.company_id}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="phone">Phone Number (optional)</Label>
                                    <Input
                                        id="phone"
                                        value={data.phone}
                                        onChange={(e) => setData('phone', e.target.value)}
                                    />
                                    {errors.phone && <p className="text-xs text-red-500">{errors.phone}</p>}
                                </div>
                            </div>

                            <div className="flex items-center space-x-2 pt-2">
                                <Checkbox
                                    id="is_active"
                                    checked={data.is_active}
                                    onCheckedChange={(checked) => setData('is_active', !!checked)}
                                />
                                <Label htmlFor="is_active">
                                    Account is active
                                </Label>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-red-200 dark:border-red-900/30">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-red-600">
                                <ShieldAlert className="w-5 h-5" />
                                Security Settings
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex justify-between items-center p-4 rounded-lg bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/20">
                                <div>
                                    <div className="font-semibold text-red-900 dark:text-red-400">Reset Password</div>
                                    <div className="text-sm text-red-700 dark:text-red-500/80">
                                        Generate a new random password and email it to the client.
                                    </div>
                                </div>
                                <Button
                                    type="button"
                                    variant="destructive"
                                    size="sm"
                                    onClick={() => {
                                        if (confirm('Are you sure you want to reset this client\'s password?')) {
                                            // Handle reset password logic if needed via separate post
                                        }
                                    }}
                                >
                                    Reset & Email
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="flex justify-end gap-3">
                        <Link href={`/manager/clients/${client.id}`}>
                            <Button type="button" variant="ghost">Cancel</Button>
                        </Link>
                        <Button type="submit" disabled={processing} className="min-w-[120px]">
                            {processing ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Save className="w-4 h-4 mr-2" />
                                    Save Changes
                                </>
                            )}
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}

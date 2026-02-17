import { Head, useForm, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Building, ArrowLeft, Save, Loader2 } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'react-hot-toast';

interface Company {
    id: number;
    name: string;
    email: string;
    phone?: string;
    address?: string;
    email_domain?: string;
    sla_response_time: number;
    sla_resolution_time: number;
    is_active: boolean;
}

interface Props {
    company: Company;
}

export default function CompanyEdit({ company }: Props) {
    const breadcrumbs = [
        { title: 'Manager Dashboard', href: '/manager/dashboard' },
        { title: 'Companies', href: '/manager/companies' },
        { title: `Edit ${company.name}`, href: `/manager/companies/${company.id}/edit` },
    ];

    const { data, setData, patch, processing, errors } = useForm({
        name: company.name,
        email: company.email,
        phone: company.phone || '',
        address: company.address || '',
        email_domain: company.email_domain || '',
        sla_response_time: company.sla_response_time,
        sla_resolution_time: company.sla_resolution_time,
        is_active: company.is_active,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        patch(`/manager/companies/${company.id}`, {
            onSuccess: () => toast.success('Société mise à jour avec succès.'),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit Company: ${company.name}`} />

            <div className="p-6 max-w-4xl mx-auto space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <Link href={`/manager/companies/${company.id}`} className="flex items-center text-muted-foreground hover:text-foreground mb-2 transition-colors">
                            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Company Details
                        </Link>
                        <h1 className="text-3xl font-bold tracking-tight">Edit Organization</h1>
                        <p className="text-muted-foreground mt-1">Update profile and SLA settings for {company.name}.</p>
                    </div>
                </div>

                <form onSubmit={submit} className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Building className="w-5 h-5 text-blue-500" />
                                Basic Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Company Name</Label>
                                    <Input
                                        id="name"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        required
                                    />
                                    {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email">Contact Email</Label>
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
                                    <Label htmlFor="phone">Phone Number</Label>
                                    <Input
                                        id="phone"
                                        value={data.phone}
                                        onChange={(e) => setData('phone', e.target.value)}
                                    />
                                    {errors.phone && <p className="text-xs text-red-500">{errors.phone}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email_domain">Email Domain (optional)</Label>
                                    <Input
                                        id="email_domain"
                                        placeholder="e.g. company.com"
                                        value={data.email_domain}
                                        onChange={(e) => setData('email_domain', e.target.value)}
                                    />
                                    {errors.email_domain && <p className="text-xs text-red-500">{errors.email_domain}</p>}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="address">Address</Label>
                                <textarea
                                    id="address"
                                    rows={3}
                                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    value={data.address}
                                    onChange={(e) => setData('address', e.target.value)}
                                />
                                {errors.address && <p className="text-xs text-red-500">{errors.address}</p>}
                            </div>

                            <div className="flex items-center space-x-2 pt-2">
                                <Checkbox
                                    id="is_active"
                                    checked={data.is_active}
                                    onCheckedChange={(checked) => setData('is_active', !!checked)}
                                />
                                <Label htmlFor="is_active" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                    Active Organization
                                </Label>
                                {errors.is_active && <p className="text-xs text-red-500">{errors.is_active}</p>}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Save className="w-5 h-5 text-orange-500" />
                                SLA Configuration
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="sla_response_time">Response Time (Hours)</Label>
                                    <Input
                                        id="sla_response_time"
                                        type="number"
                                        min="1"
                                        value={data.sla_response_time}
                                        onChange={(e) => setData('sla_response_time', parseInt(e.target.value))}
                                        required
                                    />
                                    {errors.sla_response_time && <p className="text-xs text-red-500">{errors.sla_response_time}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="sla_resolution_time">Resolution Time (Hours)</Label>
                                    <Input
                                        id="sla_resolution_time"
                                        type="number"
                                        min="1"
                                        value={data.sla_resolution_time}
                                        onChange={(e) => setData('sla_resolution_time', parseInt(e.target.value))}
                                        required
                                    />
                                    {errors.sla_resolution_time && <p className="text-xs text-red-500">{errors.sla_resolution_time}</p>}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="flex justify-end gap-3">
                        <Link href={`/manager/companies/${company.id}`}>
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

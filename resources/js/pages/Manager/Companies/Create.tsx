import { Head, useForm, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Building, ArrowLeft, PlusCircle, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function CompanyCreate() {
    const breadcrumbs = [
        { title: 'Manager Dashboard', href: '/manager/dashboard' },
        { title: 'Companies', href: '/manager/companies' },
        { title: 'Create Organization', href: '/manager/companies/create' },
    ];

    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        phone: '',
        address: '',
        email_domain: '',
        sla_response_time: 24,
        sla_resolution_time: 72,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/manager/companies', {
            onSuccess: () => toast.success('Société créée avec succès.'),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create Organization" />

            <div className="p-6 max-w-4xl mx-auto space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <Link href="/manager/companies" className="flex items-center text-muted-foreground hover:text-foreground mb-2 transition-colors">
                            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Companies
                        </Link>
                        <h1 className="text-3xl font-bold tracking-tight">Register Organization</h1>
                        <p className="text-muted-foreground mt-1">Add a new company/organization to the platform.</p>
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
                                        placeholder="Enter company name"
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
                                        placeholder="primary@company.com"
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
                                        placeholder="+1..."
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
                                    placeholder="Full office address..."
                                    rows={3}
                                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    value={data.address}
                                    onChange={(e) => setData('address', e.target.value)}
                                />
                                {errors.address && <p className="text-xs text-red-500">{errors.address}</p>}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <PlusCircle className="w-5 h-5 text-orange-500" />
                                Default SLA Settings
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
                        <Link href="/manager/companies">
                            <Button type="button" variant="ghost">Cancel</Button>
                        </Link>
                        <Button type="submit" disabled={processing} className="min-w-[150px]">
                            {processing ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Creating...
                                </>
                            ) : (
                                <>
                                    <PlusCircle className="w-4 h-4 mr-2" />
                                    Register Company
                                </>
                            )}
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}

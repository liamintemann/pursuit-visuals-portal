
import { getData, updateClient, Client } from "@/lib/storage";
import { Input, Label, Textarea, Button } from "@/components/ui/index";
import { revalidatePath } from "next/cache";

export const dynamic = 'force-dynamic';

export default function SettingsPage() {
    const { client } = getData();

    async function saveClient(formData: FormData) {
        'use server';

        const updatedClient: Client = {
            ...client,
            name: formData.get("name") as string,
            instagram_handle: formData.get("instagram_handle") as string,
            tiktok_handle: formData.get("tiktok_handle") as string,
            notes: formData.get("notes") as string,
        };

        updateClient(updatedClient);
        revalidatePath('/settings');
        revalidatePath('/'); // Update dashboard if name/etc shown there
    }

    return (
        <div className="max-w-2xl mx-auto space-y-8">
            <div>
                <h2 className="text-2xl font-bold tracking-tight">Settings</h2>
                <p className="text-gray-500">Manage client details.</p>
            </div>

            <form action={saveClient} className="space-y-6">
                <div className="space-y-2">
                    <Label htmlFor="name">Client Name</Label>
                    <Input id="name" name="name" defaultValue={client.name} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="instagram_handle">Instagram Handle</Label>
                        <Input id="instagram_handle" name="instagram_handle" defaultValue={client.instagram_handle} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="tiktok_handle">TikTok Handle</Label>
                        <Input id="tiktok_handle" name="tiktok_handle" defaultValue={client.tiktok_handle} />
                    </div>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="notes">General Notes</Label>
                    <Textarea id="notes" name="notes" defaultValue={client.notes} rows={4} />
                </div>

                <div className="flex justify-end">
                    <Button type="submit">Save Settings</Button>
                </div>
            </form>
        </div>
    );
}

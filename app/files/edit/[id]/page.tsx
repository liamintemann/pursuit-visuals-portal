import { getData, updateFile } from "@/lib/storage";
import { getCurrentRole } from "@/lib/auth";
import { Button, Card, Input, Label } from "@/components/ui/index";
import { ArrowLeft, Save } from "lucide-react";
import { redirect, notFound } from "next/navigation";
import { revalidatePath } from "next/cache";
import Link from "next/link";

export default async function EditFilePage({ params }: { params: Promise<{ id: string }> }) {
    const role = await getCurrentRole();
    if (role !== 'admin') {
        redirect('/files');
    }

    const { id } = await params;
    const { files, videos } = getData();
    const file = files.find(f => f.id === id);

    if (!file) {
        notFound();
    }

    async function handleUpdate(formData: FormData) {
        'use server';
        const title = formData.get("title") as string;
        const date = formData.get("date") as string;
        const link = formData.get("link") as string;
        const description = formData.get("description") as string;
        const videoId = formData.get("video_id") as string;

        if (!title) return;

        updateFile({
            ...file!, // maintain original ID, date, type
            name: title,
            date: date || file!.date, // fallback to existing if empty (though required)
            link: link || undefined,
            description: description || undefined,
            video_id: videoId !== "none" ? videoId : undefined
        });

        revalidatePath('/files');
        redirect('/files');
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/files">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="w-5 h-5" />
                    </Button>
                </Link>
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Edit File</h2>
                    <p className="text-gray-500">Update details or assignment.</p>
                </div>
            </div>

            <Card className="p-6">
                <form action={handleUpdate} className="space-y-6">
                    <div className="space-y-2">
                        <Label>File Name</Label>
                        <Input
                            name="title"
                            defaultValue={file.name}
                            required
                            className="bg-white"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>File Date</Label>
                        <Input
                            type="date"
                            name="date"
                            defaultValue={file.date}
                            required
                            className="bg-white"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Link (Dropbox/Drive)</Label>
                        <Input
                            name="link"
                            defaultValue={file.link || ''}
                            placeholder="https://..."
                            className="bg-white"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Description</Label>
                        <Input
                            name="description"
                            defaultValue={file.description || ''}
                            placeholder="Optional notes..."
                            className="bg-white"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Assign to Video</Label>
                        <select
                            name="video_id"
                            defaultValue={file.video_id || "none"}
                            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
                        >
                            <option value="none">-- General File (No assignment) --</option>
                            {videos.map(v => (
                                <option key={v.id} value={v.id}>{v.title} ({v.status})</option>
                            ))}
                        </select>
                        <p className="text-xs text-gray-500">Linking this file to a content slot makes it easier to find.</p>
                    </div>

                    <div className="pt-4 flex justify-end gap-2">
                        <Link href="/files">
                            <Button variant="outline" type="button">Cancel</Button>
                        </Link>
                        <Button type="submit" className="bg-blue-600 hover:bg-blue-700 gap-2">
                            <Save className="w-4 h-4" />
                            Save Changes
                        </Button>
                    </div>
                </form>
            </Card>
        </div>
    );
}

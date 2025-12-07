import { getData, addFile, deleteFile } from "@/lib/storage";
import { getCurrentRole } from "@/lib/auth";
import { Button, Card, Input, Label } from "@/components/ui/index";
import { Folder, FileText, Upload, Plus, ExternalLink, HardDrive, Trash2, Link as LinkIcon, Pencil } from "lucide-react";
import { revalidatePath } from "next/cache";
import Link from "next/link";

export const dynamic = 'force-dynamic';

export default async function FilesPage() {
    const role = await getCurrentRole();
    const isAdmin = role === 'admin';
    const { files, videos } = getData(); // Get videos for assignment

    async function handleUpload(formData: FormData) {
        'use server';
        const link = formData.get("file_link") as string;
        const title = formData.get("title") as string;
        const description = formData.get("description") as string;
        const videoId = formData.get("video_id") as string;

        if (!link || !title) return;

        addFile({
            id: Date.now().toString(),
            name: title,
            type: 'file',
            size: 'N/A', // External link
            date: new Date().toISOString().split('T')[0],
            link: link,
            description: description,
            video_id: videoId !== "none" ? videoId : undefined
        });
        revalidatePath('/files');
    }

    async function handleCreateFolder(formData: FormData) {
        'use server';
        const name = formData.get("folder_name") as string;
        if (!name) return;

        addFile({
            id: Date.now().toString(),
            name: name,
            type: 'folder',
            items: 0,
            date: new Date().toISOString().split('T')[0]
        });
        revalidatePath('/files');
    }

    async function handleDelete(formData: FormData) {
        'use server';
        const fileId = formData.get("fileId") as string;
        if (fileId) {
            deleteFile(fileId);
            revalidatePath('/files');
        }
    }

    return (
        <div className="max-w-5xl mx-auto space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Project Files</h2>
                    <p className="text-gray-500">Shared deliverables, raw assets, and contracts.</p>
                </div>
            </div>

            {/* Admin Actions Area */}
            {isAdmin && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Create Folder */}
                    <Card className="p-6 bg-white border border-gray-200">
                        <h3 className="font-semibold text-sm text-gray-900 mb-4 flex items-center gap-2">
                            <Folder className="w-4 h-4 text-blue-500" />
                            Create New Folder
                        </h3>
                        <form action={handleCreateFolder} className="flex gap-2">
                            <Input
                                name="folder_name"
                                placeholder="Folder Name (e.g. Contracts)"
                                required
                                className="flex-1"
                            />
                            <Button type="submit" variant="outline">Create</Button>
                        </form>
                    </Card>

                    {/* Upload File */}
                    <Card className="p-6 bg-gray-50 border-dashed border-2 border-gray-200 md:col-span-2">
                        <h3 className="font-semibold text-sm text-gray-900 mb-4 flex items-center gap-2">
                            <HardDrive className="w-4 h-4 text-gray-500" />
                            Upload / Link Asset
                        </h3>
                        <form action={handleUpload} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Title</Label>
                                    <Input name="title" placeholder="e.g. Raw Footage - Jan" required className="bg-white" />
                                </div>
                                <div className="space-y-2">
                                    <Label>Dropbox / Drive Link</Label>
                                    <Input name="file_link" placeholder="https://..." required className="bg-white" />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Description (Optional)</Label>
                                <Input name="description" placeholder="Notes for the client..." className="bg-white" />
                            </div>

                            <div className="space-y-2">
                                <Label>Assign to Content Slot (Optional)</Label>
                                <select
                                    name="video_id"
                                    className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
                                >
                                    <option value="none">-- General File (No assignment) --</option>
                                    {videos.map(v => (
                                        <option key={v.id} value={v.id}>{v.title} ({v.status})</option>
                                    ))}
                                </select>
                            </div>

                            <div className="pt-2">
                                <Button type="submit" className="bg-blue-600 hover:bg-blue-700 w-full md:w-auto">
                                    <Upload className="w-4 h-4 mr-2" />
                                    Add to Portal
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}

            {/* File Browser Grid */}
            {files.length === 0 ? (
                <div className="text-center py-20 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Folder className="w-8 h-8 text-gray-300" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900">No files shared yet</h3>
                    <p className="text-gray-500 text-sm max-w-sm mx-auto mt-2">
                        Admin hasn't shared any files yet. Check back later.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {files.map((file) => (
                        <Card key={file.id} className="p-4 hover:shadow-md transition-shadow group relative flex flex-col justify-between h-full">
                            <div>
                                {isAdmin && (
                                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10 flex gap-1">
                                        <Link href={`/files/edit/${file.id}`}>
                                            <Button size="icon" variant="ghost" className="h-6 w-6 text-gray-400 hover:text-blue-600">
                                                <Pencil className="w-3 h-3" />
                                            </Button>
                                        </Link>
                                        <form action={handleDelete}>
                                            <input type="hidden" name="fileId" value={file.id} />
                                            <Button size="icon" variant="destructive" className="h-6 w-6 opacity-80 hover:opacity-100">
                                                <Trash2 className="w-3 h-3" />
                                            </Button>
                                        </form>
                                    </div>
                                )}

                                <div className="flex items-start justify-between mb-4 mt-6">
                                    <div className={`p-3 rounded-lg ${file.type === 'folder' ? 'bg-blue-50 text-blue-600' : 'bg-gray-100 text-gray-600'}`}>
                                        {file.type === 'folder' ? <Folder className="w-6 h-6" /> : <FileText className="w-6 h-6" />}
                                    </div>
                                    {/* View Link Button */}
                                    {file.link && (
                                        <a href={file.link} target="_blank" rel="noopener noreferrer">
                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-600 hover:text-blue-800 hover:bg-blue-50">
                                                <ExternalLink className="w-4 h-4" />
                                            </Button>
                                        </a>
                                    )}
                                </div>
                                <h4 className="font-medium text-gray-900 line-clamp-2" title={file.name}>{file.name}</h4>
                                {file.description && <p className="text-xs text-gray-600 mt-1 line-clamp-2">{file.description}</p>}
                                {file.video_id && (
                                    <div className="mt-2 inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold transition-colors border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80">
                                        Linked to Video
                                    </div>
                                )}
                            </div>

                            <p className="text-xs text-gray-400 mt-4 pt-2 border-t border-gray-100">
                                {file.type === 'folder' ? `${file.items} items` : file.size} • {file.date}
                            </p>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}

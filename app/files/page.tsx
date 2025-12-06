import { getData } from "@/lib/storage";
import { getCurrentRole, getCurrentUser } from "@/lib/auth";
import { Button, Card, Input } from "@/components/ui/index";
import { Folder, File, Upload, Plus, ExternalLink, HardDrive } from "lucide-react";
import { revalidatePath } from "next/cache";

export const dynamic = 'force-dynamic';

export default async function FilesPage() {
    const role = await getCurrentRole();
    const isAdmin = role === 'admin';
    const user = await getCurrentUser();

    // Mock initial file state for now, potentially move to storage.ts later
    // For V1 of this page, we will show "Empty State" unless we decide to hardcode some.
    // The prompt says "files page is blank at least show something even tho it doesnt have anything in there".
    const files = [
        // Example mock file
        { id: '1', name: 'Raw Footage - Jan', type: 'folder', items: 12, date: '2025-01-10' },
        { id: '2', name: 'Brand Assets 2025.zip', type: 'file', size: '2.4 GB', date: '2025-01-05' },
    ];

    async function handleUpload(formData: FormData) {
        'use server';
        // In a real app, this would save the link to a DB.
        // For now, we stub the action to satisfy the form.
        console.log("Uploaded link:", formData.get("file_link"));
        revalidatePath('/files');
    }

    return (
        <div className="max-w-5xl mx-auto space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Project Files</h2>
                    <p className="text-gray-500">Shared deliverables and raw assets.</p>
                </div>
                {isAdmin && (
                    <div className="flex gap-2">
                        <Button variant="outline" className="gap-2">
                            <Plus className="w-4 h-4" /> New Folder
                        </Button>
                        <form action={handleUpload}> {/* Quick hack to show the button does something if we hooked it up */}
                            <Button className="gap-2 bg-blue-600 hover:bg-blue-700">
                                <Upload className="w-4 h-4" /> Upload
                            </Button>
                        </form>
                    </div>
                )}
            </div>

            {/* Admin Upload Area (Visible only to Admin) */}
            {isAdmin && (
                <Card className="p-6 bg-gray-50 border-dashed border-2 border-gray-200">
                    <h3 className="font-semibold text-sm text-gray-900 mb-4 flex items-center gap-2">
                        <HardDrive className="w-4 h-4 text-gray-500" />
                        Admin File Management
                    </h3>
                    <form action={handleUpload} className="flex gap-4 items-end">
                        <div className="flex-1 space-y-2">
                            <label className="text-xs font-medium text-gray-500">Paste Dropbox / Google Drive Link</label>
                            <Input
                                name="file_link"
                                placeholder="https://dropbox.com/sh/..."
                                className="bg-white"
                                required
                            />
                        </div>
                        <Button type="submit" variant="secondary">Add Link to Portal</Button>
                    </form>
                </Card>
            )}

            {/* File Browser Grid */}
            {files.length === 0 ? (
                <div className="text-center py-20 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Folder className="w-8 h-8 text-gray-300" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900">No files shared yet</h3>
                    <p className="text-gray-500 text-sm max-w-sm mx-auto mt-2">
                        {isAdmin ? "Upload assets or create folders above." : "Admin hasn't shared any files yet. Check back later."}
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {files.map((file) => (
                        <Card key={file.id} className="p-4 hover:shadow-md transition-shadow cursor-pointer group">
                            <div className="flex items-start justify-between mb-4">
                                <div className={`p-3 rounded-lg ${file.type === 'folder' ? 'bg-blue-50 text-blue-600' : 'bg-gray-100 text-gray-600'}`}>
                                    {file.type === 'folder' ? <Folder className="w-6 h-6" /> : <File className="w-6 h-6" />}
                                </div>
                                <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100">
                                    <ExternalLink className="w-3 h-3 text-gray-400" />
                                </Button>
                            </div>
                            <h4 className="font-medium text-gray-900 truncate">{file.name}</h4>
                            <p className="text-xs text-gray-500 mt-1">
                                {file.type === 'folder' ? `${file.items} items` : file.size} • {file.date}
                            </p>
                        </Card>
                    ))}

                    {/* Placeholder for "Add" visual in grid if admin */}
                    {isAdmin && (
                        <div className="border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center p-4 text-gray-400 hover:border-gray-300 hover:bg-gray-50 transition-colors cursor-pointer min-h-[140px]">
                            <Plus className="w-8 h-8 mb-2 opacity-50" />
                            <span className="text-sm font-medium">Add New</span>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

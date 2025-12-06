
import { cookies } from 'next/headers';

export type UserRole = 'admin' | 'client' | null;

export async function getCurrentRole(): Promise<UserRole> {
    const cookieStore = await cookies();
    const role = cookieStore.get('auth_role')?.value;
    return (role === 'admin' || role === 'client') ? role : null;
}

export async function getCurrentUser(): Promise<string> {
    const cookieStore = await cookies();
    // Default to Role if user name not found, or empty
    const role = cookieStore.get('auth_role')?.value;
    return cookieStore.get('auth_user')?.value || (role === 'admin' ? 'Admin' : 'Client');
}


'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getData } from './storage';
import { processChatQuery } from './chatbot-logic';

export async function logout() {
    const cookieStore = await cookies();
    cookieStore.delete('auth_role');
    cookieStore.delete('auth_user');
    redirect('/login');
}

export async function processChatAction(query: string): Promise<string> {
    const data = getData();
    // Simulate thinking delay for realism
    await new Promise(resolve => setTimeout(resolve, 800));
    return processChatQuery(query, data);
}

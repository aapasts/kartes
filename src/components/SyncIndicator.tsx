'use client'

import { useEffect, useState } from 'react';
import { Cloud, CloudOff, RefreshCw } from 'lucide-react';
import { getPendingCards, getLastSyncedAt } from '@/lib/db';

export default function SyncIndicator({ isSyncing }: { isSyncing: boolean }) {
    const [pendingCount, setPendingCount] = useState(0);
    const [lastSynced, setLastSynced] = useState<string | null>(null);
    const [isOnline, setIsOnline] = useState(true);

    // Check online status
    useEffect(() => {
        setIsOnline(navigator.onLine);
        window.addEventListener('online', () => setIsOnline(true));
        window.addEventListener('offline', () => setIsOnline(false));
        return () => {
            window.removeEventListener('online', () => setIsOnline(true));
            window.removeEventListener('offline', () => setIsOnline(false));
        }
    }, []);

    // Check stats
    useEffect(() => {
        const checkStats = async () => {
            const pending = await getPendingCards();
            setPendingCount(pending.length);
            const synced = await getLastSyncedAt();
            setLastSynced(synced);
        };
        checkStats();
        // Poll every 5s or depend on an event bus preferably. Polling is simple for now.
        const interval = setInterval(checkStats, 5000);
        return () => clearInterval(interval);
    }, [isSyncing]);

    return (
        <div className="flex items-center space-x-2 text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
            {isOnline ? (
                isSyncing ? (
                    <RefreshCw className="h-3 w-3 animate-spin text-blue-500" />
                ) : (
                    <Cloud className="h-3 w-3 text-green-500" />
                )
            ) : (
                <CloudOff className="h-3 w-3 text-red-500" />
            )}
            <span>
                {isOnline ? 'Online' : 'Offline'}
                {pendingCount > 0 && ` (${pendingCount} pending)`}
            </span>
        </div>
    );
}

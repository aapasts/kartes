'use client'

import { useEffect, useState } from 'react';
import { createClient } from '@/utils/supabase/client';

export default function DebugPage() {
    const [results, setResults] = useState<any>({});

    useEffect(() => {
        const runDiagnostics = async () => {
            const res: any = {};

            // 1. Env Vars Check
            res.url = process.env.NEXT_PUBLIC_SUPABASE_URL;
            res.key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
                ? `${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.substring(0, 10)}...`
                : 'MISSING';

            // 2. Client Creation
            try {
                const supabase = createClient();
                res.clientInitialized = true;

                // 3. Connectivity Test
                const start = performance.now();
                const { data, error } = await supabase.from('discount_cards').select('count', { count: 'exact', head: true });
                const end = performance.now();

                res.latency = Math.round(end - start) + 'ms';

                if (error) {
                    res.connectionStatus = 'Error';
                    res.errorDetails = error.message;
                    res.errorCode = error.code;
                } else {
                    res.connectionStatus = 'OK';
                }
            } catch (err: any) {
                res.clientError = err.message;
            }

            setResults(res);
        };

        runDiagnostics();
    }, []);

    return (
        <div className="p-8 font-mono text-sm">
            <h1 className="text-xl font-bold mb-4">Diagnostics</h1>
            <pre className="bg-gray-100 p-4 rounded mb-4">
                {JSON.stringify(results, null, 2)}
            </pre>
            <div className="space-y-2">
                <p><strong>URL check:</strong> {results.url ? '✅ Present' : '❌ Missing (Restart Server!)'}</p>
                <p><strong>Key check:</strong> {results.key !== 'MISSING' ? '✅ Present' : '❌ Missing'}</p>
                <p><strong>Connection:</strong> {results.connectionStatus === 'OK' ? '✅ Connected' : '❌ Failed'}</p>
            </div>
        </div>
    );
}

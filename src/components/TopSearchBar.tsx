'use client';

import { Search } from 'lucide-react';

interface Props {
    value: string;
    onChange: (value: string) => void;
}

export default function TopSearchBar({ value, onChange }: Props) {
    return (
        <div className="sticky top-0 z-20 bg-gray-50/95 backdrop-blur-sm px-4 py-3 shadow-sm border-b border-gray-100">
            <div className="relative flex items-center max-w-lg mx-auto">
                <div className="relative flex-grow">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                        type="text"
                        className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-full leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        placeholder="Meklē karti..."
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                    />
                </div>
            </div>
        </div>
    );
}

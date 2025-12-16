'use client'

import { useEffect, useRef } from 'react';
import { BarcodeType } from '@/types';
import { renderBarcodeSVG } from '@/lib/barcode';

interface Props {
    value: string;
    type: BarcodeType;
    className?: string;
}

export default function BarcodeRenderer({ value, type, className }: Props) {
    const svgRef = useRef<SVGSVGElement>(null);

    // If type is IMAGE, simple img tag
    if (type === 'IMAGE') {
        return <img src={value} alt="Card Barcode" className={className} />;
    }

    // For others, use the SVG renderer
    useEffect(() => {
        if (svgRef.current && value) {
            renderBarcodeSVG(svgRef.current, value, type);
        }
    }, [value, type]);

    return <svg ref={svgRef} className={className} />;
}

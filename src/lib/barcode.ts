import JsBarcode from 'jsbarcode';
import QRCode from 'qrcode';
import { BarcodeType } from '@/types';

export const renderBarcodeSVG = async (
    svgElement: SVGSVGElement,
    value: string,
    type: BarcodeType
) => {
    try {
        // Clear existing content
        while (svgElement.firstChild) {
            svgElement.removeChild(svgElement.firstChild);
        }

        if (type === 'QR') {
            // Generate QR code as Data URL
            const url = await QRCode.toDataURL(value, {
                width: 200,
                margin: 0,
                color: {
                    dark: '#000000',
                    light: '#00000000'
                }
            });

            // Create image element inside SVG
            const image = document.createElementNS('http://www.w3.org/2000/svg', 'image');
            image.setAttributeNS('http://www.w3.org/1999/xlink', 'href', url);
            image.setAttribute('width', '100%');
            image.setAttribute('height', '100%');
            svgElement.appendChild(image);
            // Set viewBox to ensure it scales correctly
            svgElement.setAttribute('viewBox', '0 0 200 200');
        } else {
            JsBarcode(svgElement, value, {
                format: type === 'CODE128' ? 'CODE128' : 'EAN13',
                lineColor: '#000',
                width: 2,
                height: 100,
                displayValue: true,
                background: 'transparent',
            });
        }
    } catch (e) {
        console.error('Barcode rendering failed', e);
    }
};

export const calculateEAN13Checksum = (code: string): string => {
    if (code.length !== 12) return '0'; // Should be 12 digits

    let sum = 0;
    for (let i = 0; i < 12; i++) {
        const digit = parseInt(code[i], 10);
        // Even indices (0, 2, 4...) -> weight 1
        // Odd indices (1, 3, 5...) -> weight 3
        // Note: EAN specifications say odd positions from right have weight 3.
        // Length is 12. 
        // Position 12 (rightmost) is check digit.
        // Position 11 (odd from right) -> weight 3. Index 11 (0-based)
        // Position 10 (even from right) -> weight 1. Index 10
        // So index (0-based): even -> 1, odd -> 3
        sum += i % 2 === 0 ? digit * 1 : digit * 3;
    }

    const remainder = sum % 10;
    const checkDigit = remainder === 0 ? 0 : 10 - remainder;
    return checkDigit.toString();
};

export const validateEAN13 = (code: string): boolean => {
    if (!/^\d{13}$/.test(code)) return false;
    const data = code.slice(0, 12);
    const check = code.slice(12, 13);
    return calculateEAN13Checksum(data) === check;
};

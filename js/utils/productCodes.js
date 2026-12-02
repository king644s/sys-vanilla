import { isHangingProfileProduct } from './hangingProfileProduct.js';
/** Strip trailing wattage/numeric suffix (e.g. SL-GN-CT-08 → SL-GN-CT). */
function stripProductCodeSuffix(code) {
    return code.trim().replace(/-\d+$/, '').replace(/-$/, '');
}
function uniqueBaseCodes(codes) {
    return [...new Set(codes.map(stripProductCodeSuffix).filter(Boolean))];
}
export function getProductCodeDisplay(product) {
    if (isHangingProfileProduct(product))
        return null;
    if (product.dimensionVariants?.length) {
        const codes = uniqueBaseCodes(product.dimensionVariants.map((variant) => variant.productCode).filter(Boolean));
        if (codes.length)
            return codes.join(' / ');
    }
    const specCodes = product.specs['Product Codes'];
    if (specCodes) {
        const codes = uniqueBaseCodes(specCodes.split(/\s*\/\s*/));
        if (codes.length)
            return codes.join(' / ');
    }
    return null;
}

import { isHangingProfileProduct } from './hangingProfileProduct.js';
import { PRODUCT_ASSET_MANIFEST, } from '../data/productAssetManifest.js';
export function getProductAssetEntry(product) {
    return PRODUCT_ASSET_MANIFEST[product.slug] ?? null;
}
export function getProductListingImage(product) {
    const entry = getProductAssetEntry(product);
    if (entry) {
        const firstVariant = entry.wattVariants[0];
        const firstImage = firstVariant?.images[0];
        if (firstImage)
            return firstImage;
        return { thumbnail: entry.listingThumbnail, full: entry.listingThumbnail };
    }
    const fallback = product.images[0] ?? '';
    return { thumbnail: fallback, full: fallback };
}
export function getProductListingThumbnail(product) {
    return getProductListingImage(product).thumbnail;
}
export function getProductWattImageVariants(product) {
    const entry = getProductAssetEntry(product);
    return entry?.wattVariants ?? [];
}
export function getProductDetailWattOptions(product) {
    const variants = getProductWattImageVariants(product);
    if (variants.length > 1) {
        return variants.map((v) => v.wattage);
    }
    return [];
}
export function getProductImagesForWatt(product, wattage) {
    const variants = getProductWattImageVariants(product);
    if (variants.length === 0) {
        return product.images.filter(Boolean).map((src) => ({ thumbnail: src, full: src }));
    }
    const match = variants.find((v) => v.wattage === wattage) ??
        variants.find((v) => v.label === wattage) ??
        variants[0];
    return match.images;
}
export function getProductFeatureImages(product, wattage) {
    const pairs = getProductImagesForWatt(product, wattage);
    return pairs.map((p) => p.full);
}
const PRODUCT_IMAGE_ZOOM_CLASSES = {
    'Dual Spotlight': {
        card: 'scale-[1.3] group-hover:scale-[1.365]',
        carousel: 'scale-[1.3] group-hover:scale-[1.326]',
        thumbnail: 'scale-[1.3]',
        feature: 'scale-[1.3] hover:scale-[1.365]',
    },
    'Commercial / High Wattage': {
        card: 'scale-[1.4] group-hover:scale-[1.47]',
        carousel: 'scale-[1.4] group-hover:scale-[1.428]',
        thumbnail: 'scale-[1.4]',
        feature: 'scale-[1.4] hover:scale-[1.47]',
    },
    'Hanging Profile Lights': {
        card: 'scale-[0.96] group-hover:scale-[1.01]',
        carousel: 'scale-[1.6] group-hover:scale-[1.632]',
        thumbnail: 'scale-[1.6]',
        feature: 'scale-[1.6] hover:scale-[1.68]',
    },
};
const DEFAULT_PRODUCT_IMAGE_ZOOM_CLASSES = {
    card: 'scale-[1.6] group-hover:scale-[1.68]',
    carousel: 'scale-[1.6] group-hover:scale-[1.632]',
    thumbnail: 'scale-[1.6]',
    feature: 'scale-[1.6] hover:scale-[1.68]',
};
function getProductSectionKey(product) {
    if (isHangingProfileProduct(product))
        return 'Hanging Profile Lights';
    return product.section ?? product.subcategory ?? product.specs?.Classification ?? '';
}
/** Default 60%; Dual Spotlight 30%; Commercial / High Wattage 40%; hanging listing 40% smaller. */
export function getProductImageZoomClass(product, variant) {
    const section = getProductSectionKey(product);
    return (PRODUCT_IMAGE_ZOOM_CLASSES[section]?.[variant] ??
        DEFAULT_PRODUCT_IMAGE_ZOOM_CLASSES[variant]);
}

import { CATEGORIES, PRODUCTS } from '../data.js';
export const ROUTES = {
    home: '/',
    about: '/about-us',
    products: '/products',
    smartLights: '/smart-lights',
    homeAutomation: '/home-automation',
    projects: '/projects',
    professionals: '/professionals',
    contact: '/contact',
};
export const CATEGORY_SLUGS = {
    cobSpotlight: 'cob-spotlight',
    surface: 'surface',
    magneticTrack: 'magnetic-track',
    downlightPanel: 'downlight-panel',
    profileLight: 'profile-light',
    hangingProfileLight: 'hanging-profile-light',
    ledStrip: 'led-strip',
    decorative: 'decorative',
    gardenLight: 'garden-light',
    wallLight: 'wall-light',
    floodLight: 'flood-light',
    surfaceDownlight: 'surface',
    tracklight: 'tracklight',
    gateLight: 'gate-light',
};
export function categoryPath(categorySlug) {
    return `${ROUTES.products}/${categorySlug}`;
}
export function projectPath(projectSlug) {
    return `${ROUTES.projects}/${projectSlug}`;
}
export function productPath(productSlug) {
    return viewToPath({ type: 'product-detail', productSlug });
}
export function viewToPath(view) {
    switch (view.type) {
        case 'home':
            return '/';
        case 'about':
            return '/about-us';
        case 'products':
            return '/products';
        case 'product-category':
            return `/products/${view.categorySlug}`;
        case 'product-detail': {
            const product = PRODUCTS.find((p) => p.slug === view.productSlug);
            if (product) {
                return `/products/${product.category}/${view.productSlug}`;
            }
            return `/products/${view.productSlug}`;
        }
        case 'smart-lights':
            return '/smart-lights';
        case 'home-automation':
            return '/home-automation';
        case 'projects':
            return '/projects';
        case 'project-detail':
            return projectPath(view.projectSlug);
        case 'professionals':
            return '/professionals';
        case 'contact':
            return '/contact';
        default:
            return '/';
    }
}
export function pathToView(pathname) {
    const path = pathname.replace(/\/+$/, '') || '/';
    if (path === '/')
        return { type: 'home' };
    if (path === '/about-us')
        return { type: 'about' };
    if (path === '/products')
        return { type: 'products' };
    if (path === '/smart-lights')
        return { type: 'smart-lights' };
    if (path === '/home-automation')
        return { type: 'home-automation' };
    if (path === '/projects')
        return { type: 'projects' };
    if (path === '/professionals')
        return { type: 'professionals' };
    if (path === '/contact')
        return { type: 'contact' };
    const projectMatch = path.match(/^\/projects\/([^/]+)$/);
    if (projectMatch)
        return { type: 'project-detail', projectSlug: projectMatch[1] };
    const productsMatch = path.match(/^\/products\/([^/]+)(?:\/([^/]+))?$/);
    if (productsMatch) {
        const [, segment1, segment2] = productsMatch;
        if (segment2) {
            return { type: 'product-detail', productSlug: segment2 };
        }
        const isCategory = CATEGORIES.some((category) => category.slug === segment1);
        if (isCategory) {
            return { type: 'product-category', categorySlug: segment1 };
        }
        const product = PRODUCTS.find((item) => item.slug === segment1);
        if (product) {
            return { type: 'product-detail', productSlug: segment1 };
        }
        return { type: 'product-category', categorySlug: segment1 };
    }
    return { type: 'home' };
}

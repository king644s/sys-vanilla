const nanoBlackOut = '/media/assets/NanoLuminaDown/black - 2 out.png';
const nanoBlack1 = '/media/assets/NanoLuminaDown/black - 1.png';
const nanoBlack3 = '/media/assets/NanoLuminaDown/balck - 3.png';
const nanoGold = '/media/assets/NanoLuminaDown/gold.png';
const nanoCyan = '/media/assets/NanoLuminaDown/cyan.png';
const nanoWhite = '/media/assets/NanoLuminaDown/white.png';
export const NANO_LUMINA_LISTING_IMAGE = nanoBlackOut;
export const NANO_LUMINA_FINISHES = [
    {
        id: 'black',
        label: 'Matte Black',
        swatch: '#1C1C1F',
        images: [nanoBlackOut, nanoBlack1, nanoBlack3],
    },
    {
        id: 'gold',
        label: 'Sand Gold',
        swatch: '#C9A96E',
        images: [nanoGold],
    },
    {
        id: 'cyan',
        label: 'Architectural Cyan',
        swatch: '#22D3EE',
        images: [nanoCyan],
    },
    {
        id: 'white',
        label: 'Pure White',
        swatch: '#F5F5F7',
        images: [nanoWhite],
    },
];
export const NANO_LUMINA_IMAGES = NANO_LUMINA_FINISHES[0].images;

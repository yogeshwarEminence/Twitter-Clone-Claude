export const BRANCH = process.env.REACT_APP_BRANCH || 'main';
export const IS_DEV_BRANCH = BRANCH.toLowerCase() === 'dev';
export const THEME_COLOR = process.env.REACT_APP_THEME_COLOR || '#1D9BF0';
export const THEME_COLOR_DARK = process.env.REACT_APP_THEME_COLOR_DARK || '#1a8cd8';
export const APP_NAME = process.env.REACT_APP_APP_NAME || 'Twitter Clone';

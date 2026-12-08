const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// three.js / expo-three ship ESM + CJS; ensure Metro resolves both.
config.resolver.sourceExts.push('cjs', 'mjs');

module.exports = config;

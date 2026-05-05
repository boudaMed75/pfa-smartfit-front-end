const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Ajout de 'mjs' pour que Metro puisse lire framer-motion correctement
config.resolver.sourceExts.push('mjs');

module.exports = config;

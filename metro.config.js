const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Ajout de 'mjs' pour que Metro puisse lire framer-motion correctement
config.resolver.sourceExts.push('mjs');

const defaultResolveRequest = config.resolver.resolveRequest;

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === '@stomp/stompjs') {
    if (platform === 'web') {
      return {
        type: 'sourceFile',
        filePath: path.resolve(__dirname, 'node_modules/@stomp/stompjs/esm6/index.js'),
      };
    }
    return {
      type: 'sourceFile',
      filePath: path.resolve(__dirname, 'node_modules/@stomp/stompjs/bundles/stomp.umd.js'),
    };
  }

  if (defaultResolveRequest) {
    return defaultResolveRequest(context, moduleName, platform);
  }

  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;

const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname)

// Let the bundler load .wasm files (needed by expo-sqlite's web version)
config.resolver.assetExts.push("wasm");
config.resolver.assetExts.push("glb");

const path = require("path");

// Always use three.js's modern build. The old "three.cjs" calls process.emitWarning,
// which doesn't exist on phones and crashes the app.
const defaultResolve = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === "three") {
    return {
      type: "sourceFile",
      filePath: path.resolve(__dirname, "node_modules/three/build/three.module.js"),
    };
  }
  return (defaultResolve ?? context.resolveRequest)(context, moduleName, platform);
};

module.exports = withNativeWind(config, { input: './app/globals.css' })
const { environment } = require('@rails/webpacker')
const erb = require('./loaders/erb')

const customConfig = require('./custom')

environment.config.output.jsonpFunction = 'birdChimeCODJsonpFunction'

environment.config.merge(customConfig)

environment.loaders.prepend('erb', erb)

// Optimized split chunks config for better caching and smaller initial load
environment.splitChunks((config) =>
    Object.assign({}, config, {
        optimization: {
            runtimeChunk: false,
            splitChunks: {
                chunks(chunk) {
                  // Exclude standalone scripts from splitting
                  return (chunk.name !== 'script_react' && chunk.name!=='order_verify_react' && chunk.name!=='order_prepaid_react');
                },
                minSize: 20000,
                maxSize: 244000, // ~240KB max chunk size for better parallel loading
                minChunks: 1,
                maxAsyncRequests: 30,
                maxInitialRequests: 30,
                automaticNameDelimiter: '~',
                automaticNameMaxLength: 30,
                name: true,
                cacheGroups: {
                    // Polaris - separate chunk for better caching
                    polaris: {
                        test: /[\\/]node_modules[\\/]@shopify[\\/]/,
                        name: 'polaris',
                        chunks: 'all',
                        priority: 20,
                    },
                    // React core - rarely changes, cache long
                    react: {
                        test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/,
                        name: 'react',
                        chunks: 'all',
                        priority: 15,
                    },
                    // Other vendors
                    vendors: {
                        test: /[\\/]node_modules[\\/]/,
                        name: 'vendors',
                        priority: -10,
                        reuseExistingChunk: true,
                    },
                    // Common app code
                    default: {
                        minChunks: 2,
                        priority: -20,
                        reuseExistingChunk: true
                    }
                }
            }
        },
    })
);

module.exports = environment

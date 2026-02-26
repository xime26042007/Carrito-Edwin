module.exports = {
    testEnvironment: 'node',
    collectCoverageFrom: [
        'js/**/*.js',
        '!js/**/*.test.js'
    ],
    coverageThreshold: {
        global: {
            branches: 80,
            functions: 90,
            lines: 90,
            statements: 90
        }
    },
    testMatch: [
        '**/test/**/*.test.js'
    ]
};
